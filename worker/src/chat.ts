import { createOpenAI } from "@ai-sdk/openai";
import { streamText, tool } from "ai";
import { z } from "zod";
import type { ContactPayload, SendResult } from "./email";
import type { Env } from "./env";
import { getProfileText } from "./profile";
import { backupPromptSuffix, buildSystemPrompt } from "./system-prompt";

/**
 * Chat never depends on a single provider. Order:
 *   1. OpenAI (streams, can submit contact details)
 *   2. Cloudflare Workers AI (free daily allowance, separate billing)
 *   3. A fixed answer that needs no AI at all
 * We only commit to a provider once it has produced real output.
 */

export type ChatMessage = { role: "user" | "assistant"; content: string };
type SendContact = (contact: ContactPayload) => Promise<SendResult>;

/** Also how a saved chat is marked as one where we got contact details (chat-log.ts). */
export const CONTACT_SENT = "Contact info submitted. Miguel will reach out within one business day.";

export const DEFAULT_OPENAI_MODEL = "gpt-6-luna";
export const BACKUP_MODELS = [
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/google/gemma-4-26b-a4b-it",
];

const FIRST_OUTPUT_TIMEOUT_MS = 12_000;
const BACKUP_TIMEOUT_MS = 20_000;
const MAX_OUTPUT_TOKENS = 600;

const BodySchema = z.object({
  messages: z
    .array(z.object({ role: z.string(), content: z.string().max(8000) }))
    .min(1)
    .max(100),
});

/** Keeps recent user/assistant turns only, so callers can't inject system messages. */
export function parseMessages(json: unknown): ChatMessage[] | null {
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) return null;
  const messages = parsed.data.messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && m.content.trim())
    .slice(-20) as ChatMessage[];
  const last = messages[messages.length - 1];
  if (last?.role !== "user" || last.content.length > 4000) return null;
  return messages;
}

export async function chatStream(
  env: Env,
  messages: ChatMessage[],
  sendContact: SendContact,
): Promise<{ provider: string; body: ReadableStream<Uint8Array> }> {
  const systemPrompt = buildSystemPrompt(await getProfileText(env));
  try {
    return { provider: "openai", body: await openAiStream(env, systemPrompt, messages, sendContact) };
  } catch (err) {
    console.error("chat: openai unavailable", describeError(err));
  }

  for (const model of env.AI ? BACKUP_MODELS : []) {
    try {
      const text = await runBackupModel(env, model, systemPrompt + backupPromptSuffix, messages);
      return { provider: model, body: textStream(text) };
    } catch (err) {
      console.error("chat: backup unavailable", model, describeError(err));
    }
  }

  return { provider: "static", body: textStream(STATIC_ANSWER) };
}

export const STATIC_ANSWER = `Our AI assistant is offline right now, but we're still here. SBSNext helps teams find bugs faster, catch problems before release, and see what's really happening in production.

- See [our services](https://sbsnext.com/services/)
- Email [info@sbsnext.com](mailto:info@sbsnext.com) or call [(551) 294-4913](tel:+15512944913)

Tell us what you're trying to fix and we'll reply within one business day.`;

async function openAiStream(
  env: Env,
  systemPrompt: string,
  messages: ChatMessage[],
  sendContact: SendContact,
) {
  if (!env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not set");
  const openai = createOpenAI({ apiKey: env.OPENAI_API_KEY });
  const abort = new AbortController();
  let failure: unknown;

  const result = streamText({
    model: openai(env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL),
    system: systemPrompt,
    messages,
    maxSteps: 3,
    // This model takes a different length limit, and can only submit contact
    // details with reasoning off.
    providerOptions: {
      openai: { maxCompletionTokens: MAX_OUTPUT_TOKENS, reasoningEffort: "none" },
    },
    maxRetries: 0, // the backup is faster than waiting out retries
    abortSignal: abort.signal,
    onError: ({ error }) => {
      failure = error;
      console.error("chat: openai stream error", describeError(error));
    },
    tools: {
      submitContactUs: tool({
        description:
          "Submit the user's contact info. Only call after the user has agreed to be contacted AND provided a valid email.",
        parameters: z.object({
          name: z.string().describe("user's name, or 'Guest' if unknown"),
          email: z.string().email().describe("user's email address"),
          phone: z.string().optional().describe("user's phone number if provided"),
          message: z.string().optional().describe(
              "Brief for Miguel, from what the visitor actually said: the problem, how often it happens or what it costs them, their tools, and what they want next. Leave out anything they didn't mention.",
            ),
        }),
        execute: async (args) => {
          const sent = await sendContact({
            name: args.name || "Guest",
            email: args.email,
            phone: args.phone,
            message: args.message || "Submitted via chatbot",
          });
          return sent.ok
            ? CONTACT_SENT
            : "Could not submit contact info; ask the user to email info@sbsnext.com instead.";
        },
      }),
    },
  });

  const reader = result
    .toDataStream({ getErrorMessage: () => "The assistant was interrupted." })
    .getReader();
  const decoder = new TextDecoder();
  const held: Uint8Array[] = [];
  const timer = setTimeout(() => abort.abort(new Error("timed out")), FIRST_OUTPUT_TIMEOUT_MS);

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) throw failure ?? new Error("empty response");
      held.push(value);
      const lines = decoder.decode(value).split("\n");
      if (lines.some((l) => l.startsWith("3:"))) throw failure ?? new Error("stream error");
      // 0: = text, 9: = tool call. Past a tool call we must not fail over,
      // or the contact email could be sent twice.
      if (lines.some((l) => l.startsWith("0:") || l.startsWith("9:"))) break;
    }
  } catch (err) {
    abort.abort();
    throw err;
  } finally {
    clearTimeout(timer);
  }

  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of held) controller.enqueue(chunk);
    },
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    cancel() {
      abort.abort();
    },
  });
}

export async function runBackupModel(
  env: Env,
  model: string,
  system: string,
  messages: ChatMessage[],
): Promise<string> {
  if (!env.AI) throw new Error("AI binding not set");
  const run = env.AI.run(model, {
    messages: [{ role: "system", content: system }, ...messages],
    max_tokens: MAX_OUTPUT_TOKENS,
    // The default is loose enough that it made up past work.
    temperature: 0.1,
  });
  const text = extractText(await withTimeout(run, BACKUP_TIMEOUT_MS)).trim();
  if (!text) throw new Error("empty response");
  return text;
}

/** Workers AI models answer in either of two shapes. */
function extractText(output: unknown): string {
  const o = output as {
    response?: unknown;
    choices?: Array<{ message?: { content?: unknown } }>;
  } | null;
  const text = o?.response ?? o?.choices?.[0]?.message?.content;
  return typeof text === "string" ? text : "";
}

/** Wraps finished text in the stream format the site's chat client reads. */
function textStream(text: string): ReadableStream<Uint8Array> {
  const finish = { finishReason: "stop", usage: { promptTokens: 0, completionTokens: 0 } };
  const payload = `0:${JSON.stringify(text)}\nd:${JSON.stringify(finish)}\n`;
  return new Response(payload).body as ReadableStream<Uint8Array>;
}

export async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("timed out")), ms);
  });
  try {
    return await Promise.race([work, timeout]);
  } finally {
    clearTimeout(timer);
  }
}

export function describeError(err: unknown): string {
  const e = err as { message?: string; statusCode?: number } | null;
  return `${e?.statusCode ? `${e.statusCode} ` : ""}${e?.message ?? String(err)}`.slice(0, 300);
}

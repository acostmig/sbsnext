import { z } from "zod";
import { chatStream, parseMessages } from "./chat";
import { chatKey, chatsBy, saveChat, visitorOf, WEEKLY_CRON, weeklySummary } from "./chat-log";
import { type ContactPayload, sendContactEmail } from "./email";
import type { Env, RateLimiter } from "./env";
import { dailyCheck, healthReport } from "./health";

function allowedOrigins(env: Env) {
  return (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim());
}

function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  return {
    "Access-Control-Allow-Origin":
      origin && allowedOrigins(env).includes(origin) ? origin : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

/** A limiter outage must not take the site down with it, so errors let the request through. */
async function isAllowed(limiter: RateLimiter | undefined, key: string) {
  if (!limiter) return true;
  try {
    return (await limiter.limit({ key })).success;
  } catch (err) {
    console.error("rate limiter error", err);
    return true;
  }
}

const ContactSchema = z.object({
  name: z.string().min(1).max(200),
  organization: z.string().max(200).optional(),
  email: z.string().email().max(200),
  phone: z.string().max(50).optional(),
  message: z.string().max(5000).optional(),
});

export default {
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const { pathname } = new URL(request.url);
    const origin = request.headers.get("Origin");
    const headers = corsHeaders(origin, env);
    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    const fail = (status: number, error: string) =>
      Response.json({ ok: false, error }, { status, headers });

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    try {
      if (pathname === "/" || pathname === "/health") {
        return new Response("ok", { headers });
      }
      if (pathname === "/health/deep") {
        if (!(await isAllowed(env.HEALTH_LIMITER, "all"))) return fail(429, "Too many requests");
        const report = await healthReport(env);
        return Response.json(report, { status: report.ok ? 200 : 503, headers });
      }

      const isChat = pathname === "/api/chat";
      if (request.method !== "POST" || !(isChat || pathname === "/api/contact")) {
        return fail(404, "Not found");
      }
      if (!origin || !allowedOrigins(env).includes(origin)) return fail(403, "Origin not allowed");
      if (!(await isAllowed(isChat ? env.CHAT_LIMITER : env.CONTACT_LIMITER, ip))) {
        return fail(429, "Too many requests");
      }

      const json = await request.json().catch(() => null);
      return isChat ? await handleChat(json, env, headers, ctx) : await handleContact(json, env, headers);
    } catch (err) {
      console.error("unhandled", err);
      return fail(500, "Internal error");
    }
  },

  async scheduled(controller: ScheduledController, env: Env): Promise<void> {
    if (controller.cron === WEEKLY_CRON) await weeklySummary(env);
    else await dailyCheck(env);
  },
};

/** Adds what the visitor has already asked the assistant from the same browser. */
async function sendContact(env: Env, contact: ContactPayload, visitor: string | null) {
  return sendContactEmail(env, { ...contact, chats: await chatsBy(env, visitor) });
}

async function handleContact(json: unknown, env: Env, headers: Record<string, string>) {
  const parsed = ContactSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ ok: false, error: parsed.error.issues }, { status: 400, headers });
  }
  const result = await sendContact(env, parsed.data, visitorOf(json));
  return Response.json(result, { status: result.ok ? 200 : 502, headers });
}

async function handleChat(
  json: unknown,
  env: Env,
  headers: Record<string, string>,
  ctx?: ExecutionContext,
) {
  const messages = parseMessages(json);
  if (!messages) {
    return Response.json({ ok: false, error: "Invalid messages" }, { status: 400, headers });
  }
  const { provider, body } = await chatStream(env, messages, (contact) =>
    sendContact(env, contact, visitorOf(json)),
  );
  console.log("chat answered by", provider);

  let reply = body;
  const key = chatKey(json);
  if (key && ctx && env.CHAT_LOG) {
    const [visitor, copy] = body.tee();
    reply = visitor;
    ctx.waitUntil(saveChat(env, key, provider, messages, copy));
  }
  return new Response(reply, {
    headers: {
      ...headers,
      "Content-Type": "text/plain; charset=utf-8",
      "X-Vercel-AI-Data-Stream": "v1",
    },
  });
}

import { BACKUP_MODELS, DEFAULT_OPENAI_MODEL, describeError, runBackupModel } from "./chat";
import { sendEmail } from "./email";
import type { Env } from "./env";
import { refreshOrWarn, refreshProfile } from "./profile";

type Check = { name: string; ok: boolean; detail: string };

const SITE_PATHS = ["/", "/services/",  "/about/", "/chat/", "/privacy/"];

async function check(name: string, run: () => Promise<void>): Promise<Check> {
  try {
    await run();
    return { name, ok: true, detail: "ok" };
  } catch (err) {
    return { name, ok: false, detail: describeError(err) };
  }
}

async function get(url: string, init: RequestInit = {}) {
  return fetch(url, { ...init, signal: AbortSignal.timeout(15_000) });
}

/** Makes a real (tiny) completion: a valid key with no credits still fails here. */
async function checkOpenAi(env: Env) {
  if (!env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not set");
  const res = await get("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL,
      max_completion_tokens: 16,
      reasoning_effort: "none",
      messages: [{ role: "user", content: "hi" }],
    }),
  });
  if (res.ok) return;
  const body = (await res.json().catch(() => null)) as { error?: { code?: string } } | null;
  throw new Error(`HTTP ${res.status} ${body?.error?.code ?? ""}`.trim());
}

async function checkBackup(env: Env) {
  let last: unknown = new Error("AI binding not set");
  for (const model of env.AI ? BACKUP_MODELS : []) {
    try {
      await runBackupModel(env, model, "Answer briefly.", [{ role: "user", content: "Say hi." }]);
      return;
    } catch (err) {
      last = err;
    }
  }
  throw last;
}

/** Confirms the key works and the sending domain is verified, without sending mail. */
async function checkEmail(env: Env) {
  if (!env.RESEND_API_KEY) throw new Error("RESEND_API_KEY not set");
  const res = await get("https://api.resend.com/domains", {
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}` },
  });
  const body = (await res.json().catch(() => null)) as {
    name?: string;
    data?: Array<{ name: string; status: string }>;
  } | null;
  if (body?.name === "restricted_api_key") return; // valid key that may only send
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const domain = env.CONTACT_FROM?.match(/@([^>\s]+)/)?.[1];
  if (domain && !body?.data?.some((d) => d.name === domain && d.status === "verified")) {
    throw new Error(`sending domain ${domain} is not verified`);
  }
}

export async function runChecks(env: Env) {
  const [openai, backup, email] = await Promise.all([
    check("Chat (OpenAI)", () => checkOpenAi(env)),
    check("Chat backup (Cloudflare AI)", () => checkBackup(env)),
    check("Contact email (Resend)", () => checkEmail(env)),
  ]);
  return { openai, backup, email };
}

/** Public result: status only. Failure details go to logs and the alert email. */
export async function healthReport(env: Env) {
  const [{ openai, backup, email }, profile] = await Promise.all([
    runChecks(env),
    check("Chat knowledge refresh", () => refreshProfile(env)),
  ]);
  for (const c of [openai, backup, email, profile]) {
    if (!c.ok) console.error("health:", c.name, c.detail);
  }
  return {
    ok: (openai.ok || backup.ok) && email.ok,
    chat: openai.ok,
    chatBackup: backup.ok,
    email: email.ok,
    knowledge: profile.ok,
  };
}

/** Daily cron: refreshes what the chatbot knows, checks the site and every dependency, emails only if something is wrong. */
export async function dailyCheck(env: Env) {
  const site = env.SITE_URL || "https://sbsnext.com";
  const pages = await Promise.all(
    SITE_PATHS.map((path) =>
      check(`Page ${path}`, async () => {
        const res = await get(`${site}${path}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      }),
    ),
  );
  const knowledge = await check("Chat knowledge (miguel-acosta.com, resume)", () =>
    refreshOrWarn(env),
  );
  const failed = [...pages, knowledge, ...Object.values(await runChecks(env))].filter((c) => !c.ok);
  if (failed.length === 0) {
    console.log("daily check: all ok");
    return;
  }

  const list = failed.map((c) => `${c.name}: ${c.detail}`);
  console.error("daily check failed:", list.join(" | "));
  const sent = await sendEmail(env, {
    subject: `[sbsnext.com] ${failed.length} check${failed.length > 1 ? "s" : ""} failing`,
    text: `Today's check of sbsnext.com found:\n\n${list.map((l) => `- ${l}`).join("\n")}\n\nYou'll get this daily until it's fixed.\nOpenAI credits: https://platform.openai.com/settings/organization/billing/`,
  });
  // Marks the cron run as failed in Cloudflare when the alert itself can't go out.
  if (!sent.ok) throw new Error(`alert email failed: ${sent.error}`);
}

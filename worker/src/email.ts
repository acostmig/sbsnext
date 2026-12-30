import type { PastChat } from "./chat-log";
import type { Env } from "./env";

export type ContactPayload = {
  name: string;
  organization?: string;
  email: string;
  phone?: string;
  message?: string;
  /** Their chats with the assistant from the same browser. */
  chats?: PastChat[];
};

type Email = { subject: string; reply_to?: string; html?: string; text?: string };
export type SendResult = { ok: true } | { ok: false; error: string };

export function sendContactEmail(env: Env, payload: ContactPayload): Promise<SendResult> {
  return sendEmail(env, {
    reply_to: payload.email,
    subject: `New contact from ${payload.name}${payload.organization ? ` — ${payload.organization}` : ""}`,
    html: renderHtml(payload),
  });
}

export async function sendEmail(env: Env, email: Email): Promise<SendResult> {
  if (env.DISABLE_EMAIL === "true") {
    console.log("[DISABLE_EMAIL] would have sent:", email.subject);
    return { ok: true };
  }
  if (!env.RESEND_API_KEY) return { ok: false, error: "RESEND_API_KEY not set" };

  const to = (env.CONTACT_TO || "miguel@sbsnext.com").split(",").map((s) => s.trim());
  const from = env.CONTACT_FROM || "SBSNext <hello@sbsnext.com>";
  // Same key on both attempts, so a retry can't deliver the email twice.
  const idempotencyKey = crypto.randomUUID();

  let error = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({ from, to, ...email }),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return { ok: true };
      error = `resend ${res.status}`;
      console.error("resend error", res.status, await res.text());
      if (res.status < 500 && res.status !== 429) break;
    } catch (err) {
      error = "resend unreachable";
      console.error("resend unreachable", err);
    }
  }
  return { ok: false, error };
}

const esc = (s = "") => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function renderChats(chats: PastChat[] = []) {
  if (chats.length === 0) return "";
  const day = (at: number) =>
    new Date(at).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });
  const items = chats.map((c) => `<li>${day(c.updatedAt)}: "${esc(c.opening)}"<br><code>${esc(c.key)}</code></li>`);
  return `<p><strong>Chats from the same browser:</strong></p><ul>${items.join("")}</ul>
    <p style="color:#666">Read them in Cloudflare &gt; Storage &amp; Databases &gt; KV &gt; sbsnext-api-chat-log. Each is deleted 90 days after its last message.</p>`;
}

function renderHtml(p: ContactPayload): string {
  return `<!doctype html><html><body style="font-family:system-ui,sans-serif;color:#111;line-height:1.5">
    <h2 style="margin:0 0 12px">New contact form submission</h2>
    <p><strong>Name:</strong> ${esc(p.name)}</p>
    ${p.organization ? `<p><strong>Organization:</strong> ${esc(p.organization)}</p>` : ""}
    <p><strong>Email:</strong> <a href="mailto:${esc(p.email)}">${esc(p.email)}</a></p>
    ${p.phone ? `<p><strong>Phone:</strong> ${esc(p.phone)}</p>` : ""}
    ${p.message ? `<p><strong>Message:</strong><br>${esc(p.message).replace(/\n/g, "<br>")}</p>` : ""}
    ${renderChats(p.chats)}
  </body></html>`;
}

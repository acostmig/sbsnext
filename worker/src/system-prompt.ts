import { homeFaqs, principles, work } from "../../src/content/company";
import { offers, otherClients, services, tools } from "../../src/content/services";
import backupModel from "./assistant/backup-model.md";
import instructions from "./assistant/instructions.md";
import problems from "./assistant/problems.md";

/**
 * Puts the assistant's prompt together. The words live elsewhere:
 *   - how it behaves and how we solve problems: assistant/*.md
 *   - sbsnext.com: src/content (the same files the pages are built from)
 *   - miguel-acosta.com and the resume: Cloudflare storage (profile.ts)
 */
const siteFacts = [
  "FROM SBSNEXT.COM",
  "Main services:",
  ...offers.map((o) => `- ${o.title}: ${o.pitch} Includes: ${o.deliverables.join("; ")}.`),
  "Also offered:",
  ...services.map(
    (s) => `- ${s.title}: ${s.description} ${s.content.map((c) => `${c.title}: ${c.text}`).join(" ")}`,
  ),
  `Tools: ${tools}.`,
  "Work Miguel has led:",
  ...work.map((w) => `- ${w.client}: ${w.result}. ${w.detail}`),
  `- He has also worked with: ${otherClients}.`,
  "How we work:",
  ...principles.map((p) => `- ${p.title} ${p.text}`),
  "Common questions:",
  ...homeFaqs.map((f) => `- ${f.q} ${f.a}`),
].join("\n");

export const buildSystemPrompt = (profile: string) =>
  [instructions, problems, siteFacts, profile].join("\n\n");

/** The backup model has no tools, so it must not promise to submit anything. */
export const backupPromptSuffix = `\n\n${backupModel}`;

// Turns miguel-acosta.com and the resume linked there into plain text for the
// chatbot. Works on flat text, so it doesn't depend on how a PDF reader breaks lines.

export const PROFILE_SITE = "https://miguel-acosta.com/";

async function get(url: string) {
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}

export async function loadProfile(
  readPdf: (pdf: ArrayBuffer) => Promise<string>,
): Promise<string> {
  const html = await (await get(PROFILE_SITE)).text();
  const link = html.match(/href="([^"]+\.pdf)"/i)?.[1];
  if (!link) throw new Error("no resume link on miguel-acosta.com");
  const pdf = await (await get(new URL(link, PROFILE_SITE).href)).arrayBuffer();
  return buildProfile(html, await readPdf(pdf));
}

export function buildProfile(html: string, resume: string) {
  const profile = redact(
    `FROM MIGUEL-ACOSTA.COM\n${pageText(html)}\n\nFROM MIGUEL'S RESUME\n${resumeText(resume)}`,
  );
  if (profile.length < 1500 || profile.length > 12_000) {
    throw new Error(`profile has an unexpected size: ${profile.length}`);
  }
  return profile;
}

/** The bot shares the company's contact details, never Miguel's personal ones. */
export function redact(text: string) {
  return text
    .replace(/[\w.+-]+@(?!sbsnext\.com)[\w-]+(\.[\w-]+)+/g, "")
    .replace(/\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}/g, "");
}

function pageText(html: string) {
  return html
    .replace(/<(script|style|svg|head)[\s\S]*?<\/\1>/g, " ")
    .replace(/<\/(p|h\d|li|div|section|article)>/g, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#(x?)([\da-f]+);/gi, (_, hex, n) =>
      String.fromCodePoint(Number.parseInt(n, hex ? 16 : 10)),
    )
    .replace(/&\w+;/g, " ")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

const MONTH = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*";
const DATES = `${MONTH} \\d{4} - (?:Present|${MONTH} \\d{4})`;
const COMPANY = /(?:[A-Z][\w&]* )*[A-Z][\w&]*,? (?:LLC|LTD|Inc\.?)(?=\s|$)/g;

/**
 * Keeps the job history, but only the company and dates for a current employer:
 * details of that work belong to them. Throws if it can't tell jobs apart,
 * rather than risk including them.
 */
function resumeText(raw: string) {
  const text = raw
    .replace(/^#+ +(Page \d+)?/gm, " ")
    .replace(/[*_|]/g, " ")
    .replace(/[\u2010-\u2015]/g, "-")
    .replace(/\s+/g, " ");
  const start = text.search(/\bEXPERIENCE\b/);
  const end = text.lastIndexOf("EDUCATION");
  if (start < 0 || end < start) throw new Error("resume layout not recognized");
  const history = text.slice(start + "EXPERIENCE".length, end);

  const starts = [...history.matchAll(COMPANY)].map((m) => m.index);
  const jobs = starts.map((from, i) => history.slice(from, starts[i + 1]).trim());
  const dates = new RegExp(DATES);
  // Up to the first dates, which must sit near the top. A second current job
  // inside a block then shows up as a mismatch below instead of slipping through.
  const heading = (job: string) => {
    const found = job.slice(0, 140).match(dates);
    return found ? job.slice(0, (found.index ?? 0) + found[0].length) : "";
  };
  if (jobs.length < 3 || !jobs.every((job) => dates.test(heading(job)))) {
    throw new Error("resume jobs not recognized");
  }
  const present = (s: string) => s.split("- Present").length - 1;
  if (present(history) !== jobs.reduce((n, job) => n + present(heading(job)), 0)) {
    throw new Error("a current job in the resume was not recognized");
  }

  return jobs
    .map((job) => {
      if (!present(heading(job)) || job.startsWith("SBSNext")) return job;
      return `${job.match(COMPANY)?.[0]} ${job.match(dates)?.[0]}`;
    })
    .join("\n");
}

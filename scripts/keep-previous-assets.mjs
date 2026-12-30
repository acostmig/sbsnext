// Copies the assets used by the currently live pages into the new build.
// GitHub Pages lets browsers cache a page for 10 minutes, so for a while after
// a deploy visitors can hold a page that needs the previous version's files.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const SITE = process.env.LIVE_SITE || "https://sbsnext.com";
const OUT = "out";
const PAGES = ["/", "/services/", "/about/", "/chat/", "/privacy/"];
const get = (path) =>
  fetch(SITE + path, { signal: AbortSignal.timeout(20_000) });

const assets = new Set();
let kept = 0;
try {
  for (const page of PAGES) {
    const res = await get(page);
    if (!res.ok) continue;
    const html = await res.text();
    for (const [path] of html.matchAll(
      /\/_next\/static\/[\w\-./]+\.(?:js|css|woff2)/g,
    )) {
      assets.add(path);
    }
  }
  for (const path of assets) {
    const file = join(OUT, path);
    if (path.includes("..") || existsSync(file)) continue;
    const res = await get(path);
    if (!res.ok) continue;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    kept++;
  }
  console.log(
    `Live pages use ${assets.size} files; kept ${kept} that the new build lacks.`,
  );
} catch (err) {
  // Never block a deploy over this.
  console.log(
    `::warning::Could not keep the previous version's files: ${err.message}`,
  );
}

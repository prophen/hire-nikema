// Renders public/og.png (1200 x 630), the social preview card.
// Run with `npm run og` after changing the profile copy or the room art.
// `npm run x-cover` (1500 x 500) and `npm run linkedin-cover` (1584 x 396) render the profile banners.
import { build } from "esbuild";
import { chromium } from "playwright";
import { mkdtemp, copyFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const format = process.argv.includes("--linkedin-cover") ? "linkedin-cover"
  : process.argv.includes("--x-cover") ? "x-cover" : "og";
const sizes = {
  og: { width: 1200, height: 630 },
  "x-cover": { width: 1500, height: 500 },
  "linkedin-cover": { width: 1584, height: 396 },
};
const viewport = sizes[format];
const out = join(here, `../../public/${format}.png`);
const work = await mkdtemp(join(tmpdir(), "og-"));

try {
  await build({ entryPoints: [join(here, "scene.ts")], bundle: true, format: "iife", outfile: join(work, "scene.js") });
  await copyFile(join(here, "card.html"), join(work, "card.html"));

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport });
  const url = pathToFileURL(join(work, "card.html"));
  url.searchParams.set("format", format);
  await page.goto(url.href);
  await page.waitForFunction(() => window.ready === true);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out, type: "png" });
  await browser.close();
  console.log(`wrote ${out}`);
} finally {
  await rm(work, { recursive: true, force: true });
}

#!/usr/bin/env node
/**
 * Capture the deployed portfolio into docs/screenshots/<viewport>/<section>.webp.
 *
 * Uses the Chromium that ships with the Playwright devDependency: it waits for
 * fonts, images and running animations to settle on every page, then takes a
 * full-page WebP straight from Chromium (`Page.captureScreenshot`), so no image
 * encoder has to be installed. Pages are only visited — nothing is clicked,
 * typed or submitted, and no cookie/storage state is written to the site.
 *
 *   npm run screenshots                        # every section, every viewport
 *   npm run screenshots -- --viewport=laptop   # one viewport
 *   npm run screenshots -- --only=contact      # one section
 *   npm run screenshots -- --base-url=http://localhost:4173 --out=/tmp/shots
 */

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { chromium } from "@playwright/test";

/** Live deployment; override with --base-url to shoot a local build instead. */
const DEFAULT_BASE_URL = "https://88kbleirad-ltp.cv";

/** One entry per section in the README: the landing page plus the five tabs. */
const SECTIONS = [
  { name: "home", path: "/" },
  { name: "about", path: "/portfolio?tab=about" },
  { name: "skills", path: "/portfolio?tab=skills" },
  { name: "projects", path: "/portfolio?tab=projects" },
  { name: "learning", path: "/portfolio?tab=learning" },
  { name: "contact", path: "/portfolio?tab=contact" },
];

const VIEWPORTS = [
  { name: "desktop", width: 1920, height: 1080 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "mobile", width: 390, height: 844 },
];

const DEFAULT_QUALITY = 82;
/** Upper bound for the project thumbnails (served by raw.githubusercontent.com). */
const IMAGE_TIMEOUT_MS = 20_000;
const OUTPUT_ROOT = "docs/screenshots";

/* The site's theme mode defaults to `system`, so a dark OS preference renders
   Mocha — the flavour the design documents as its default. Emulated only. */
const COLOR_SCHEME = "dark";

/** `--key=value` flags, bare `--flag` becomes "true". */
const flags = new Map(
  process.argv.slice(2).map((arg) => {
    const [key, ...rest] = arg.replace(/^--/, "").split("=");
    return [key, rest.join("=") || "true"];
  }),
);

const pick = (csv) =>
  csv
    ? csv
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : null;

const baseUrl = (flags.get("base-url") ?? DEFAULT_BASE_URL).replace(/\/+$/, "");
const outRoot = flags.get("out") ?? OUTPUT_ROOT;
const quality = Number(flags.get("quality") ?? DEFAULT_QUALITY);

const sectionNames = pick(flags.get("only"));
const viewportNames = pick(flags.get("viewport"));
const unknown =
  (sectionNames ?? []).filter((n) => !SECTIONS.some((s) => s.name === n)).join(", ") ||
  (viewportNames ?? []).filter((n) => !VIEWPORTS.some((v) => v.name === n)).join(", ");
if (unknown) {
  console.error(`Unknown section/viewport: ${unknown}`);
  process.exit(1);
}

const sections = sectionNames ? SECTIONS.filter((s) => sectionNames.includes(s.name)) : SECTIONS;
const viewports = viewportNames ? VIEWPORTS.filter((v) => viewportNames.includes(v.name)) : VIEWPORTS;

/** Project thumbnails are `loading="lazy"`: walk the document so each of them is
 *  requested, then return to the top the screenshot is taken from. */
const loadLazyImages = async (page) => {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
    window.scrollTo(0, 0);
    await new Promise((resolve) => setTimeout(resolve, 120));
  });

  await page.evaluate(
    (timeout) =>
      Promise.race([
        Promise.all(
          [...document.images].map((img) =>
            img.complete
              ? null
              : new Promise((resolve) => {
                  img.addEventListener("load", resolve, { once: true });
                  img.addEventListener("error", resolve, { once: true });
                }),
          ),
        ),
        new Promise((resolve) => setTimeout(resolve, timeout)),
      ]).then(() => true),
    IMAGE_TIMEOUT_MS,
  );

  /* An empty frame in the README is worse than a failed run: report and stop. */
  const missing = await page.evaluate(() =>
    [...document.images].filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.currentSrc || img.src),
  );
  if (missing.length > 0) throw new Error(`image(s) did not load: ${missing.join(", ")}`);
};

/** Fonts loaded, every <img> settled, and no animation or transition still running. */
const waitForSettled = async (page) => {
  await page.waitForLoadState("load");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await loadLazyImages(page);

  try {
    await page.waitForFunction(
      () => document.getAnimations().every((a) => a.playState !== "running"),
      null,
      { timeout: 15_000 },
    );
  } catch {
    console.warn("  ! an animation never stopped; capturing the current frame anyway");
  }

  /* One more frame, so the last style/paint of a finished transition is included. */
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
};

/** Whole document in one shot — Chromium encodes the WebP itself. */
const captureFullPage = async (context, page) => {
  const client = await context.newCDPSession(page);
  const clip = await page.evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return {
      x: 0,
      y: 0,
      width: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      height: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
    };
  });

  const { data } = await client.send("Page.captureScreenshot", {
    format: "webp",
    quality,
    captureBeyondViewport: true,
    clip: { ...clip, scale: 1 },
  });

  return { buffer: Buffer.from(data, "base64"), ...clip };
};

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;

/* Overlay scrollbars: a classic scrollbar eats 15px of the layout viewport, which
   would make every shot narrower than the size it was requested at (375px, not
   390px). Scrollbars are not part of the design and full-page shots never show them. */
const browser = await chromium.launch({ args: ["--enable-features=OverlayScrollbar"] });
const written = [];

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
      colorScheme: COLOR_SCHEME,
    });

    for (const section of sections) {
      const page = await context.newPage();
      const url = `${baseUrl}${section.path}`;
      process.stdout.write(`${viewport.name}/${section.name}  ${url}\n`);

      await page.goto(url, { waitUntil: "load" });
      await waitForSettled(page);

      const { buffer, width, height } = await captureFullPage(context, page);
      const dir = path.join(outRoot, viewport.name);
      const file = path.join(dir, `${section.name}.webp`);
      await mkdir(dir, { recursive: true });
      await writeFile(file, buffer);

      written.push({ viewport: viewport.name, section: section.name, file, width, height, bytes: buffer.length });
      await page.close();
    }

    await context.close();
  }
} finally {
  await browser.close();
}

const nameWidth = Math.max(...written.map((w) => w.file.length), "file".length);
console.log(`\n${"file".padEnd(nameWidth)}  ${"size".padStart(10)}  dimensions`);
for (const w of written) {
  console.log(`${w.file.padEnd(nameWidth)}  ${kb(w.bytes).padStart(10)}  ${w.width}x${w.height}`);
}
console.log(`\n${written.length} screenshots, ${kb(written.reduce((sum, w) => sum + w.bytes, 0))} total`);

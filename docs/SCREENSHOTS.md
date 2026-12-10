# Screenshots

Production captures come from `scripts/screenshots.mjs` (Playwright + Chromium); the [README](../README.md) shows only representative shots.

| Viewport | Size |
|---|---|
| desktop | 1920 × 1080 |
| laptop | 1366 × 768 |
| mobile | 390 × 844 |

```bash
npm run screenshots                                      # every section, every viewport
npm run screenshots -- --viewport=laptop                 # one viewport
npm run screenshots -- --only=projects,contact           # one or more sections
npm run screenshots -- --base-url=http://localhost:4173  # shoot a local build
npm run screenshots -- --quality=90 --out=/tmp/shots     # WebP quality, output root
```

Output: `docs/screenshots/<viewport>/<section>.webp`, one file per section (`home`, `about`, `skills`, `projects`, `learning`, `contact`).

- `npx playwright install chromium` once; the E2E suite uses the same browser.
- The run waits for fonts, lazily loaded thumbnails and running animations, then captures the full page; it fails if an image on the page did not load.
- Full-page WebP is encoded by Chromium; overlay scrollbars keep a shot exactly as wide as its viewport.
- A dark OS preference is emulated, which renders Mocha, the default flavour. Pages are only visited — nothing is clicked, typed or submitted.
- The default base URL is production; `--base-url` points the run at any other deploy.

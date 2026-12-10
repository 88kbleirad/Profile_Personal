# Screenshots

Captured from the production deployment at <https://88kbleirad-ltp.cv> by `scripts/screenshots.mjs` (Playwright + Chromium). Nothing is mocked: the script waits for web fonts, the lazily loaded project thumbnails and every running animation before it shoots, and never submits the contact form.

## Desktop — 1920 × 1080

| Landing page — `/` | About — `/portfolio?tab=about` |
|---|---|
| ![Landing page, desktop](screenshots/desktop/home.webp) | ![About section, desktop](screenshots/desktop/about.webp) |

| Skills — `/portfolio?tab=skills` | Projects — `/portfolio?tab=projects` |
|---|---|
| ![Skills section, desktop](screenshots/desktop/skills.webp) | ![Projects section, desktop](screenshots/desktop/projects.webp) |

**Learning — `/portfolio?tab=learning`**

![Learning section, desktop](screenshots/desktop/learning.webp)

**Contact — `/portfolio?tab=contact`**

![Contact section, desktop](screenshots/desktop/contact.webp)

## Mobile — 390 × 844

| Landing page — `/` | About — `/portfolio?tab=about` |
|---|---|
| ![Landing page, mobile](screenshots/mobile/home.webp) | ![About section, mobile](screenshots/mobile/about.webp) |

| Skills — `/portfolio?tab=skills` | Projects — `/portfolio?tab=projects` |
|---|---|
| ![Skills section, mobile](screenshots/mobile/skills.webp) | ![Projects section, mobile](screenshots/mobile/projects.webp) |

| Learning — `/portfolio?tab=learning` | Contact — `/portfolio?tab=contact` |
|---|---|
| ![Learning section, mobile](screenshots/mobile/learning.webp) | ![Contact section, mobile](screenshots/mobile/contact.webp) |

Each shot is a full-page capture, so nothing is cut off; the mobile images are correspondingly tall.

## Regenerating the screenshots

```bash
npm run screenshots                                     # all sections, both viewports
npm run screenshots -- --viewport=mobile                # one viewport
npm run screenshots -- --only=projects,contact          # one or more sections
npm run screenshots -- --base-url=http://localhost:4173 # shoot a local build instead
npm run screenshots -- --quality=90 --out=/tmp/shots    # WebP quality and output root
```

- Requires the Chromium that ships with Playwright — install it once with `npx playwright install chromium`.
- Writes `docs/screenshots/<desktop|mobile>/<section>.webp`, where `<section>` is `home`, `about`, `skills`, `projects`, `learning` or `contact`.
- Full-page WebP, encoded by Chromium itself (`Page.captureScreenshot`), so no image encoder has to be installed; overlay scrollbars are enabled for the run so a shot is exactly as wide as the viewport it was taken at.
- The theme mode defaults to `system`, so the run emulates a dark OS preference — that renders **Mocha**, the flavour the design documents as its default. Only browser settings are emulated; no cookie or storage state is written to the site.
- The default base URL is the production site. Point `--base-url` at `npm run preview` (or any deploy) to shoot another build.

[Back to the README](../README.md)

# Lê Thanh Phong — Portfolio

Personal portfolio of **Lê Thanh Phong**, network engineer: a two-page single-page application built with **React + TypeScript + Vite**, styled with **Tailwind CSS** and **shadcn/ui**, and themed with the four **Catppuccin** flavours.

`/` is a compact landing page; `/portfolio` shows one section at a time — **About · Skills · Projects · Learning · Contact** — switched from the navbar and addressed through the URL (`/portfolio?tab=projects`). All content lives in `src/data/portfolio.ts`, and the contact form posts to `/api/contact` on the same origin.

**Live:** <https://88kbleirad-ltp.cv>  
**Docs:** [Design](docs/DESIGN.md) · [Deployment](docs/DEPLOYMENT.md) · [Screenshots](docs/SCREENSHOTS.md)

![Landing page, desktop](docs/screenshots/desktop/home.webp)

## Features

- **Deep-linkable sections** — the URL is the only tab state, so every section survives refresh, sharing and Back/Forward; an unknown `?tab=` value falls back to `about`.
- **Catppuccin theming** — Latte, Frappé, Macchiato and Mocha with Light / Dark / System modes, persisted in local storage and tracking `prefers-color-scheme` live.
- **Motion the visitor can switch off** — one horizontal slide per switch, dropped entirely under `prefers-reduced-motion: reduce` and honoured live.
- **Skills matrix** — group → sub-group → tool, each tool with a Simple Icons brand glyph (bundled at build time) or a Lucide icon, and a brand colour kept only where it stays legible.
- **Project cards** — thumbnail, tech tags and source link per repository; a demo link appears only when a public demo exists.
- **Honest contact form** — client and server validation, delivery through Resend, success shown only for `{ "success": true }`, and a mail-client fallback when the server has no API key.

## Screenshots

Taken from the production deployment with `npm run screenshots`; the complete set — every section at 1920 × 1080 and 390 × 844 — is in [docs/SCREENSHOTS.md](docs/SCREENSHOTS.md).

| Projects — desktop | Skills — desktop |
|---|---|
| ![Projects section, desktop](docs/screenshots/desktop/projects.webp) | ![Skills section, desktop](docs/screenshots/desktop/skills.webp) |

**About — mobile, 390 × 844**

![About section, mobile](docs/screenshots/mobile/about.webp)

## Tech Stack

**Frontend** — React 18 and TypeScript on Vite 5; React Router 6 for the two routes and the 404; Tailwind CSS 3 over shadcn/ui components (Radix UI primitives) with lucide-react icons; Simple Icons brand glyphs bundled at build time, so nothing is fetched from a third-party host.

**Backend** — one `POST /api/contact` endpoint implemented twice over `shared/contact.ts` (validation, header sanitisation, Resend send): a Cloudflare Worker and a Netlify Function. No database and no server-side session state.

**Infrastructure** — Cloudflare Workers with static assets, the production deployment (`wrangler.jsonc`); Netlify as an alternative host (`netlify.toml`).

**Testing** — Vitest with Testing Library on jsdom for units and components, Playwright (Chromium) for the contact flow and for the screenshots, ESLint for linting.

## Deployment architecture

Production is a single **Cloudflare Worker** (`portfolio-88kbleirad`): it serves the built SPA from `dist/` through its assets binding and answers the contact endpoint. Netlify runs the same shared handler as an alternative host.

```mermaid
flowchart LR
  B[Browser] -->|GET / · /portfolio?tab=…| W[Cloudflare Worker<br/>portfolio-88kbleirad · production]
  W -->|assets binding + SPA fallback| A[dist/ static SPA]
  B -->|"POST /api/contact"| W
  W --> C[shared/contact.ts<br/>validate · sanitize · send]
  C -->|Resend API| R[Resend]
  R --> M[(Destination inbox)]
  B -.->|alternative host| N[Netlify<br/>dist/ + netlify/functions/contact.ts]
  N --> C
```

`wrangler.jsonc` has to stay in the repository: without it `wrangler deploy` tries to auto-configure the project for Cloudflare's Vite integration and aborts, because Vite is on 5 here while that integration needs ≥ 6. Configuration details and the full API contract are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Project Structure

```
Profile_Personal/
├── src/
│   ├── pages/                  # / (Profile) · /portfolio · 404
│   ├── sections/               # the five portfolio panels
│   ├── components/             # header, footer, cards, brand glyphs, shadcn/ui
│   ├── data/portfolio.ts       # all content: profile, links, skills, projects
│   └── lib/theme.tsx           # Catppuccin mode/flavour provider
├── shared/contact.ts           # validation + Resend send, shared by both runtimes
├── worker/index.ts             # Cloudflare Worker: assets + POST /api/contact
├── netlify/functions/contact.ts  # the same endpoint on Netlify
├── scripts/screenshots.mjs     # Playwright capture → docs/screenshots
├── docs/                       # DESIGN.md · DEPLOYMENT.md · SCREENSHOTS.md
├── tests/                      # unit (Vitest) · e2e (Playwright)
├── wrangler.jsonc              # Cloudflare deploy: assets + /api/* routing
└── netlify.toml                # build settings + SPA rewrite
```

## Quick Start

Requires Node.js (LTS) and npm.

```bash
npm install
npm run dev        # Vite dev server on http://localhost:8080, /api/contact included
npm run build      # production build into dist/
npm run preview    # serve the built output
npm run lint       # ESLint
```

Copy `.env.example` to `.env` to exercise the contact form locally (`RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `DESTINATION_EMAIL`). Without the key the endpoint answers `422 { noApiKey: true }` and the form offers the mail-client fallback; the rest of the site needs no configuration.

## Testing

```bash
npm test            # Vitest: unit and component tests (jsdom)
npm run test:watch  # Vitest in watch mode
npm run test:e2e    # Playwright: the contact flow, in Chromium
```

`test:e2e` drives a real Chromium against a real Vite dev server booted in-process, but the HTTP call to Resend is stubbed, so no mail leaves the machine. It verifies the request the handler builds — sender identity, `reply_to`, validation and the header-injection guards — together with the browser wiring; it does not prove production delivery, which depends on the `RESEND_API_KEY` secret and a sender domain verified in Resend.

## Deploy

```bash
npm run build
npm run deploy                                  # wrangler deploy
npx wrangler secret put RESEND_API_KEY          # required for the contact form
npx wrangler secret put CONTACT_FROM_EMAIL      # optional: sender address only
npx wrangler secret put DESTINATION_EMAIL       # optional: destination inbox
```

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the Netlify target, the environment variables and the API contract.

## Content

Project descriptions are written from each repository's README, and links and thumbnails point at the repositories themselves. No demo links, statistics or achievements are invented — a demo entry appears only when the repository publishes one.

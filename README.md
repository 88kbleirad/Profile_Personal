# Lê Thanh Phong — Portfolio

Personal portfolio of **Lê Thanh Phong**, network engineer: a two-page single-page application built with **React + TypeScript + Vite**, styled with **Tailwind CSS** and **shadcn/ui**, and themed with the four **Catppuccin** flavours.

**Live demo:** <https://88kbleirad-ltp.cv>

![Portfolio landing page](docs/screenshots/desktop/home.webp)

## Features

- **Deep-linkable sections** — `/portfolio?tab=…` is the only tab state, so every section survives refresh, sharing and Back/Forward.
- **Catppuccin theming** — Latte, Frappé, Macchiato and Mocha with Light / Dark / System modes, persisted locally and tracking `prefers-color-scheme`.
- **Motion with an escape hatch** — one horizontal slide per switch, dropped entirely under `prefers-reduced-motion: reduce`.
- **Skills matrix** — group → sub-group → tool, each tool with a Simple Icons brand glyph or a semantic Lucide icon.
- **Contact form delivered by Resend** — validated on both sides, with a mail-client fallback when the server has no API key.

## Screenshots

| Projects — desktop PC, 1920 × 1080 | Skills — laptop, 1366 × 768 |
|---|---|
| ![Projects section, desktop](docs/screenshots/desktop/projects.webp) | ![Skills section, laptop](docs/screenshots/laptop/skills.webp) |

Other resolutions are in [SCREENSHOTS.md](docs/SCREENSHOTS.md).

## Tech Stack

| Layer | Stack |
|---|---|
| Frontend | React 18 · TypeScript · Vite 5 · React Router 6 · Tailwind CSS 3 · shadcn/ui (Radix UI) · lucide-react · Simple Icons |
| Backend | `POST /api/contact` over one shared module, served by a Cloudflare Worker · Resend |
| Infrastructure | Cloudflare Workers with static assets at <https://88kbleirad-ltp.cv> |
| Testing | Vitest · Testing Library (jsdom) · Playwright (Chromium) · ESLint |

## Deployment architecture

Production is a single Cloudflare Worker that serves the built SPA and answers the contact endpoint.

```mermaid
flowchart LR
  B[Browser] -->|static SPA| W[Cloudflare Worker<br/>production]
  B -->|"POST /api/contact"| W
  W --> C[shared/contact.ts]
  C -->|Resend API| R[Resend] --> M[(Inbox)]
```

## Documentation

| Document | Contents |
|---|---|
| [DEVELOPMENT.md](docs/DEVELOPMENT.md) | Prerequisites, local commands, environment variables, tests |
| [DEPLOYMENT.md](docs/DEPLOYMENT.md) | Cloudflare deploy, secrets, API contract |
| [DESIGN.md](docs/DESIGN.md) | Palette, theme modes, UI conventions, routing, motion |
| [SCREENSHOTS.md](docs/SCREENSHOTS.md) | Screenshot resolutions, commands, output |

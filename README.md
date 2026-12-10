# Lê Thanh Phong — Portfolio

Personal portfolio of **Lê Thanh Phong**, network engineer — built with **React + TypeScript + Vite**, styled with **Tailwind CSS** and **shadcn/ui**, and themed with the four **Catppuccin** flavours.

**Live:** <https://88kbleirad-ltp.cv>

![Portfolio landing page on desktop](docs/screenshots/desktop/home.webp)

## Overview

The site is a two-page single-page application: a compact personal landing page (`/`) and a portfolio (`/portfolio`) that shows one section at a time — **About · Skills · Projects · Learning · Contact** — switched from the navbar. Everything reads from one content module (`src/data/portfolio.ts`), so the page is data-driven rather than hard-coded markup.

Each portfolio tab is a deep link (`/portfolio?tab=projects`), so a section can be shared, refreshed and reached with the browser Back/Forward buttons; an unknown `?tab=` value falls back to `about`. Switching panels is a single horizontal slide in the direction of the tab index picked, and it is dropped entirely under `prefers-reduced-motion: reduce`.

The interface is themed with the official Catppuccin palette — Latte, Frappé, Macchiato and Mocha — with Light / Dark / System modes stored in local storage and a live `prefers-color-scheme` listener. The contact form is live: it validates in the browser, posts to `/api/contact`, and is delivered with Resend, with a "open your mail client" fallback whenever the API key is missing.

## Features

- **Landing page** — intro, focus areas, social links, a call to action into the portfolio and three featured repositories.
- **Five portfolio sections** — About, Skills, Projects, Learning and Contact, one at a time on a horizontal track.
- **Deep-linkable tabs** — `/portfolio?tab=<id>` is the only source of tab state, so refresh, sharing and Back/Forward all work; unknown values fall back to `about`.
- **Slide motion that never queues** — one transition per click, in the tab direction, with the leaving panel `inert` and `aria-hidden` while it moves; the stage eases between panel heights so the page does not jump.
- **Reduced-motion support** — `prefers-reduced-motion: reduce` swaps panels in place, live, including when the setting changes while the page is open.
- **Four Catppuccin flavours** plus Light / Dark / System, persisted in local storage.
- **Skills matrix** — grouped group → sub-group → tool, each tool with a real brand glyph from Simple Icons or a semantic Lucide icon, and a contrast-checked brand colour.
- **Project cards** — repository thumbnail, tech tags and a source link per repository, with a demo link only when a public demo exists.
- **Working contact form** — client validation, `POST /api/contact`, Resend delivery, and a mail-client fallback when no API key is configured server-side.
- **SPA deep links in production** — `/portfolio` and any `?tab=` URL survive a hard refresh on both deployment targets.

## Screenshots

Every image below was captured from the live deployment at <https://88kbleirad-ltp.cv> by `scripts/screenshots.mjs` (Playwright + Chromium). Nothing is mocked: the script waits for web fonts, the lazily loaded project thumbnails and every running animation before it shoots, and never submits the contact form.

### Desktop — 1920 × 1080

#### Landing page — `/`

![Landing page, desktop](docs/screenshots/desktop/home.webp)

#### About — `/portfolio?tab=about`

![About section, desktop](docs/screenshots/desktop/about.webp)

#### Skills — `/portfolio?tab=skills`

![Skills section, desktop](docs/screenshots/desktop/skills.webp)

#### Projects — `/portfolio?tab=projects`

![Projects section, desktop](docs/screenshots/desktop/projects.webp)

#### Learning — `/portfolio?tab=learning`

![Learning section, desktop](docs/screenshots/desktop/learning.webp)

#### Contact — `/portfolio?tab=contact`

![Contact section, desktop](docs/screenshots/desktop/contact.webp)

### Mobile responsive preview — 390 × 844

| Landing page — `/` | About — `/portfolio?tab=about` |
|---|---|
| ![Landing page, mobile](docs/screenshots/mobile/home.webp) | ![About section, mobile](docs/screenshots/mobile/about.webp) |

| Skills — `/portfolio?tab=skills` | Projects — `/portfolio?tab=projects` |
|---|---|
| ![Skills section, mobile](docs/screenshots/mobile/skills.webp) | ![Projects section, mobile](docs/screenshots/mobile/projects.webp) |

| Learning — `/portfolio?tab=learning` | Contact — `/portfolio?tab=contact` |
|---|---|
| ![Learning section, mobile](docs/screenshots/mobile/learning.webp) | ![Contact section, mobile](docs/screenshots/mobile/contact.webp) |

### Regenerating the screenshots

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

## Tech Stack

- **React** – library for building user interfaces
- **TypeScript** – static type checking for JavaScript
- **Vite** – fast build tool & dev server
- **React Router** – client-side routing for the two pages
- **Tailwind CSS** – utility-first CSS framework
- **shadcn/ui** – pre-built, customizable UI components
- **Simple Icons** – CC0 brand glyphs for the tools listed under Skills, bundled at build time (nothing is fetched from a third-party host)
- **ESLint** – code quality and linting

## Pages & routing

The site has exactly two pages:

| Route | Page | Content |
|---|---|---|
| `/` | `src/pages/Profile.tsx` | Compact intro (about half the desktop viewport, natural height on mobile): name, avatar, short intro, focus areas, social links, CTA into the portfolio, and three featured repositories |
| `/portfolio` | `src/pages/Portfolio.tsx` | One section at a time, switched from the navbar: **About · Skills · Projects · Learning · Contact** |

Tab state lives in the URL (`/portfolio?tab=projects`), so tabs can be deep-linked, refreshed and navigated with the browser Back/Forward buttons. An unknown `?tab=` value falls back to `about` and normalises the URL. The panels share one horizontal track a viewport wide, so at most two are on screen during a switch; the one on its way out is `inert` and `aria-hidden` from the moment it starts moving.

Content is data-driven: `src/data/portfolio.ts` holds the profile facts, social links, skills, the five repositories and the contact details. Section markup lives in `src/sections/`, shared chrome in `src/components/`.

The Skills list is grouped in three levels — group → sub-group → tool — and every tool carries its own icon: a brand glyph (`{ brand: "cisco" }`, resolved by `src/components/icons/SkillGlyph.tsx`) when the tool has a logo Simple Icons ships, otherwise a semantic Lucide icon (`{ lucide: Router }`). A brand colour is kept only when it stays legible on the tile (WCAG 3:1 for graphics); darker ones fall back to `hsl(var(--ctp-text))` rather than being flattened or filtered.

## Design System

The UI implements the official **Catppuccin** palette supporting all 4 flavors, with dynamic **Light / Dark / System** modes:

| Flavor | Mode | Background | Accent |
|---|---|---|---|
| **Latte** | Light | `#eff1f5` | `#1e66f5` (Blue) |
| **Frappé** | Soft Dark | `#303446` | `#8caaee` (Blue) |
| **Macchiato** | Medium Dark | `#24273a` | `#8aadf4` (Blue) |
| **Mocha** (Default) | Deep Dark | `#1e1e2e` | `#89b4fa` (Blue) |

- **Theme Switcher:** Located in the site header (`src/components/ThemeToggle.tsx`), allowing instant switching between modes (Light, Dark, System) and flavors (Latte, Frappé, Macchiato, Mocha) with local storage persistence and OS `prefers-color-scheme` live tracking.
- `src/index.css` holds the raw palette (`--ctp-*` for all 4 flavors converted to exact HSL) plus the semantic tokens (`--background`, `--card`, `--primary`, …) that shadcn/ui components consume via `tailwind.config.ts`.
- Surfaces: `base` page background, `mantle` navbar and footer, `crust` image frames, `surface0` cards/panels/inputs, `surface1` borders, `surface2` strong borders.
- Accents: `blue` (primary), `mauve` (accent), `sky` / `green` / `yellow` / `red` (status), `lavender` (focus ring and active tab).
- **Square corners are an invariant.** `--radius: 0rem` zeroes every Tailwind radius utility; do not add `rounded-full`, `rounded-xl`, arbitrary radii (`rounded-[…]`) or raw `border-radius`.
- Use the palette tokens (`bg-ctp-surface0`, `text-ctp-subtext1`, `border-ctp-surface1`, …) — never Tailwind's default palette (`bg-green-500`) or hex literals.
- **Motion:** a tab switch drags the whole content area sideways — the panels sit in one flex track, each exactly a viewport wide, and a switch is one transition on `transform: translateX()` over a full width in `400ms ease-in-out`, both panels moving at once. Nothing fades and nothing moves vertically: content stays at `opacity: 1` throughout. `src/lib/motion.ts` holds the duration and the easing once; `tailwind.config.ts` derives the `duration-tab` utility for the navbar chrome from the same token.
- **One switch at a time:** the URL is the only request, and `TabPanelStage.tsx` is the only thing acting on it. A switch has three steps: park (both panels in place, transition off), move (transition on, one full width), reset (leaving panel dropped, position normalised with the transition off again) — so a click produces exactly one slide, in the direction of the tab index picked, and never a snap back afterwards. A click that lands mid-move is taken up right after that move, and only the last one is kept: nothing queues up and no intermediate tab is ever slid past. Clicking the tab already in view does nothing at all.
- **Layout:** the effect lives in its own viewport (`overflow: hidden`) with a small padding matched by an equal negative margin, so the slide can never widen the page and focus rings still have room at the edges. The viewport eases from the height of the panel leaving to the height of the panel arriving on the slide clock, so switching between panels of different heights does not yank the page; at rest it is `auto`, so long panels keep scrolling and the footer stays below them.
- `prefers-reduced-motion: reduce` drops the slide entirely — panels swap in place, with no waiting on a transition — and it is honoured live, including when the setting changes while the page is open.

## Deployment architecture

The production deployment at <https://88kbleirad-ltp.cv> is a **Cloudflare Workers** project (`portfolio-88kbleirad`): one Worker answers both the static site and the contact API. `npm run build` produces `dist/`, and `wrangler deploy` uploads the Worker together with those assets.

```mermaid
flowchart LR
  B[Browser] -->|GET / · /portfolio?tab=…| W[Cloudflare Worker<br/>portfolio-88kbleirad]
  W -->|assets binding + SPA fallback| A[dist/ static SPA]
  B -->|POST /api/contact| W
  W --> C[shared/contact.ts<br/>validate + sanitize]
  C -->|Resend API| R[Resend]
  R --> M[(Destination inbox)]
  B -.->|alternative target| N[Netlify<br/>dist/ + netlify/functions/contact.ts]
  N --> C
```

Both targets share the same validation and send path (`shared/contact.ts`) — only the thin request handler differs (`worker/index.ts` for Cloudflare, `netlify/functions/contact.ts` for Netlify). Details for each target are in the two sections below.

## Project Structure

```
Profile_Personal/
├── netlify.toml             # build settings + SPA rewrite for client-side routes
├── wrangler.jsonc           # Cloudflare Workers deploy: static assets + /api/* routing
├── index.html               # document head (title, description, Open Graph)
├── public/
│   ├── avatar.jpg           # profile photo
│   └── robots.txt
├── docs/
│   └── screenshots/         # README screenshots: desktop/ · mobile/ *.webp
├── scripts/
│   └── screenshots.mjs      # Playwright capture of the deployed site (npm run screenshots)
├── netlify/
│   └── functions/
│       └── contact.ts       # Netlify handler for POST /api/contact (read .env there)
├── shared/
│   └── contact.ts           # validation + Resend send, shared by both runtimes
├── worker/
│   └── index.ts             # Cloudflare Worker: assets + POST /api/contact
├── src/
│   ├── App.tsx              # routes: / · /portfolio · 404
│   ├── components/
│   │   ├── PanelHeader.tsx  # heading used by every portfolio panel
│   │   ├── ProjectCard.tsx  # repository card (thumbnail, tech, source link)
│   │   ├── SiteFooter.tsx   # mantle footer: links + social profiles
│   │   ├── SiteHeader.tsx   # mantle navbar shell
│   │   ├── SocialLinks.tsx  # GitHub · Reddit · Facebook · LinkedIn · X
│   │   ├── TabNav.tsx       # the five portfolio tabs
│   │   ├── TabPanelStage.tsx # slide viewport, panel track, switch state
│   │   ├── icons/           # brand glyphs: social marks + SkillGlyph for the tool logos
│   │   └── ui/              # shadcn/ui primitives
│   ├── data/
│   │   └── portfolio.ts     # single source of truth for all content
│   ├── hooks/
│   │   ├── use-prefers-reduced-motion.ts # live reduced-motion flag
│   │   ├── use-mobile.tsx
│   │   └── use-toast.ts
│   ├── lib/
│   │   ├── motion.ts        # tab timing tokens, shared by CSS and JS
│   │   └── utils.ts
│   ├── pages/
│   │   ├── Portfolio.tsx    # /portfolio — tabbed content
│   │   ├── Profile.tsx      # / — personal intro
│   │   └── NotFound.tsx     # 404
│   ├── sections/            # AboutPanel · SkillsPanel · ProjectsPanel · LearningPanel · ContactPanel
│   ├── index.css            # Catppuccin Mocha tokens + base layer
│   └── main.tsx             # application entry point
├── tailwind.config.ts       # palette, radius scale, animation
└── vite.config.ts           # Vite configuration
```

## Installation

Requirements: **Node.js** (LTS version recommended) and **npm** installed.

```bash
npm install
```

## Run in Development Mode

```bash
npm run dev
```

Once running, open the URL shown in the terminal (usually `http://localhost:5173`).

## Build for Production

```bash
npm run build
```

The build output is generated in the `dist/` folder.

## Lint the Codebase

```bash
npm run lint
```

## Deployment (Netlify)

`netlify.toml` sets the build command (`npm run build`), the publish directory (`dist`) and the SPA rewrite:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

The rewrite only applies when no real file matches, so `/assets/*`, `/avatar.jpg` and other static files are still served directly. This is what makes a direct refresh of `/portfolio` (or any `?tab=` deep link) work in production.

## Deployment (Cloudflare Workers)

`wrangler.jsonc` is **required**: without a config file `wrangler deploy` tries to auto-configure the project as a Vite app and aborts with *"The version of Vite used in the project ("5.4.19") cannot be automatically configured. Please update the Vite version to at least 6.0.0"*, because Cloudflare's Vite integration needs Vite ≥ 6. An explicit config skips that detection — Vite stays on 5.

The Worker (`worker/index.ts`) serves the built SPA from `dist/` through the assets binding and handles `POST /api/contact`:

- `assets.not_found_handling: "single-page-application"` — the same deep-link behaviour as the Netlify rewrite (`/portfolio` and any `?tab=` link work on refresh).
- `assets.run_worker_first: ["/api/*"]` — required, since the SPA fallback would otherwise answer `/api/*` with `index.html` (a 200 that the contact form would read as a successful send).

```bash
npm run build
npm run deploy                                    # npx wrangler deploy

npx wrangler secret put RESEND_API_KEY            # once; the contact form is inert without it
npx wrangler secret put CONTACT_FROM_EMAIL        # optional; the verified address contact@mail.88kbleirad-ltp.cv is the default
npx wrangler secret put DESTINATION_EMAIL         # optional, defaults to phonglt.23ns@vku.udn.vn
```

Without `RESEND_API_KEY` the endpoint answers `422 {noApiKey: true}`, which the form turns into the "open your mail client" fallback. Locally the secrets come from `.dev.vars` (Wrangler) or `.env` (`npm run dev` / Netlify), so all three environments behave the same.

The mail is sent as `Nguyễn Văn A <contact@mail.88kbleirad-ltp.cv>`: the display name is whatever the visitor typed in the `name` field (sanitized to a single line and stripped of `< > , ; : " \` so a crafted name cannot inject headers or extra recipients, and falling back to `Portfolio Contact` when nothing survives), while the address is always `DEFAULT_FROM_ADDRESS` (`shared/contact.ts`) — `CONTACT_FROM_EMAIL` overrides only that address, with or without a `Display Name <…>` wrapper. Resend accepts the address only while the `mail.88kbleirad-ltp.cv` domain stays verified under *Domains* in the Resend account; if the API refuses it (`403 … domain is not verified`) the send is retried as `onboarding@resend.dev` (`FALLBACK_FROM_ADDRESS`, which Resend delivers only to the account owner's own address) and a warning is logged, so the form keeps working while DNS is off. When both attempts fail the endpoint answers `502` with Resend's message, and a successful send reports the full `From` it actually used as `sender`. `reply_to` is always the visitor's address, so replying from the inbox reaches them directly.

## Content sources

Project descriptions are written from each repository's README; repository links and thumbnails point at the repositories themselves (`https://github.com/88kbleirad/<repo>`). No demo links, statistics or achievements are invented — an entry only shows a "Demo" link when a public demo URL exists in the repository (currently none).

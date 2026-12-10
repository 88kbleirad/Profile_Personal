# Design

## Palette and theme modes

| Flavor | Mode | Background | Accent |
|---|---|---|---|
| **Latte** | Light | `#eff1f5` | `#1e66f5` |
| **Frappé** | Soft dark | `#303446` | `#8caaee` |
| **Macchiato** | Medium dark | `#24273a` | `#8aadf4` |
| **Mocha** (default) | Deep dark | `#1e1e2e` | `#89b4fa` |

Mode `system` is the default and follows the OS: a light preference renders Latte, a dark one renders the chosen flavour. Latte is the only light flavour, so choosing it sets the mode to light, and choosing another flavour while in light mode returns to dark. Mode and flavour persist under `catppuccin-mode` and `catppuccin-flavor`; the resolved flavour is applied to the document as `data-theme="<flavour>"` plus a `.dark` / `.light` class, with `color-scheme` and `<meta name="theme-color">` following it.

## UI conventions

- Palette only: the tokens (`bg-ctp-surface0`, `text-ctp-subtext1`, `border-ctp-surface1`, …) over the surfaces `base` (page), `mantle` (navbar and footer), `crust` (image frames), `surface0/1/2` (cards, borders). No Tailwind default colours and no hex literals in components.
- Accents: `blue` (primary), `mauve` (accent), `sky` / `green` / `yellow` / `red` (status), `lavender` (focus ring, active tab).
- **Square corners are an invariant:** `--radius: 0rem` zeroes every radius utility — no `rounded-*`, no arbitrary radii, no raw `border-radius`.
- A brand colour stays on a skill tile only while it remains legible (WCAG 3:1 for graphics); darker ones fall back to `hsl(var(--ctp-text))`.

## Routing and navigation

| Route | Page |
|---|---|
| `/` | `src/pages/Profile.tsx` — landing page: intro, focus areas, social links, three featured repositories |
| `/portfolio` | `src/pages/Portfolio.tsx` — one section at a time: About · Skills · Projects · Learning · Contact |
| `*` | `src/pages/NotFound.tsx` |

The URL is the only tab state (`/portfolio?tab=projects`), so sections can be shared, refreshed and reached with Back/Forward; an unknown value falls back to `about` and is normalised in the URL. Panel markup lives in `src/sections/`; all content is data-driven from `src/data/portfolio.ts`.

## Motion and accessibility

- A switch is one transition on `transform: translateX()` over a full width in `400ms ease-in-out`. Panels sit one viewport wide in a single track, so at most two are on screen and the leaving one is `inert` and `aria-hidden` from the moment it starts moving.
- Nothing fades and nothing moves vertically. The stage eases from the height of the panel leaving to the height of the panel arriving, and is `auto` at rest, so long panels keep scrolling.
- `prefers-reduced-motion: reduce` drops the slide entirely and is honoured live, including when the setting changes while the page is open.

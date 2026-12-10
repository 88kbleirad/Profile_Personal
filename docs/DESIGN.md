# Design notes

How the interface is put together: the two pages and their routing, the Catppuccin theme layer, and the tab motion. The code is the source of truth — this document explains the intent behind it.

## Pages and routing

The site has exactly two pages:

| Route | Page | Content |
|---|---|---|
| `/` | `src/pages/Profile.tsx` | Compact intro (about half the desktop viewport, natural height on mobile): name, avatar, short intro, focus areas, social links, CTA into the portfolio, and three featured repositories |
| `/portfolio` | `src/pages/Portfolio.tsx` | One section at a time, switched from the navbar: **About · Skills · Projects · Learning · Contact** |

Tab state lives in the URL (`/portfolio?tab=projects`), so tabs can be deep-linked, refreshed and navigated with the browser Back/Forward buttons. An unknown `?tab=` value falls back to `about` and normalises the URL. The panels share one horizontal track a viewport wide, so at most two are on screen during a switch; the one on its way out is `inert` and `aria-hidden` from the moment it starts moving.

Content is data-driven: `src/data/portfolio.ts` holds the profile facts, social links, skills, the five repositories and the contact details. Section markup lives in `src/sections/`, shared chrome in `src/components/`.

The Skills list is grouped in three levels — group → sub-group → tool — and every tool carries its own icon: a brand glyph (`{ brand: "cisco" }`, resolved by `src/components/icons/SkillGlyph.tsx`) when the tool has a logo Simple Icons ships, otherwise a semantic Lucide icon (`{ lucide: Router }`). A brand colour is kept only when it stays legible on the tile (WCAG 3:1 for graphics); darker ones fall back to `hsl(var(--ctp-text))` rather than being flattened or filtered.

## Theme layer

`ThemeProvider` (`src/lib/theme.tsx`) holds a **mode** and a **flavour** and derives the flavour actually rendered:

- Defaults: mode `system`, flavour `mocha` — so the site opens dark unless the visitor's OS asks for light.
- `mode` is `light`, `dark` or `system`; `flavour` is `latte`, `frappe`, `macchiato` or `mocha`. Latte is the only light flavour.
- Mode `light` always renders Latte. Mode `dark` renders the stored flavour, promoted to Mocha if that flavour is Latte. Mode `system` follows the OS: light preference renders Latte, dark preference renders the stored flavour (again promoted from Latte).
- Selecting Latte sets the mode to `light`; selecting another flavour while the mode is `light` sets it back to `dark`.
- Both choices persist in local storage under `catppuccin-mode` and `catppuccin-flavor` (`src/lib/theme-types.ts`), and the OS preference is tracked live through a `prefers-color-scheme` listener.
- The resolved flavour is applied to the document as `data-theme="<flavour>"` plus a `.dark` / `.light` class, `color-scheme` is set accordingly, and `<meta name="theme-color">` is updated to the flavour's base colour.

## Catppuccin palette

The UI implements the official **Catppuccin** palette supporting all 4 flavors, with dynamic **Light / Dark / System** modes:

| Flavor | Mode | Background | Accent |
|---|---|---|---|
| **Latte** | Light | `#eff1f5` | `#1e66f5` (Blue) |
| **Frappé** | Soft Dark | `#303446` | `#8caaee` (Blue) |
| **Macchiato** | Medium Dark | `#24273a` | `#8aadf4` (Blue) |
| **Mocha** (Default) | Deep Dark | `#1e1e2e` | `#89b4fa` (Blue) |

- The switcher in the site header (`src/components/ThemeToggle.tsx`) exposes the four flavours and the three modes described above.
- `src/index.css` holds the raw palette (`--ctp-*` for all 4 flavors converted to exact HSL) plus the semantic tokens (`--background`, `--card`, `--primary`, …) that shadcn/ui components consume via `tailwind.config.ts`.
- Surfaces: `base` page background, `mantle` navbar and footer, `crust` image frames, `surface0` cards/panels/inputs, `surface1` borders, `surface2` strong borders.
- Accents: `blue` (primary), `mauve` (accent), `sky` / `green` / `yellow` / `red` (status), `lavender` (focus ring and active tab).
- **Square corners are an invariant.** `--radius: 0rem` zeroes every Tailwind radius utility; do not add `rounded-full`, `rounded-xl`, arbitrary radii (`rounded-[…]`) or raw `border-radius`.
- Use the palette tokens (`bg-ctp-surface0`, `text-ctp-subtext1`, `border-ctp-surface1`, …) — never Tailwind's default palette (`bg-green-500`) or hex literals.

## Tab motion

- **Motion:** a tab switch drags the whole content area sideways — the panels sit in one flex track, each exactly a viewport wide, and a switch is one transition on `transform: translateX()` over a full width in `400ms ease-in-out`, both panels moving at once. Nothing fades and nothing moves vertically: content stays at `opacity: 1` throughout. `src/lib/motion.ts` holds the duration and the easing once; `tailwind.config.ts` derives the `duration-tab` utility for the navbar chrome from the same token.
- **One switch at a time:** the URL is the only request, and `TabPanelStage.tsx` is the only thing acting on it. A switch has three steps: park (both panels in place, transition off), move (transition on, one full width), reset (leaving panel dropped, position normalised with the transition off again) — so a click produces exactly one slide, in the direction of the tab index picked, and never a snap back afterwards. A click that lands mid-move is taken up right after that move, and only the last one is kept: nothing queues up and no intermediate tab is ever slid past. Clicking the tab already in view does nothing at all.
- **Layout:** the effect lives in its own viewport (`overflow: hidden`) with a small padding matched by an equal negative margin, so the slide can never widen the page and focus rings still have room at the edges. The viewport eases from the height of the panel leaving to the height of the panel arriving on the slide clock, so switching between panels of different heights does not yank the page; at rest it is `auto`, so long panels keep scrolling and the footer stays below them.
- `prefers-reduced-motion: reduce` drops the slide entirely — panels swap in place, with no waiting on a transition — and it is honoured live, including when the setting changes while the page is open (`src/hooks/use-prefers-reduced-motion.ts`).

## File map

The README keeps a short tree; this is the full one, including the files that only matter when changing the design.

```
Profile_Personal/
├── index.html               # document head (title, description, Open Graph)
├── public/
│   ├── avatar.jpg           # profile photo
│   ├── robots.txt
│   └── sitemap.xml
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
│   │   ├── ThemeToggle.tsx  # mode + flavour menu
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
│   │   ├── theme.tsx        # Catppuccin mode/flavour provider
│   │   ├── theme-types.ts   # flavours, storage keys, context type
│   │   └── utils.ts
│   ├── pages/
│   │   ├── Portfolio.tsx    # /portfolio — tabbed content
│   │   ├── Profile.tsx      # / — personal intro
│   │   └── NotFound.tsx     # 404
│   ├── sections/            # AboutPanel · SkillsPanel · ProjectsPanel · LearningPanel · ContactPanel
│   ├── index.css            # Catppuccin tokens + base layer
│   └── main.tsx             # application entry point
└── tailwind.config.ts       # palette, radius scale, animation
```


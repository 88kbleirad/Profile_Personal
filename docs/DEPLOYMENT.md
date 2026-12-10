# Deployment

The site is a static SPA plus one JSON endpoint, `POST /api/contact`. Production is **Cloudflare Workers**; **Netlify** is a supported alternative running the same shared handler.

## Contact API contract

Request body (`application/json`): `{ name, email, subject, message }` — all four required.

| Status | Body | When |
|---|---|---|
| `200` | `{ success: true, sender, message }` | Resend accepted the send. `sender` is the `From` that was actually used; the recipient's address is deliberately not echoed back |
| `400` | `{ error }` | Malformed JSON, a missing field, or an unusable address |
| `422` | `{ success: false, noApiKey: true, error }` | `RESEND_API_KEY` is not configured — the form says why and offers the mail-client fallback |
| `500` | `{ error }` | The request to Resend itself failed |
| `502` | `{ error }` | Resend rejected the send; the API's message is passed through |
| `404` | `{ error: "Not Found" }` | Any other `/api/*` path (Cloudflare Worker) |
| `405` | `{ error: "Method Not Allowed. Please use POST." }` | A non-POST request to `/api/contact` |

The form treats a send as successful only when `response.ok` **and** `body.success === true` (`src/sections/ContactPanel.tsx`), so a non-JSON or error response can never be mistaken for a delivered message. A client-side abort after 6 seconds is reported as a timeout.

## Sender identity and the fallback

The mail is sent as `<visitor's name> <verified sender address>`:

- The display name is whatever the visitor typed in `name`, sanitized to a single line and stripped of `< > , ; : " \` so a crafted name cannot inject headers or extra recipients, falling back to `Portfolio Contact` when nothing survives.
- The address is always `DEFAULT_FROM_ADDRESS` (`shared/contact.ts`) — `CONTACT_FROM_EMAIL` overrides only that address, with or without a `Display Name <…>` wrapper, and is ignored when it carries no address. A visitor's address never becomes the sender.
- `reply_to` is always the visitor's address, so replying from the inbox reaches them directly.
- If Resend refuses the configured sender with `403 … domain is not verified`, the send is retried once as `onboarding@resend.dev` (`FALLBACK_FROM_ADDRESS`) and a warning is logged. That shared sender only delivers to the Resend account owner's own address, so the retry keeps the form working while `mail.88kbleirad-ltp.cv` is unverified — it is not a general-purpose delivery guarantee.
- If both attempts fail the endpoint answers `502` with Resend's message.

## Cloudflare Workers (production)

`portfolio-88kbleirad` at <https://88kbleirad-ltp.cv>. `worker/index.ts` serves the built SPA from `dist/` through the assets binding and handles `POST /api/contact`; every other path is proxied to the assets binding.

`wrangler.jsonc` is **required**: without a config file `wrangler deploy` tries to auto-configure the project as a Vite app and aborts with *"The version of Vite used in the project ("5.4.19") cannot be automatically configured. Please update the Vite version to at least 6.0.0"*, because Cloudflare's Vite integration needs Vite ≥ 6. An explicit config skips that detection — Vite stays on 5.

Two asset settings matter:

- `assets.not_found_handling: "single-page-application"` — `/portfolio` and any `?tab=` deep link fall back to `index.html` on refresh.
- `assets.run_worker_first: ["/api/*"]` — required, otherwise the SPA fallback answers the API paths with `index.html` and the contact endpoint is never reached.

```bash
npm run build
npm run deploy                                    # npx wrangler deploy

npx wrangler secret put RESEND_API_KEY            # required; the contact form is inert without it
npx wrangler secret put CONTACT_FROM_EMAIL        # optional; address only, defaults to contact@mail.88kbleirad-ltp.cv
npx wrangler secret put DESTINATION_EMAIL         # optional; defaults to phonglt.23ns@vku.udn.vn
```

## Netlify (alternative)

`netlify.toml` sets the build command (`npm run build`), the publish directory (`dist`), the function directory (`netlify/functions`) and two redirects: `/api/*` to `/.netlify/functions/:splat`, and everything else to `/index.html` with a `200`. The rewrite only applies when no real file matches, so `/assets/*`, `/avatar.jpg` and the other static files are still served directly.

Deploy the repository as a Netlify site and set `RESEND_API_KEY` (and optionally `CONTACT_FROM_EMAIL`, `DESTINATION_EMAIL`) in the site's environment variables.

## Environment variables

| Name | Purpose |
|---|---|
| `RESEND_API_KEY` | Resend API key. Without it the endpoint answers `422 { noApiKey: true }` and the UI falls back to the visitor's mail client |
| `CONTACT_FROM_EMAIL` | Verified sender **address** only. The display name is always the visitor's; defaults to `contact@mail.88kbleirad-ltp.cv` |
| `DESTINATION_EMAIL` | Inbox that receives the messages; defaults to `phonglt.23ns@vku.udn.vn` |

`.env.example` lists the three names. Locally they are read from `.env` — the dev server loads the Netlify handler, which falls back to that file — or from `.dev.vars` under Wrangler; in production they come from `wrangler secret put` or the Netlify environment.

`npm run dev` mounts `netlify/functions/contact.ts` on the Vite dev server through a small middleware plugin in `vite.config.ts`, so `POST /api/contact` works locally exactly as it does on Netlify, without a second process.

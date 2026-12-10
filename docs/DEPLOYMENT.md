# Deployment

## Cloudflare Workers (production)

`portfolio-88kbleirad` at <https://88kbleirad-ltp.cv>. One Worker serves the built SPA from `dist/` through its assets binding and handles `POST /api/contact`.

```bash
npm run build
npm run deploy                                 # wrangler deploy
npx wrangler secret put RESEND_API_KEY         # required for the contact form
npx wrangler secret put CONTACT_FROM_EMAIL     # optional: sender address only
npx wrangler secret put DESTINATION_EMAIL      # optional: destination inbox
```

Keep `wrangler.jsonc` in the repository: without it `wrangler deploy` tries to auto-configure the project for Cloudflare's Vite integration and aborts, because Vite is on 5 here while that integration needs ≥ 6. Two asset settings are required:

- `not_found_handling: "single-page-application"` — `/portfolio` and any `?tab=` deep link survive a refresh.
- `run_worker_first: ["/api/*"]` — otherwise the SPA fallback answers the API paths with `index.html` and the endpoint is never reached.

## Netlify (alternative)

`netlify.toml` builds with `npm run build`, publishes `dist/`, maps `/api/*` to `netlify/functions/:splat` and rewrites everything else to `/index.html` with a `200`; real files still win over the rewrite. Set `RESEND_API_KEY` (and optionally the other two variables) in the site's environment.

## Secrets and sender configuration

| Name | Purpose |
|---|---|
| `RESEND_API_KEY` | Resend API key; without it the endpoint answers `422 { noApiKey: true }` |
| `CONTACT_FROM_EMAIL` | Sender **address** only, with or without a `Display Name <…>` wrapper; defaults to `contact@mail.88kbleirad-ltp.cv` |
| `DESTINATION_EMAIL` | Inbox that receives the messages; defaults to `phonglt.23ns@vku.udn.vn` |

Secrets come from `wrangler secret put` (Cloudflare) or the site's environment variables (Netlify); locally from `.env` — see [DEVELOPMENT.md](DEVELOPMENT.md).

Resend accepts the sender address only while that domain stays verified under *Domains* in the Resend account. If Resend refuses it (`403 … domain is not verified`) the send is retried once as `onboarding@resend.dev`, which delivers only to the Resend account owner's own address — enough to keep the form working while DNS is off, not a general delivery guarantee.

## API contract

`POST /api/contact` with `{ name, email, subject, message }`, all four required:

| Status | Body | When |
|---|---|---|
| `200` | `{ success: true, sender, message }` | Resend accepted the send |
| `400` | `{ error }` | Malformed JSON, a missing field, or an unusable address |
| `422` | `{ success: false, noApiKey: true, error }` | `RESEND_API_KEY` is not configured |
| `500` · `502` | `{ error }` | The request to Resend failed · Resend rejected the send |
| `404` · `405` | `{ error }` | Unknown `/api/*` path · method other than `POST` |

The form reports success only when the response is `ok` **and** `body.success === true`; an abort after 6 seconds is shown as a timeout.

## Production checklist

- `/` and `/portfolio?tab=<id>` load directly on the deployed domain.
- Every section renders, including project thumbnails, with no console error.
- Without a key the form reports `noApiKey`; with one, the mail arrives in `DESTINATION_EMAIL` and replying reaches the visitor.
- `curl -i -X GET https://<domain>/api/contact` answers `405`.

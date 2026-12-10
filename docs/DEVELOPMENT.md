# Development

## Prerequisites

Node.js (LTS) and npm.

## Commands

```bash
npm install        # once
npm run dev        # http://localhost:8080, contact endpoint included
npm run build      # production build into dist/
npm run preview    # serve the built output
npm run lint       # ESLint
```

`npm run dev` mounts `POST /api/contact` through a plugin in `vite.config.ts` that calls the same shared handler the Worker runs, so the contact form works locally without a second process.

## Environment variables

Copy `.env.example` to `.env`; only the contact form needs them.

| Name | Purpose |
|---|---|
| `RESEND_API_KEY` | Resend API key. Without it the endpoint answers `422 { noApiKey: true }` and the form falls back to the visitor's mail client |
| `CONTACT_FROM_EMAIL` | Sender **address** only — the display name is always the visitor's; defaults to `contact@mail.88kbleirad-ltp.cv` |
| `DESTINATION_EMAIL` | Inbox that receives the messages; defaults to `phonglt.23ns@vku.udn.vn` |

There is no database and no server-side session state; nothing else needs configuration.

## Tests

```bash
npm test            # Vitest: unit and component tests (jsdom)
npm run test:watch  # Vitest in watch mode
npm run test:e2e    # Playwright: the contact flow, in Chromium
```

Unit and component tests stub the Resend HTTP call and assert the request the handler builds — sender identity, `reply_to`, payload validation and the header-injection guards. The E2E suite is the same idea end to end: a real Chromium against a real Vite dev server booted in-process, with the Resend request still stubbed at the `fetch` boundary, so it also covers the browser wiring and no mail leaves the machine. Neither replaces a real send: production delivery depends on the `RESEND_API_KEY` secret and a sender domain verified in Resend (see [DEPLOYMENT.md](DEPLOYMENT.md)).

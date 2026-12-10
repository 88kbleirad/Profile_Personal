// Cloudflare Worker: serves the built Vite SPA from ./dist and handles the
// contact form API that netlify/functions/contact.ts provides on Netlify.
//
// Wrangler config: wrangler.jsonc (assets + run_worker_first: ["/api/*"]).
// Secrets: `npx wrangler secret put RESEND_API_KEY` (or .dev.vars locally),
// optional `DESTINATION_EMAIL` for the same var's default.

import { handleContactRequest } from "../shared/contact.ts";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  RESEND_API_KEY?: string;
  DESTINATION_EMAIL?: string;
}

function json(payload: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (!pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    if (pathname !== "/api/contact") {
      return json({ error: "Not Found" }, 404);
    }

    if (request.method !== "POST") {
      return json({ error: "Method Not Allowed. Please use POST." }, 405);
    }

    const result = await handleContactRequest(await request.text(), {
      apiKey: env.RESEND_API_KEY,
      destinationEmail: env.DESTINATION_EMAIL,
    });

    return json(result.payload, result.statusCode);
  },
};

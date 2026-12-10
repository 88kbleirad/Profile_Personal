// Cloudflare Worker: serves the built SPA from ./dist and handles
// POST /api/contact. Config and secrets: wrangler.jsonc, docs/DEPLOYMENT.md.

import { handleContactRequest } from "../shared/contact.ts";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  RESEND_API_KEY?: string;
  /** Optional from-address override; the display name is always the visitor's. */
  CONTACT_FROM_EMAIL?: string;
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
      fromEmail: env.CONTACT_FROM_EMAIL,
      destinationEmail: env.DESTINATION_EMAIL,
    });

    return json(result.payload, result.statusCode);
  },
};

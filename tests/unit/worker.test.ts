import { describe, expect, it } from "vitest";

import worker from "../../worker/index.ts";
import { DEFAULT_DESTINATION_EMAIL, DEFAULT_FROM_ADDRESS } from "../../shared/contact.ts";
import { stubResend } from "../helpers/resend.ts";

const stored = new Map<string, string>();
// Minimal stand-in for the Workers assets binding; records what the Worker proxied.
const assets = {
  async fetch(request: Request): Promise<Response> {
    stored.set("assets", new URL(request.url).pathname);
    return new Response("<html>SPA</html>", { status: 200, headers: { "Content-Type": "text/html" } });
  },
};

const payload = {
  name: "Nguyễn Văn A",
  email: "nguyenvana@gmail.com",
  subject: "Hợp tác",
  message: "Xin chào",
};

function contactRequest(body: unknown, method = "POST") {
  return new Request("https://portfolio.test/api/contact", {
    method,
    headers: { "Content-Type": "application/json" },
    body: method === "POST" ? JSON.stringify(body) : undefined,
  });
}

describe("Worker /api/contact", () => {
  it("sends the visitor's name as the From display name and their address as reply_to", async () => {
    const calls = stubResend([{ status: 200 }]);

    const response = await worker.fetch(contactRequest(payload), { ASSETS: assets, RESEND_API_KEY: "re_worker_key" });

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/json");
    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toMatchObject({ success: true, sender: `Nguyễn Văn A <${DEFAULT_FROM_ADDRESS}>` });
    expect(calls[0].body.from).toBe(`Nguyễn Văn A <${DEFAULT_FROM_ADDRESS}>`);
    expect(calls[0].body.reply_to).toBe("nguyenvana@gmail.com");
    expect(calls[0].body.to).toEqual([DEFAULT_DESTINATION_EMAIL]);
    expect(calls[0].authorization).toBe("Bearer re_worker_key");
  });

  it("honours DESTINATION_EMAIL and CONTACT_FROM_EMAIL from the Worker environment", async () => {
    const calls = stubResend([{ status: 200 }]);

    const response = await worker.fetch(contactRequest({ ...payload, name: "Trần Thị B" }), {
      ASSETS: assets,
      RESEND_API_KEY: "re_worker_key",
      DESTINATION_EMAIL: "owner@example.com",
      CONTACT_FROM_EMAIL: `Portfolio <${DEFAULT_FROM_ADDRESS}>`,
    });

    const body = (await response.json()) as Record<string, unknown>;
    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(calls[0].body.from).toBe(`Trần Thị B <${DEFAULT_FROM_ADDRESS}>`);
    expect(calls[0].body.to).toEqual(["owner@example.com"]);
  });

  it("answers 422 when the Worker has no RESEND_API_KEY", async () => {
    const calls = stubResend([{ status: 200 }]);

    const response = await worker.fetch(contactRequest(payload), { ASSETS: assets });

    expect(response.status).toBe(422);
    expect((await response.json()) as Record<string, unknown>).toMatchObject({ noApiKey: true });
    expect(calls).toHaveLength(0);
  });

  it("rejects a non-POST request", async () => {
    const response = await worker.fetch(new Request("https://portfolio.test/api/contact"), { ASSETS: assets });

    expect(response.status).toBe(405);
  });

  it("404s an unknown API route", async () => {
    const response = await worker.fetch(new Request("https://portfolio.test/api/unknown"), { ASSETS: assets });

    expect(response.status).toBe(404);
  });

  it("serves everything outside /api/ from the assets binding", async () => {
    const response = await worker.fetch(new Request("https://portfolio.test/portfolio?tab=contact"), { ASSETS: assets });

    expect(response.status).toBe(200);
    expect(await response.text()).toContain("SPA");
    expect(stored.get("assets")).toBe("/portfolio");
  });
});
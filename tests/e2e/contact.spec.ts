import { expect, test } from "@playwright/test";
import { createServer, type ViteDevServer } from "vite";

import type { ResendMail } from "../helpers/resend.ts";

/**
 * End-to-end contact flow: a real Chromium against a real Vite dev server, which
 * routes /api/contact through netlify/functions/contact.ts into the shared
 * handler. The dev server runs in this process, so the stubbed `fetch` below
 * captures what the handler asks Resend to send without any mail leaving the
 * machine.
 */

const PORT = 5199;
/** Written in full `Name <address>` form to prove the display name is never taken from it. */
const ENV_FROM = "Portfolio Contact <contact@mail.88kbleirad-ltp.cv>";
const VERIFIED_ADDRESS = "contact@mail.88kbleirad-ltp.cv";
const INBOX = "inbox@e2e.test";

const sent: ResendMail[] = [];
let server: ViteDevServer;
let baseUrl: string;

const cases = [
  { name: "Nguyễn Văn A", email: "nguyenvana@gmail.com", expectedFrom: `Nguyễn Văn A <${VERIFIED_ADDRESS}>` },
  { name: "Trần Thị B", email: "tranthib@example.com", expectedFrom: `Trần Thị B <${VERIFIED_ADDRESS}>` },
  {
    name: "O'Brien, Patrick",
    email: "patrick.obrien+dev@example.co.uk",
    expectedFrom: `O'Brien Patrick <${VERIFIED_ADDRESS}>`,
  },
  { name: "Lê Thanh Phong", email: "phong@mail.88kbleirad-ltp.cv", expectedFrom: `Lê Thanh Phong <${VERIFIED_ADDRESS}>` },
];

test.beforeAll(async () => {
  process.env.RESEND_API_KEY = "re_e2e_placeholder";
  process.env.CONTACT_FROM_EMAIL = ENV_FROM;
  process.env.DESTINATION_EMAIL = INBOX;

  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (!url.startsWith("https://api.resend.com/")) return realFetch(input, init);

    sent.push(JSON.parse(String(init?.body ?? "{}")) as ResendMail);
    return new Response(JSON.stringify({ id: "e2e" }), { status: 200, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;

  server = await createServer({
    configFile: "vite.config.ts",
    logLevel: "error",
    server: { host: "127.0.0.1", port: PORT, strictPort: true },
  });
  await server.listen();
  baseUrl = server.resolvedUrls?.local[0] ?? `http://127.0.0.1:${PORT}/`;
});

test.afterAll(async () => {
  await server?.close();
});

for (const { name, email, expectedFrom } of cases) {
  test(`delivers a message from ${name} <${email}>`, async ({ page }) => {
    await page.goto(`${baseUrl}portfolio?tab=contact`);
    const form = page.locator("form");

    await form.getByLabel("Your name").fill(name);
    await form.getByLabel("Email address").fill(email);
    await form.getByLabel("Subject").fill("Hợp tác dự án Network");
    await form.getByLabel("Message").fill("Xin chào, tôi muốn hợp tác.");
    await form.getByRole("button", { name: /Gửi tin nhắn trực tiếp/ }).click();

    const notice = form.getByText(`Cảm ơn ${name}! Tin nhắn của bạn đã được gửi thành công.`);
    await expect(notice).toBeVisible();
    expect(await notice.textContent()).not.toContain(INBOX);

    const mail = sent.at(-1);
    expect(mail?.from).toBe(expectedFrom);
    expect(mail?.reply_to).toBe(email);
    expect(mail?.to).toEqual([INBOX]);
  });
}

test("strips header injection out of a crafted API payload", async ({ request }) => {
  const before = sent.length;

  const response = await request.post(`${baseUrl}api/contact`, {
    data: {
      name: "Evil\r\nBcc: attacker@evil.com",
      email: "attacker@evil.com",
      subject: "Hi\r\nX-Injected: 1",
      message: "payload",
    },
  });

  expect(response.status()).toBe(200);
  expect(sent.length).toBe(before + 1);

  const mail = sent.at(-1);
  expect(mail?.from).toBe(`Evil Bcc attacker evil.com <${VERIFIED_ADDRESS}>`);
  expect(mail?.from).not.toMatch(/[\r\n]/);
  expect(mail?.subject).not.toMatch(/[\r\n]/);
  expect(mail?.reply_to).toBe("attacker@evil.com");
});

test("rejects an address that could break out of the reply_to header", async ({ request }) => {
  const before = sent.length;

  const response = await request.post(`${baseUrl}api/contact`, {
    data: {
      name: "Nguyễn Văn A",
      email: "nguyenvana@gmail.com\r\nBcc: attacker@evil.com",
      subject: "Hợp tác",
      message: "payload",
    },
  });

  expect(response.status()).toBe(400);
  expect(sent.length).toBe(before);
});

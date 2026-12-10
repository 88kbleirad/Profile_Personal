import { describe, expect, it, vi } from "vitest";

import {
  DEFAULT_DESTINATION_EMAIL,
  DEFAULT_FROM_ADDRESS,
  DEFAULT_SENDER_NAME,
  FALLBACK_FROM_ADDRESS,
  handleContactRequest,
} from "../../shared/contact.ts";
import { stubResend } from "../helpers/resend.ts";

const RESEND_KEY = "re_test_key";

const validPayload = {
  name: "Nguyễn Văn A",
  email: "nguyenvana@gmail.com",
  subject: "Hợp tác dự án Network",
  message: "Xin chào, tôi muốn hợp tác.",
};

describe("handleContactRequest: sender identity", () => {
  it("uses the visitor's name as the display name and the verified address as the sender", async () => {
    const calls = stubResend([{ status: 200 }]);

    const result = await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY });

    expect(result.statusCode).toBe(200);
    expect(result.payload).toMatchObject({ success: true, sender: "Nguyễn Văn A <contact@mail.88kbleirad-ltp.cv>" });
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe("https://api.resend.com/emails");
    expect(calls[0].body.from).toBe("Nguyễn Văn A <contact@mail.88kbleirad-ltp.cv>");
    expect(calls[0].body.reply_to).toBe("nguyenvana@gmail.com");
    expect(calls[0].body.to).toEqual([DEFAULT_DESTINATION_EMAIL]);
    expect(calls[0].authorization).toBe(`Bearer ${RESEND_KEY}`);
  });

  it("keeps the visitor's address out of the From header", async () => {
    const calls = stubResend([{ status: 200 }]);

    await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY });

    expect(calls[0].body.from).not.toContain("gmail.com");
  });

  it("never uses the recipient's inbox as the sender", async () => {
    const calls = stubResend([{ status: 200 }]);

    await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY, destinationEmail: "owner@example.com" });

    expect(calls[0].body.to).toEqual(["owner@example.com"]);
    expect(calls[0].body.from).toBe("Nguyễn Văn A <contact@mail.88kbleirad-ltp.cv>");
  });

  it("does not echo the recipient's inbox back to the browser", async () => {
    stubResend([{ status: 200 }]);

    const result = await handleContactRequest(JSON.stringify(validPayload), {
      apiKey: RESEND_KEY,
      destinationEmail: "owner@example.com",
    });

    expect(JSON.stringify(result.payload)).not.toContain("owner@example.com");
  });

  it("takes only the address from CONTACT_FROM_EMAIL, whatever form it is written in", async () => {
    for (const fromEmail of [DEFAULT_FROM_ADDRESS, `Portfolio Contact <${DEFAULT_FROM_ADDRESS}>`, "  contact@mail.88kbleirad-ltp.cv  "]) {
      const calls = stubResend([{ status: 200 }]);

      await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY, fromEmail });

      expect(calls[0].body.from, fromEmail).toBe(`Nguyễn Văn A <${DEFAULT_FROM_ADDRESS}>`);
    }
  });

  it("falls back to the verified address when CONTACT_FROM_EMAIL holds no address", async () => {
    const calls = stubResend([{ status: 200 }]);

    await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY, fromEmail: "Portfolio Contact" });

    expect(calls[0].body.from).toBe(`Nguyễn Văn A <${DEFAULT_FROM_ADDRESS}>`);
  });

  it("trims the visitor's address before using it as reply_to", async () => {
    const calls = stubResend([{ status: 200 }]);

    await handleContactRequest(JSON.stringify({ ...validPayload, email: "  nguyenvana@gmail.com  " }), { apiKey: RESEND_KEY });

    expect(calls[0].body.reply_to).toBe("nguyenvana@gmail.com");
  });
});

describe("handleContactRequest: sanitization", () => {
  it("flattens a name and subject that try to inject extra headers", async () => {
    const calls = stubResend([{ status: 200 }]);

    await handleContactRequest(
      JSON.stringify({
        ...validPayload,
        name: "Evil\r\nBcc: attacker@evil.com",
        subject: "Hello\r\nX-Injected: 1",
      }),
      { apiKey: RESEND_KEY },
    );

    expect(calls[0].body.from).toBe(`Evil Bcc attacker evil.com <${DEFAULT_FROM_ADDRESS}>`);
    expect(calls[0].body.subject).toBe("[Portfolio Contact] Hello X-Injected: 1 — từ Evil Bcc attacker evil.com");
    expect(calls[0].body.from).not.toMatch(/[\r\n]/);
    expect(calls[0].body.subject).not.toMatch(/[\r\n]/);
  });

  it("escapes HTML a visitor's name and message carry", async () => {
    const calls = stubResend([{ status: 200 }]);

    await handleContactRequest(
      JSON.stringify({
        ...validPayload,
        name: "<script>alert(1)</script>",
        message: '<img src=x onerror="alert(1)">',
      }),
      { apiKey: RESEND_KEY },
    );

    const mail = calls[0].body;
    expect(mail.from).toBe(`script alert 1 /script <${DEFAULT_FROM_ADDRESS}>`);
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).not.toContain("<img src=x");
    expect(mail.html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt;");
  });

  it("falls back to a portfolio display name when nothing usable survives", async () => {
    const calls = stubResend([{ status: 200 }]);

    await handleContactRequest(JSON.stringify({ ...validPayload, name: '  <>()[]",;:@  ' }), { apiKey: RESEND_KEY });

    expect(calls[0].body.from).toBe(`${DEFAULT_SENDER_NAME} <${DEFAULT_FROM_ADDRESS}>`);
  });

  it("caps an over-long display name", async () => {
    const calls = stubResend([{ status: 200 }]);

    await handleContactRequest(JSON.stringify({ ...validPayload, name: "A".repeat(120) }), { apiKey: RESEND_KEY });

    expect(calls[0].body.from.split(" <")[0]).toHaveLength(60);
  });

  it("leaves ordinary names, including Vietnamese accents and apostrophes, intact", async () => {
    for (const name of ["Nguyễn Văn A", "Trần Thị B", "O'Brien Patrick", "Lê Thanh Phong"]) {
      const calls = stubResend([{ status: 200 }]);

      await handleContactRequest(JSON.stringify({ ...validPayload, name }), { apiKey: RESEND_KEY });

      expect(calls[0].body.from, name).toBe(`${name} <${DEFAULT_FROM_ADDRESS}>`);
    }
  });
});

describe("handleContactRequest: validation", () => {
  it("rejects an address that could break out of the reply_to header", async () => {
    const rejected = [
      "",
      "nguyenvana@",
      "nguyenvana@gmail",
      "a b@gmail.com",
      "a@gmail.com\r\nBcc: attacker@evil.com",
      "<nguyenvana@gmail.com>",
      "nguyenvana@gmail.com, attacker@evil.com",
      "nguyenvana@gmail.com;attacker@evil.com",
    ];

    for (const email of rejected) {
      const calls = stubResend([{ status: 200 }]);

      const result = await handleContactRequest(JSON.stringify({ ...validPayload, email }), { apiKey: RESEND_KEY });

      expect(result.statusCode, email).toBe(400);
      expect(calls, email).toHaveLength(0);
    }
  });

  it("accepts a normal address with plus addressing and subdomains", async () => {
    const calls = stubResend([{ status: 200 }]);

    const result = await handleContactRequest(
      JSON.stringify({ ...validPayload, email: "patrick.obrien+dev@sub.example.co.uk" }),
      { apiKey: RESEND_KEY },
    );

    expect(result.statusCode).toBe(200);
    expect(calls[0].body.reply_to).toBe("patrick.obrien+dev@sub.example.co.uk");
  });

  it("rejects a payload with a missing field", async () => {
    for (const field of ["name", "email", "subject", "message"] as const) {
      const calls = stubResend([{ status: 200 }]);

      const result = await handleContactRequest(JSON.stringify({ ...validPayload, [field]: "" }), { apiKey: RESEND_KEY });

      expect(result.statusCode, field).toBe(400);
      expect(calls, field).toHaveLength(0);
    }
  });

  it("rejects a body that is not JSON", async () => {
    const calls = stubResend([{ status: 200 }]);

    const result = await handleContactRequest("not json", { apiKey: RESEND_KEY });

    expect(result.statusCode).toBe(400);
    expect(calls).toHaveLength(0);
  });

  it("answers 422 without sending when the API key is missing", async () => {
    const calls = stubResend([{ status: 200 }]);

    const result = await handleContactRequest(JSON.stringify(validPayload), { apiKey: "   " });

    expect(result.statusCode).toBe(422);
    expect(result.payload).toMatchObject({ success: false, noApiKey: true });
    expect(calls).toHaveLength(0);
  });
});

describe("handleContactRequest: delivery", () => {
  it("reports the address Resend accepted", async () => {
    stubResend([{ status: 200, body: { id: "ok" } }]);

    const result = await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY });

    expect(result.payload.sender).toBe(`Nguyễn Văn A <${DEFAULT_FROM_ADDRESS}>`);
  });

  it("keeps the visitor's display name and reply_to when it retries with Resend's shared sender", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const calls = stubResend([
      { status: 403, body: { message: `The ${DEFAULT_FROM_ADDRESS.split("@")[1]} domain is not verified.` } },
      { status: 200, body: { id: "retried" } },
    ]);

    const result = await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY });

    expect(calls).toHaveLength(2);
    expect(calls[0].body.from).toBe(`Nguyễn Văn A <${DEFAULT_FROM_ADDRESS}>`);
    expect(calls[1].body.from).toBe(`Nguyễn Văn A <${FALLBACK_FROM_ADDRESS}>`);
    expect(calls[1].body.reply_to).toBe("nguyenvana@gmail.com");
    expect(calls[1].body.to).toEqual([DEFAULT_DESTINATION_EMAIL]);
    expect(result.statusCode).toBe(200);
    expect(result.payload.sender).toBe(`Nguyễn Văn A <${FALLBACK_FROM_ADDRESS}>`);
    expect(warn).toHaveBeenCalled();
  });

  it("does not retry another rejected sender", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const calls = stubResend([{ status: 403, body: { message: "Sender not allowed" } }]);

    const result = await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY });

    expect(calls).toHaveLength(1);
    expect(result.statusCode).toBe(502);
    expect(result.payload).toEqual({ error: "Sender not allowed" });
    expect(error).toHaveBeenCalled();
  });

  it("does not report success when Resend fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    stubResend([{ status: 500, body: { message: "Internal server error" } }]);

    const result = await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY });

    expect(result.statusCode).toBe(502);
    expect(result.payload).toEqual({ error: "Internal server error" });
    expect(result.payload).not.toHaveProperty("success");
  });

  it("reports a connection failure without leaking the API key", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("network down");
    });

    const result = await handleContactRequest(JSON.stringify(validPayload), { apiKey: RESEND_KEY });

    expect(result.statusCode).toBe(500);
    expect(JSON.stringify(result.payload)).not.toContain(RESEND_KEY);
  });
});

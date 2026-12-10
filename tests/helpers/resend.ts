import { vi } from "vitest";

/** The body the shared handler hands to `POST https://api.resend.com/emails`. */
export interface ResendMail {
  from: string;
  to: string[];
  reply_to: string;
  subject: string;
  html: string;
}

export interface ResendCall {
  url: string;
  authorization: string | undefined;
  body: ResendMail;
}

/**
 * Replaces the global `fetch` with a stub that captures every call and answers
 * with `replies` in order (the last reply repeats), so a test can assert exactly
 * what the handler asked Resend to send without touching the network.
 */
export function stubResend(replies: { status: number; body?: Record<string, unknown> }[]): ResendCall[] {
  const calls: ResendCall[] = [];
  let index = 0;

  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      authorization: new Headers(init?.headers).get("authorization") ?? undefined,
      body: JSON.parse(String(init?.body ?? "{}")) as ResendMail,
    });

    const reply = replies[Math.min(index, replies.length - 1)] ?? { status: 200 };
    index += 1;
    return new Response(JSON.stringify(reply.body ?? { id: "test-message" }), {
      status: reply.status,
      headers: { "Content-Type": "application/json" },
    });
  });

  return calls;
}

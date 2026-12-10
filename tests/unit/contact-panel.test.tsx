import { render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { profile } from "@/data/portfolio";
import ContactPanel from "@/sections/ContactPanel";

const { toastSpy } = vi.hoisted(() => ({ toastSpy: vi.fn() }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: toastSpy }) }));

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

async function fillAndSubmit(user: UserEvent, name: string, email: string): Promise<void> {
  await user.type(screen.getByLabelText("Your name"), name);
  await user.type(screen.getByLabelText("Email address"), email);
  await user.type(screen.getByLabelText("Subject"), "Hợp tác dự án Network");
  await user.type(screen.getByLabelText("Message"), "Xin chào, tôi muốn hợp tác.");
  await user.click(screen.getByRole("button", { name: /Gửi tin nhắn trực tiếp/ }));
}

describe("ContactPanel success notice", () => {
  it.each([
    ["Nguyễn Văn A", "nguyenvana@gmail.com"],
    ["Trần Thị B", "tranthib@example.com"],
    ["O'Brien, Patrick", "patrick.obrien+dev@example.co.uk"],
    ["Lê Thanh Phong", "phong@mail.88kbleirad-ltp.cv"],
  ])("greets %s and never names the recipient's inbox", async (name, email) => {
    const fetchMock = vi.fn(async () => jsonResponse({ success: true, sender: `${name} <contact@mail.88kbleirad-ltp.cv>` }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    render(<ContactPanel />);
    await fillAndSubmit(user, name, email);

    const expected = `Cảm ơn ${name}! Tin nhắn của bạn đã được gửi thành công.`;
    const banner = await screen.findByText(expected);

    expect(banner.textContent).not.toContain(profile.email);
    expect(toastSpy).toHaveBeenCalledWith({ title: expected });
    expect(toastSpy.mock.calls[0][0]).not.toHaveProperty("description");

    const [, init] = (fetchMock.mock.calls[0] as unknown as [string, RequestInit]) ?? [];
    expect(JSON.parse(String(init?.body))).toMatchObject({ name, email });
  });

  it("keeps the previous message when a field is edited", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ success: true })));
    const user = userEvent.setup();

    render(<ContactPanel />);
    await fillAndSubmit(user, "Nguyễn Văn A", "nguyenvana@gmail.com");

    expect(await screen.findByText(/Cảm ơn Nguyễn Văn A!/)).toBeInTheDocument();

    await user.type(screen.getByLabelText("Your name"), "!");

    expect(screen.queryByText(/Cảm ơn Nguyễn Văn A!/)).not.toBeInTheDocument();
  });

  it("shows nothing successful when the backend rejects the send", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ error: "Lỗi khi gửi qua Resend API." }, 502)));
    const user = userEvent.setup();

    render(<ContactPanel />);
    await fillAndSubmit(user, "Nguyễn Văn A", "nguyenvana@gmail.com");

    expect(await screen.findByText(/Chưa cấu hình khóa gửi mail thật/)).toBeInTheDocument();
    expect(screen.queryByText(/gửi thành công/)).not.toBeInTheDocument();
    expect(toastSpy).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }));
  });

  it("does not trust a 200 that carries no backend confirmation", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ message: "Tin nhắn đã được gửi thành công." })));
    const user = userEvent.setup();

    render(<ContactPanel />);
    await fillAndSubmit(user, "Nguyễn Văn A", "nguyenvana@gmail.com");

    expect(await screen.findByText(/Chưa cấu hình khóa gửi mail thật/)).toBeInTheDocument();
    expect(screen.queryByText(/Cảm ơn/)).not.toBeInTheDocument();
  });

  it("falls back to the mail client when the backend has no API key", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({ success: false, noApiKey: true }, 422)));
    const user = userEvent.setup();

    render(<ContactPanel />);
    await fillAndSubmit(user, "Nguyễn Văn A", "nguyenvana@gmail.com");

    expect(await screen.findByText(/Chưa cấu hình khóa gửi mail thật/)).toBeInTheDocument();
    expect(screen.queryByText(/gửi thành công/)).not.toBeInTheDocument();
  });
});
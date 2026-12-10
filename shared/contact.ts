// Shared contact-form logic.
// Imported by both the Netlify function (netlify/functions/contact.ts) and the
// Cloudflare Worker (worker/index.ts), so keep it runtime-agnostic: no Node
// built-ins (fs/path) and no Cloudflare-only APIs.

export interface ContactPayload {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export interface ContactConfig {
  /** Resend API key; when absent the request is answered with noApiKey: true (HTTP 422). */
  apiKey?: string;
  /** Overrides DEFAULT_FROM_EMAIL. Must be an address on a domain verified in Resend. */
  fromEmail?: string;
  /** Overrides DEFAULT_DESTINATION_EMAIL. */
  destinationEmail?: string;
}

export interface ContactResult {
  statusCode: number;
  payload: Record<string, unknown>;
}

export const DEFAULT_DESTINATION_EMAIL = "phonglt.23ns@vku.udn.vn";

/**
 * Sender shown in the recipient's inbox: the concern's own domain
 * (`mail.88kbleirad-ltp.cv`, verified in the Resend account — Resend rejects any
 * sender whose domain is not, see `FALLBACK_FROM_EMAIL`).
 */
export const DEFAULT_FROM_EMAIL = "Portfolio <contact@mail.88kbleirad-ltp.cv>";
/** Resend's shared sender; it only delivers to the account owner's own address. */
export const FALLBACK_FROM_EMAIL = "Portfolio Contact <onboarding@resend.dev>";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A Resend send attempt: its HTTP status and, on rejection, the API's message. */
interface ResendSend {
  ok: boolean;
  status: number;
  message?: string;
}

async function postResend(apiKey: string, body: Record<string, unknown>): Promise<ResendSend> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as { message?: string };
  return { ok: res.ok, status: res.status, message: data.message };
}

/** Resend's 403 message when the sender's domain is not verified in the account. */
const UNVERIFIED_SENDER_RE = /domain is not verified/i;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildHtmlEmail(name: string, email: string, subject: string, message: string, destEmail: string): string {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(subject);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");

  const now = new Date();
  const timeFormatted = now.toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return `
<!DOCTYPE html>
<html lang="vi" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>Tin nhắn mới từ Portfolio</title>
  <style>
    :root {
      color-scheme: light dark;
      supported-color-schemes: light dark;
    }
    .reply-btn {
      background-color: #1e66f5 !important;
      color: #ffffff !important;
    }
    .reply-text {
      color: #ffffff !important;
    }
    [data-ogsc] .reply-btn {
      background-color: #1e66f5 !important;
    }
    [data-ogsc] .reply-text {
      color: #ffffff !important;
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #11111b; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #cdd6f4;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #11111b; padding: 30px 10px;">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; background-color: #1e1e2e; border: 1px solid #313244; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
          
          <!-- Top Gradient Accent Bar -->
          <tr>
            <td style="height: 5px; background: linear-gradient(90deg, #89b4fa 0%, #b4befe 50%, #cba6f7 100%);"></td>
          </tr>

          <!-- Header Section -->
          <tr>
            <td style="padding: 32px 36px 24px 36px; background-color: #181825; border-bottom: 1px solid #313244;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td>
                    <div style="display: inline-block; padding: 4px 10px; background-color: rgba(137, 180, 250, 0.15); border: 1px solid rgba(137, 180, 250, 0.4); color: #89b4fa; font-size: 11px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 12px;">
                      ⚡ PORTFOLIO CONTACT NOTIFICATION
                    </div>
                    <h1 style="margin: 0; font-size: 22px; font-weight: 700; color: #cdd6f4; letter-spacing: -0.5px;">
                      Bạn có một tin nhắn liên hệ mới!
                    </h1>
                    <p style="margin: 6px 0 0 0; font-size: 13px; color: #a6adc8;">
                      Gửi trực tiếp từ website cá nhân của Lê Thanh Phong
                    </p>
                  </td>
                  <td align="right" valign="top" style="width: 50px;">
                    <div style="width: 44px; height: 44px; background-color: #313244; border: 1px solid #45475a; text-align: center; line-height: 44px; font-weight: bold; font-size: 16px; color: #89b4fa;">
                      LTP
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 28px 36px;">

              <!-- Sender Info Grid -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #181825; border: 1px solid #313244; margin-bottom: 24px;">
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #313244; width: 30%; color: #a6adc8; font-size: 13px; font-weight: 600;">
                    👤 Người gửi:
                  </td>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #313244; color: #cdd6f4; font-size: 14px; font-weight: bold;">
                    ${safeName}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #313244; color: #a6adc8; font-size: 13px; font-weight: 600;">
                    📧 Email liên hệ:
                  </td>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #313244; color: #89b4fa; font-size: 14px;">
                    <a href="mailto:${safeEmail}" style="color: #89b4fa; text-decoration: none; font-weight: 600;">
                      ${safeEmail}
                    </a>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #313244; color: #a6adc8; font-size: 13px; font-weight: 600;">
                    📌 Chủ đề:
                  </td>
                  <td style="padding: 16px 20px; border-bottom: 1px solid #313244; color: #f9e2af; font-size: 14px; font-weight: bold;">
                    ${safeSubject}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 16px 20px; color: #a6adc8; font-size: 13px; font-weight: 600;">
                    ⏰ Thời gian gửi:
                  </td>
                  <td style="padding: 16px 20px; color: #bac2de; font-size: 13px;">
                    ${timeFormatted} (Giờ Việt Nam)
                  </td>
                </tr>
              </table>

              <!-- Message Section -->
              <div style="margin-bottom: 10px; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.8px; color: #a6adc8;">
                📝 Nội dung lời nhắn:
              </div>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #11111b; border: 1px solid #313244; border-left: 4px solid #89b4fa; margin-bottom: 28px;">
                <tr>
                  <td style="padding: 20px 22px; font-size: 15px; line-height: 1.7; color: #cdd6f4;">
                    ${safeMessage}
                  </td>
                </tr>
              </table>

              <!-- Action Button CTA -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-top: 10px;">
                <tr>
                  <td align="center">
                    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 500px;">
                      <tr>
                        <td align="center" bgcolor="#1e66f5" style="border-radius: 6px; background-color: #1e66f5; text-align: center;">
                          <a href="mailto:${safeEmail}?subject=Re:%20${encodeURIComponent(subject)}"
                             class="reply-btn"
                             target="_blank"
                             style="display: block; width: 100%; box-sizing: border-box; background-color: #1e66f5; border: 1px solid #1e66f5; border-radius: 6px; padding: 15px 24px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; font-weight: 700; color: #ffffff !important; text-decoration: none; text-align: center; mso-line-height-rule: exactly;">
                            <span class="reply-text" style="color: #ffffff !important; font-size: 15px; font-weight: 700; text-decoration: none; letter-spacing: 0.5px; display: inline-block;">
                              ↩️ Bấm vào đây để trả lời ${safeName} ngay
                            </span>
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding-top: 12px;">
                    <p style="margin: 0; font-size: 12px; color: #a6adc8;">
                      Hoặc gửi email phản hồi trực tiếp đến: <a href="mailto:${safeEmail}" style="color: #89b4fa; text-decoration: underline; font-weight: 600;">${safeEmail}</a>
                    </p>
                  </td>
                </tr>
              </table>

            </td>
          </tr>

          <!-- Footer Section -->
          <tr>
            <td style="padding: 24px 36px; background-color: #181825; border-top: 1px solid #313244; text-align: center;">
              <p style="margin: 0 0 6px 0; font-size: 12px; color: #a6adc8;">
                Email này được gửi tự động đến hộp thư <strong>${escapeHtml(destEmail)}</strong>
              </p>
              <p style="margin: 0; font-size: 11px; color: #6c7086;">
                Lê Thanh Phong • Network & Information Security • VKU (Trường ĐH CNTT & TT Việt - Hàn)
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export async function handleContactRequest(
  rawBody: string | null | undefined,
  config: ContactConfig,
): Promise<ContactResult> {
  let payload: ContactPayload = {};
  try {
    payload = rawBody ? JSON.parse(rawBody) : {};
  } catch {
    return { statusCode: 400, payload: { error: "Invalid JSON payload" } };
  }

  const { name, email, subject, message } = payload;

  if (!name || !email || !subject || !message) {
    return {
      statusCode: 400,
      payload: { error: "Vui lòng điền đầy đủ tất cả các trường thông tin." },
    };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { statusCode: 400, payload: { error: "Địa chỉ email không hợp lệ." } };
  }

  const apiKey = (config.apiKey ?? "").trim();
  const fromEmail = config.fromEmail?.trim() || DEFAULT_FROM_EMAIL;
  const destinationEmail = config.destinationEmail?.trim() || DEFAULT_DESTINATION_EMAIL;

  if (!apiKey) {
    return {
      statusCode: 422,
      payload: {
        success: false,
        noApiKey: true,
        error:
          "Chưa cấu hình RESEND_API_KEY (.env cục bộ / Netlify Dashboard / biến môi trường Cloudflare Worker). Email chưa thể gửi trực tiếp vào hộp thư.",
      },
    };
  }

  const htmlContent = buildHtmlEmail(name, email, subject, message, destinationEmail);
  const emailSubject = `[Portfolio Contact] ${subject} — từ ${name}`;

  const content = { to: [destinationEmail], reply_to: email, subject: emailSubject, html: htmlContent };

  try {
    let sender = fromEmail;
    let send = await postResend(apiKey, { from: sender, ...content });

    // Until `mail.88kbleirad-ltp.cv` is verified in Resend the custom sender is
    // refused with a 403; `onboarding@resend.dev` keeps the form delivering
    // meanwhile (it only reaches the Resend account's own address).
    if (!send.ok && send.status === 403 && UNVERIFIED_SENDER_RE.test(send.message ?? "") && sender !== FALLBACK_FROM_EMAIL) {
      console.warn(`Resend refused the sender "${sender}" (domain not verified); retrying as ${FALLBACK_FROM_EMAIL}.`);
      sender = FALLBACK_FROM_EMAIL;
      send = await postResend(apiKey, { from: sender, ...content });
    }

    if (!send.ok) {
      console.error("Resend API error:", send.message);
      return {
        statusCode: 502,
        payload: { error: send.message || "Lỗi khi gửi qua Resend API." },
      };
    }

    return {
      statusCode: 200,
      payload: {
        success: true,
        sender,
        message: `Email đã được gửi thành công đến ${destinationEmail} với người gửi ${sender}`,
      },
    };
  } catch (err: unknown) {
    console.error("Fetch to Resend failed:", err);
    return { statusCode: 500, payload: { error: "Lỗi kết nối khi gửi email qua Resend." } };
  }
}

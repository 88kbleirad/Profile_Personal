import { useState } from "react";
import { Mail, MapPin, Send, Loader2, CheckCircle2, AlertTriangle, ExternalLink } from "lucide-react";

import PanelHeader from "@/components/PanelHeader";
import SocialLinks from "@/components/SocialLinks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { profile } from "@/data/portfolio";
import { useToast } from "@/hooks/use-toast";

const emptyForm = { name: "", email: "", subject: "", message: "" };

const ContactPanel = () => {
  const [formData, setFormData] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  /** Set only after the backend confirms the send; names the sender, never the recipient. */
  const [successText, setSuccessText] = useState("");
  const [needsKey, setNeedsKey] = useState(false);
  const { toast } = useToast();

  const handleOpenEmailClient = () => {
    const mailtoLink = `mailto:${profile.email}?subject=${encodeURIComponent(
      formData.subject || "Liên hệ từ Portfolio",
    )}&body=${encodeURIComponent(
      `Họ tên: ${formData.name}\nEmail: ${formData.email}\n\nNội dung:\n${formData.message}`,
    )}`;
    window.open(mailtoLink, "_blank");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSubmitting(true);
    setNeedsKey(false);

    // Timeout abort controller for instant responsiveness (max 6 seconds)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    // Captured before the form is cleared: the success notice names this sender.
    const senderName = formData.name.trim() || "bạn";

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success !== true) {
        if (data.noApiKey) {
          setNeedsKey(true);
          toast({
            title: "Chưa cấu hình API Key gửi mail",
            description: "Backend chưa có RESEND_API_KEY trong file .env để gửi trực tiếp vào Gmail.",
            variant: "destructive",
          });
          return;
        }
        throw new Error(data.error || "Có lỗi xảy ra khi gửi tin nhắn.");
      }

      const message = `Cảm ơn ${senderName}! Tin nhắn của bạn đã được gửi thành công.`;
      setIsSent(true);
      setSuccessText(message);
      setFormData(emptyForm);

      toast({ title: message });
    } catch (err: unknown) {
      clearTimeout(timeoutId);
      const isTimeout = err instanceof Error && err.name === "AbortError";
      const errorMessage = isTimeout
        ? "Yêu cầu gửi mail mất quá nhiều thời gian."
        : err instanceof Error
        ? err.message
        : "Không thể kết nối đến máy chủ gửi email.";

      toast({
        title: "Không thể gửi email tự động",
        description: `${errorMessage} Bạn có thể bấm gửi qua ứng dụng mail bên dưới.`,
        variant: "destructive",
      });
      setNeedsKey(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
    if (isSent) {
      setIsSent(false);
      setSuccessText("");
    }
    if (needsKey) setNeedsKey(false);
  };

  return (
    <div>
      <PanelHeader
        title="Contact"
        description="Ready to collaborate on your next network project? I'd love to hear from you."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <form onSubmit={handleSubmit} className="space-y-4 border border-ctp-surface1 bg-ctp-surface0 p-5">
          {/* Success Banner */}
          {isSent && (
            <div className="flex items-center gap-2 border border-ctp-green/40 bg-ctp-green/10 p-3 text-xs text-ctp-green">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successText}</span>
            </div>
          )}

          {/* Warning Banner if API Key is missing */}
          {needsKey && (
            <div className="space-y-2 border border-ctp-yellow/40 bg-ctp-yellow/10 p-3 text-xs text-ctp-yellow">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-ctp-yellow" />
                <div>
                  <strong className="block">Chưa cấu hình khóa gửi mail thật (RESEND_API_KEY)</strong>
                  <span>
                    Để email tự động bắn thẳng vào hộp thư Gmail, bạn chỉ cần lấy khóa miễn phí tại{" "}
                    <a
                      href="https://resend.com"
                      target="_blank"
                      rel="noreferrer"
                      className="underline hover:text-ctp-text"
                    >
                      resend.com
                    </a>{" "}
                    rồi dán vào file <code>.env</code>.
                  </span>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleOpenEmailClient}
                className="w-full border-ctp-yellow/60 text-ctp-yellow hover:bg-ctp-yellow hover:text-ctp-base"
              >
                <ExternalLink className="mr-2 h-3.5 w-3.5" />
                Mở ứng dụng gửi ngay đến {profile.email}
              </Button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="mb-2 block text-sm font-medium text-ctp-text">
                Your name
              </label>
              <Input
                id="contact-name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={isSubmitting}
                autoComplete="name"
                placeholder="Nguyễn Văn A"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="mb-2 block text-sm font-medium text-ctp-text">
                Email address
              </label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isSubmitting}
                autoComplete="email"
                placeholder="email@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-subject" className="mb-2 block text-sm font-medium text-ctp-text">
              Subject
            </label>
            <Input
              id="contact-subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
              disabled={isSubmitting}
              placeholder="Hợp tác dự án Network / Security"
            />
          </div>

          <div>
            <label htmlFor="contact-message" className="mb-2 block text-sm font-medium text-ctp-text">
              Message
            </label>
            <Textarea
              id="contact-message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              disabled={isSubmitting}
              rows={6}
              className="resize-none"
              placeholder="Nội dung lời nhắn của bạn..."
            />
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Đang gửi tin nhắn...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" aria-hidden="true" />
                Gửi tin nhắn trực tiếp
              </>
            )}
          </Button>

          <p className="text-xs text-ctp-subtext0">
            Thông tin sẽ được định dạng chuyên nghiệp và gửi trực tiếp đến hộp thư{" "}
            <strong className="text-ctp-lavender">{profile.email}</strong>.
          </p>
        </form>

        <div className="space-y-6">
          <div className="border border-ctp-surface1 bg-ctp-surface0 p-5">
            <h3 className="text-base font-semibold text-ctp-text">Direct contact</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-ctp-blue" aria-hidden="true" />
                <a
                  href={`mailto:${profile.email}`}
                  className="break-all text-ctp-blue transition-colors hover:text-ctp-lavender"
                >
                  {profile.email}
                </a>
              </li>
              <li className="flex items-start gap-3 text-ctp-subtext1">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ctp-blue" aria-hidden="true" />
                {profile.location}
              </li>
            </ul>
          </div>

          <div className="border border-ctp-surface1 bg-ctp-surface0 p-5">
            <h3 className="text-base font-semibold text-ctp-text">Social profiles</h3>
            <SocialLinks className="mt-4" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPanel;

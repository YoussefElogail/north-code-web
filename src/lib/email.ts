import { Resend } from "resend";
import { siteConfig } from "@/config/site";
import type { InquirySource } from "@/types/portfolio";

interface InquiryEmailPayload {
  referenceCode: string;
  source: InquirySource;
  name: string;
  phone: string;
  email?: string | null;
  companyName?: string | null;
  projectType: string;
  budgetRange?: string | null;
  message: string;
  relatedProjectSlug?: string | null;
}

/**
 * Sends a formatted Dark-Tech HTML notification email via Resend.
 * Strictly separates recipient routing:
 * - CLIENT inquiries -> North Code Business Email
 * - RECRUITER inquiries -> Youssef Personal Email
 */
export async function sendInquiryNotificationEmail(
  payload: InquiryEmailPayload
): Promise<{ sent: boolean; skipped?: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, skipped: true };
  }

  const resend = new Resend(apiKey);
  const recipient =
    payload.source === "RECRUITER"
      ? siteConfig.personal.email
      : siteConfig.agency.email;

  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "North Code <onboarding@resend.dev>";

  const subject = `[${payload.referenceCode}] ${
    payload.source === "RECRUITER" ? "Recruiter / Tech Inquiry" : "New Client Lead"
  } — ${payload.name}`;

  const html = `
    <div style="background:#0D0E15;color:#FFFFFF;font-family:Inter,Arial,sans-serif;padding:32px;">
      <div style="max-width:600px;margin:0 auto;background:#141624;border:1px solid #242842;border-radius:16px;padding:28px;">
        <div style="color:#A78BFA;font-size:12px;letter-spacing:2px;margin-bottom:8px;">
          ✦ NORTH CODE • ${payload.source}
        </div>
        <h2 style="margin:0 0 16px 0;color:#FFFFFF;font-size:22px;">
          Reference: ${payload.referenceCode}
        </h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#E5E7EB;">
          <tr><td style="padding:8px 0;color:#9CA3AF;">Name</td><td style="padding:8px 0;">${escapeHtml(payload.name)}</td></tr>
          <tr><td style="padding:8px 0;color:#9CA3AF;">Phone / WhatsApp</td><td style="padding:8px 0;">${escapeHtml(payload.phone)}</td></tr>
          <tr><td style="padding:8px 0;color:#9CA3AF;">Email</td><td style="padding:8px 0;">${escapeHtml(payload.email || "—")}</td></tr>
          <tr><td style="padding:8px 0;color:#9CA3AF;">Company</td><td style="padding:8px 0;">${escapeHtml(payload.companyName || "—")}</td></tr>
          <tr><td style="padding:8px 0;color:#9CA3AF;">Project Type</td><td style="padding:8px 0;">${escapeHtml(payload.projectType)}</td></tr>
          <tr><td style="padding:8px 0;color:#9CA3AF;">Budget</td><td style="padding:8px 0;">${escapeHtml(payload.budgetRange || "—")}</td></tr>
          <tr><td style="padding:8px 0;color:#9CA3AF;">Related Project</td><td style="padding:8px 0;">${escapeHtml(payload.relatedProjectSlug || "—")}</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#0D0E15;border:1px solid #242842;border-radius:12px;">
          <div style="color:#A78BFA;font-size:12px;margin-bottom:6px;">MESSAGE</div>
          <p style="margin:0;color:#E5E7EB;white-space:pre-line;line-height:1.6;">${escapeHtml(payload.message)}</p>
        </div>
      </div>
    </div>
  `;

  try {
    await resend.emails.send({
      from: fromEmail,
      to: [recipient],
      replyTo: payload.email || undefined,
      subject,
      html,
    });
    return { sent: true };
  } catch (error) {
    console.warn("Resend email delivery failed (non-fatal):", error);
    return { sent: false };
  }
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

import nodemailer from "nodemailer";
import { Resend } from "resend";
import { siteConfig } from "@/config/site";
import { buildWhatsAppUrl } from "@/lib/utils";
import type { InquirySource, InquiryStatus, Locale } from "@/types/portfolio";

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
  locale?: Locale;
  whatsappUrl?: string;
}

interface ClientStatusEmailPayload {
  referenceCode: string;
  source: InquirySource;
  status: InquiryStatus;
  name: string;
  email: string;
  projectType: string;
  clientMessage?: string | null;
  locale?: Locale;
}

const PROJECT_TYPE_LABELS: Record<string, { ar: string; en: string }> = {
  ecommerce: { ar: "متجر إلكتروني", en: "E-Commerce Store" },
  "saas-erp": { ar: "منصة SaaS أو نظام ERP", en: "SaaS / ERP System" },
  corporate: { ar: "موقع شركة / صفحة هبوط", en: "Company Website" },
  hiring: { ar: "توظيف / تعاون تقني", en: "Hiring / Tech Collaboration" },
};

const STATUS_META: Record<
  InquiryStatus,
  {
    ar: string;
    en: string;
    descAr: string;
    descEn: string;
    badgeBg: string;
    badgeBorder: string;
    badgeColor: string;
  }
> = {
  NEW: {
    ar: "تم استلام الطلب",
    en: "Request Received",
    descAr: "تم تسجيل طلبك في نظامنا وجاري مراجعة التفاصيل الآن.",
    descEn: "Your request is logged in our system and currently under initial review.",
    badgeBg: "#1E1B4B",
    badgeBorder: "#6366F1",
    badgeColor: "#C7D2FE",
  },
  CONTACTED: {
    ar: "تم التواصل والمراجعة",
    en: "Contacted & Reviewing",
    descAr: "تمت مراجعة تفاصيل مشروعك والتواصل معك لبدء التنسيق وتحديد الخطوة التالية.",
    descEn: "We have reviewed your brief and reached out to coordinate the next step.",
    badgeBg: "#172554",
    badgeBorder: "#3B82F6",
    badgeColor: "#BFDBFE",
  },
  IN_PROGRESS: {
    ar: "قيد التنفيذ والتجهيز",
    en: "In Progress",
    descAr: "طلبك حالياً قيد التنفيذ والعمل مع فريق North Code.",
    descEn: "Your project request is actively in progress with the North Code team.",
    badgeBg: "#451A03",
    badgeBorder: "#F59E0B",
    badgeColor: "#FDE68A",
  },
  CLOSED: {
    ar: "تم الإغلاق / الاكتمال",
    en: "Completed / Closed",
    descAr: "تم إتمام هذا الطلب وإغلاق التذكرة. يسعدنا تواصلك معنا في أي وقت لأي طلب جديد.",
    descEn: "This request has been completed and closed. Feel free to reach out anytime for future projects.",
    badgeBg: "#064E3B",
    badgeBorder: "#10B981",
    badgeColor: "#A7F3D0",
  },
};

export function getProjectTypeLabel(type: string, locale: Locale): string {
  const match = PROJECT_TYPE_LABELS[type];
  if (!match) return type;
  return locale === "ar" ? match.ar : match.en;
}

export function isEmailServiceConfigured(): boolean {
  const hasSmtp = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
  const hasResend = Boolean(process.env.RESEND_API_KEY);
  return hasSmtp || hasResend;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Dual-transport HTML dispatcher:
 * 1) Prefers Gmail SMTP via Nodemailer when SMTP_USER & SMTP_PASS are set
 *    (supports sending directly to business inbox, personal inbox, AND any client email free).
 * 2) Falls back cleanly to Resend when RESEND_API_KEY is configured.
 */
async function sendHtmlEmail(params: {
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpUser && smtpPass) {
    const port = Number(process.env.SMTP_PORT || 465);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const from = process.env.SMTP_FROM || `North Code <${smtpUser}>`;

    try {
      await transporter.sendMail({
        from,
        to: params.to,
        replyTo: params.replyTo,
        subject: params.subject,
        html: params.html,
      });
      return { sent: true };
    } catch (error) {
      const msg = error instanceof Error ? error.message : "SMTP send failed";
      console.warn("SMTP email delivery failed:", msg);
      return { sent: false, error: msg };
    }
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const resend = new Resend(resendKey);
    const fromEmail =
      process.env.RESEND_FROM_EMAIL || "North Code <onboarding@resend.dev>";

    try {
      const res = await resend.emails.send({
        from: fromEmail,
        to: [params.to],
        replyTo: params.replyTo,
        subject: params.subject,
        html: params.html,
      });
      if (res.error) {
        console.warn("Resend delivery warning:", res.error.message);
        return { sent: false, error: res.error.message };
      }
      return { sent: true };
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Resend send failed";
      console.warn("Resend email delivery failed:", msg);
      return { sent: false, error: msg };
    }
  }

  return { sent: false, skipped: true };
}

/**
 * 1) Admin / Founder Notification Email (sent immediately when Contact Us is submitted).
 * Routes CLIENT leads -> Business Email, RECRUITER inquiries -> Personal Email.
 */
export async function sendInquiryNotificationEmail(
  payload: InquiryEmailPayload
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const recipient =
    payload.source === "RECRUITER"
      ? siteConfig.personal.email
      : siteConfig.agency.email;

  const isRecruiter = payload.source === "RECRUITER";
  const typeAr = getProjectTypeLabel(payload.projectType, "ar");
  const typeEn = getProjectTypeLabel(payload.projectType, "en");
  const siteBase = siteConfig.brand.url.replace(/\/$/, "");
  const adminInboxUrl = `${siteBase}/admin/inquiries`;

  const clientWaHref = buildWhatsAppUrl(
    payload.phone,
    `مرحباً ${payload.name} ✦ معك ${isRecruiter ? "يوسف العجيل" : "فريق North Code"} بخصوص طلبك رقم ${payload.referenceCode}.`
  );

  const timestamp = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Cairo",
  }).format(new Date());

  const subject = `[${payload.referenceCode}] ${
    isRecruiter ? "رسالة توظيف / شركة" : "طلب عميل جديد"
  } — ${payload.name} (${typeAr})`;

  const html = `
    <div style="background:#0D0E15;color:#FFFFFF;font-family:'Segoe UI',Inter,Tahoma,Arial,sans-serif;padding:32px 16px;">
      <div style="max-width:620px;margin:0 auto;background:#141624;border:1px solid #242842;border-radius:20px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,0.45);">
        <!-- Header Bar -->
        <div style="background:linear-gradient(135deg,#6366F1 0%,#8B5CF6 100%);padding:22px 28px;">
          <table style="width:100%;border-collapse:collapse;">
            <tr>
              <td style="color:#FFFFFF;font-size:13px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;">
                ✦ NORTH CODE • ${isRecruiter ? "RECRUITER" : "NEW CLIENT LEAD"}
              </td>
              <td align="right" style="color:#EDE9FE;font-size:12px;">
                ${escapeHtml(timestamp)} (Cairo)
              </td>
            </tr>
          </table>
          <h1 style="margin:10px 0 0 0;color:#FFFFFF;font-size:22px;font-weight:700;">
            ${isRecruiter ? "رسالة جديدة من شركة / توظيف" : "طلب مشروع جديد عبر الموقع"}
          </h1>
        </div>

        <div style="padding:26px 28px;">
          <!-- Reference ID Highlight Box -->
          <div style="background:#0D0E15;border:1px solid #6366F1;border-radius:14px;padding:16px 20px;margin-bottom:22px;text-align:center;">
            <div style="color:#A78BFA;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin-bottom:4px;">
              REFERENCE ID • كود الرسالة
            </div>
            <div style="color:#FFFFFF;font-size:26px;font-weight:800;font-family:Consolas,Monaco,monospace;letter-spacing:3px;">
              ${escapeHtml(payload.referenceCode)}
            </div>
          </div>

          <!-- Client Data Table -->
          <table style="width:100%;border-collapse:collapse;font-size:14px;color:#E5E7EB;">
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #242842;color:#9CA3AF;width:36%;">الاسم / Name</td>
              <td style="padding:10px 0;border-bottom:1px solid #242842;font-weight:600;color:#FFFFFF;">${escapeHtml(payload.name)}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #242842;color:#9CA3AF;">الهاتف / WhatsApp</td>
              <td style="padding:10px 0;border-bottom:1px solid #242842;font-weight:600;direction:ltr;text-align:left;">
                <a href="tel:${escapeHtml(payload.phone)}" style="color:#A78BFA;text-decoration:none;">${escapeHtml(payload.phone)}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #242842;color:#9CA3AF;">البريد / Email</td>
              <td style="padding:10px 0;border-bottom:1px solid #242842;direction:ltr;text-align:left;">
                ${
                  payload.email
                    ? `<a href="mailto:${escapeHtml(payload.email)}" style="color:#FFFFFF;text-decoration:underline;">${escapeHtml(payload.email)}</a>`
                    : `<span style="color:#6B7280;">لم يكتب إيميل</span>`
                }
              </td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #242842;color:#9CA3AF;">الشركة / Brand</td>
              <td style="padding:10px 0;border-bottom:1px solid #242842;">${escapeHtml(payload.companyName || "—")}</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #242842;color:#9CA3AF;">نوع الطلب / Type</td>
              <td style="padding:10px 0;border-bottom:1px solid #242842;color:#FFFFFF;">${escapeHtml(typeAr)} (${escapeHtml(typeEn)})</td>
            </tr>
            <tr>
              <td style="padding:10px 0;border-bottom:1px solid #242842;color:#9CA3AF;">الميزانية / Budget</td>
              <td style="padding:10px 0;border-bottom:1px solid #242842;color:#34D399;font-weight:600;">${escapeHtml(payload.budgetRange || "—")}</td>
            </tr>
            ${
              payload.relatedProjectSlug
                ? `<tr>
                    <td style="padding:10px 0;border-bottom:1px solid #242842;color:#9CA3AF;">مشروع مرتبط</td>
                    <td style="padding:10px 0;border-bottom:1px solid #242842;">${escapeHtml(payload.relatedProjectSlug)}</td>
                  </tr>`
                : ""
            }
          </table>

          <!-- Client Message -->
          <div style="margin-top:20px;padding:18px;background:#0D0E15;border:1px solid #242842;border-radius:14px;">
            <div style="color:#A78BFA;font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;margin-bottom:8px;">
              تفاصيل الرسالة • CLIENT MESSAGE
            </div>
            <p style="margin:0;color:#F3F4F6;white-space:pre-line;line-height:1.7;font-size:14px;">
              ${escapeHtml(payload.message)}
            </p>
          </div>

          <!-- Action Buttons -->
          <table style="width:100%;border-collapse:collapse;margin-top:24px;">
            <tr>
              <td style="padding:4px;" align="center">
                <a href="${escapeHtml(clientWaHref)}" style="display:inline-block;background:#10B981;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:10px;font-size:13px;font-weight:700;">
                  تواصل مع العميل على واتساب
                </a>
              </td>
              <td style="padding:4px;" align="center">
                <a href="${escapeHtml(adminInboxUrl)}" style="display:inline-block;background:#6366F1;color:#FFFFFF;text-decoration:none;padding:12px 22px;border-radius:10px;font-size:13px;font-weight:700;">
                  فتح صندوق الطلبات (Admin)
                </a>
              </td>
            </tr>
          </table>
        </div>
      </div>
    </div>
  `;

  return sendHtmlEmail({
    to: recipient,
    replyTo: payload.email || undefined,
    subject,
    html,
  });
}

/**
 * 2) Client Confirmation Email (sent automatically when the client fills in their email).
 * Shows their Reference ID + direct button to continue the chat on WhatsApp.
 */
export async function sendClientConfirmationEmail(
  payload: InquiryEmailPayload & { whatsappUrl: string }
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!payload.email) {
    return { sent: false, skipped: true };
  }

  const locale: Locale = payload.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const typeLabel = getProjectTypeLabel(payload.projectType, locale);

  const subject = isAr
    ? `[${payload.referenceCode}] تم استلام طلبك بنجاح — North Code ✦`
    : `[${payload.referenceCode}] We Received Your Request — North Code ✦`;

  const html = `
    <div dir="${isAr ? "rtl" : "ltr"}" style="background:#0D0E15;color:#FFFFFF;font-family:'Segoe UI',Inter,Tahoma,Arial,sans-serif;padding:32px 16px;">
      <div style="max-width:600px;margin:0 auto;background:#141624;border:1px solid #242842;border-radius:20px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#6366F1 0%,#8B5CF6 100%);padding:26px 28px;text-align:center;">
          <div style="color:#EDE9FE;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">
            ✦ NORTH CODE
          </div>
          <h1 style="margin:10px 0 0 0;color:#FFFFFF;font-size:22px;font-weight:700;">
            ${isAr ? `أهلاً ${escapeHtml(payload.name)}، تم تسجيل طلبك بنجاح!` : `Hello ${escapeHtml(payload.name)}, your request is confirmed!`}
          </h1>
        </div>

        <div style="padding:28px;">
          <p style="margin:0 0 20px 0;color:#D1D5DB;font-size:15px;line-height:1.7;">
            ${
              isAr
                ? "شكراً لتواصلك مع North Code. وصلنا طلبك بنجاح وفريقنا يراجعه الآن للرد عليك في أسرع وقت."
                : "Thank you for reaching out to North Code. We have received your inquiry and our team is reviewing it to respond promptly."
            }
          </p>

          <!-- Reference Card -->
          <div style="background:#0D0E15;border:1px solid #8B5CF6;border-radius:14px;padding:18px 20px;text-align:center;margin-bottom:22px;">
            <div style="color:#A78BFA;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;">
              ${isAr ? "كود المتابعة الخاص بطلبك (Reference ID)" : "YOUR REFERENCE ID"}
            </div>
            <div style="margin-top:6px;color:#FFFFFF;font-size:28px;font-weight:800;font-family:Consolas,Monaco,monospace;letter-spacing:3px;">
              ${escapeHtml(payload.referenceCode)}
            </div>
            <div style="margin-top:8px;color:#9CA3AF;font-size:13px;">
              ${isAr ? "نوع الطلب:" : "Project Type:"} <strong style="color:#FFFFFF;">${escapeHtml(typeLabel)}</strong>
            </div>
          </div>

          <p style="margin:0 0 20px 0;color:#9CA3AF;font-size:14px;line-height:1.6;text-align:center;">
            ${
              isAr
                ? "لو حابب تسرّع البدء أو تبعتلنا تفاصيل إضافية، تقدر تكمل المحادثة مباشرة على واتساب بنفس الكود:"
                : "Want to fast-track your project or share extra details? Continue the conversation directly on WhatsApp with your reference ID:"
            }
          </p>

          <div style="text-align:center;margin-bottom:24px;">
            <a href="${escapeHtml(payload.whatsappUrl)}" style="display:inline-block;background:#10B981;color:#FFFFFF;text-decoration:none;padding:14px 28px;border-radius:12px;font-size:14px;font-weight:700;">
              ${isAr ? `أكمل الطلب على واتساب (${escapeHtml(payload.referenceCode)})` : `Continue on WhatsApp (${escapeHtml(payload.referenceCode)})`}
            </a>
          </div>

          <div style="border-top:1px solid #242842;padding-top:16px;color:#6B7280;font-size:12px;text-align:center;">
            North Code — Egypt & GCC • ${escapeHtml(siteConfig.agency.email)}
          </div>
        </div>
      </div>
    </div>
  `;

  return sendHtmlEmail({
    to: payload.email,
    replyTo:
      payload.source === "RECRUITER"
        ? siteConfig.personal.email
        : siteConfig.agency.email,
    subject,
    html,
  });
}

/**
 * 3) Client Status-Update Email (sent from Admin CRM when updating / notifying a client).
 */
export async function sendClientStatusUpdateEmail(
  payload: ClientStatusEmailPayload
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const locale: Locale = payload.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const meta = STATUS_META[payload.status];
  const statusLabel = isAr ? meta.ar : meta.en;
  const statusDesc = isAr ? meta.descAr : meta.descEn;
  const typeLabel = getProjectTypeLabel(payload.projectType, locale);

  const targetPhone =
    payload.source === "RECRUITER"
      ? siteConfig.personal.whatsappDigits
      : siteConfig.agency.whatsappDigits;

  const waHref = buildWhatsAppUrl(
    targetPhone,
    isAr
      ? `مرحباً ${payload.source === "RECRUITER" ? "يوسف" : "فريق North Code"} ✦ متابعة بخصوص طلبي رقم ${payload.referenceCode}`
      : `Hello ${payload.source === "RECRUITER" ? "Youssef" : "North Code Team"} ✦ following up on request ${payload.referenceCode}`
  );

  const subject = isAr
    ? `[${payload.referenceCode}] تحديث حالة طلبك: ${statusLabel} — North Code`
    : `[${payload.referenceCode}] Request Status Update: ${statusLabel} — North Code`;

  const html = `
    <div dir="${isAr ? "rtl" : "ltr"}" style="background:#0D0E15;color:#FFFFFF;font-family:'Segoe UI',Inter,Tahoma,Arial,sans-serif;padding:32px 16px;">
      <div style="max-width:600px;margin:0 auto;background:#141624;border:1px solid #242842;border-radius:20px;overflow:hidden;">
        <div style="background:linear-gradient(135deg,#6366F1 0%,#8B5CF6 100%);padding:24px 28px;text-align:center;">
          <div style="color:#EDE9FE;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">
            ✦ NORTH CODE • STATUS UPDATE
          </div>
          <h1 style="margin:10px 0 0 0;color:#FFFFFF;font-size:21px;font-weight:700;">
            ${isAr ? `تحديث بخصوص طلبك رقم ${escapeHtml(payload.referenceCode)}` : `Update on your request ${escapeHtml(payload.referenceCode)}`}
          </h1>
        </div>

        <div style="padding:28px;">
          <p style="margin:0 0 18px 0;color:#E5E7EB;font-size:15px;">
            ${isAr ? `مرحباً ${escapeHtml(payload.name)}،` : `Hello ${escapeHtml(payload.name)},`}
          </p>

          <!-- Status Card -->
          <div style="background:#0D0E15;border:1px solid #242842;border-radius:14px;padding:18px 20px;margin-bottom:20px;">
            <div style="color:#9CA3AF;font-size:12px;margin-bottom:8px;">
              ${isAr ? "الحالة الحالية للطلب" : "Current Request Status"} • <span style="font-family:Consolas,monospace;color:#A78BFA;">${escapeHtml(payload.referenceCode)}</span>
            </div>
            <span style="display:inline-block;background:${meta.badgeBg};border:1px solid ${meta.badgeBorder};color:${meta.badgeColor};padding:6px 14px;border-radius:999px;font-size:13px;font-weight:700;">
              ${escapeHtml(statusLabel)}
            </span>
            <p style="margin:12px 0 0 0;color:#D1D5DB;font-size:14px;line-height:1.6;">
              ${escapeHtml(statusDesc)}
            </p>
            <div style="margin-top:10px;color:#9CA3AF;font-size:12px;">
              ${isAr ? "الخدمة:" : "Type:"} ${escapeHtml(typeLabel)}
            </div>
          </div>

          ${
            payload.clientMessage && payload.clientMessage.trim()
              ? `<div style="background:#0D0E15;border:1px solid #6366F1;border-radius:14px;padding:16px 18px;margin-bottom:22px;">
                  <div style="color:#A78BFA;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:6px;">
                    ${isAr ? "رسالة من فريق North Code" : "MESSAGE FROM NORTH CODE"}
                  </div>
                  <p style="margin:0;color:#FFFFFF;white-space:pre-line;font-size:14px;line-height:1.7;">
                    ${escapeHtml(payload.clientMessage.trim())}
                  </p>
                </div>`
              : ""
          }

          <div style="text-align:center;margin-bottom:22px;">
            <a href="${escapeHtml(waHref)}" style="display:inline-block;background:#10B981;color:#FFFFFF;text-decoration:none;padding:13px 26px;border-radius:12px;font-size:14px;font-weight:700;">
              ${isAr ? "تواصل معنا على واتساب للمتابعة" : "Chat With Us on WhatsApp"}
            </a>
          </div>

          <div style="border-top:1px solid #242842;padding-top:16px;color:#6B7280;font-size:12px;text-align:center;">
            North Code — Egypt & GCC • ${escapeHtml(siteConfig.agency.email)}
          </div>
        </div>
      </div>
    </div>
  `;

  return sendHtmlEmail({
    to: payload.email,
    replyTo:
      payload.source === "RECRUITER"
        ? siteConfig.personal.email
        : siteConfig.agency.email,
    subject,
    html,
  });
}

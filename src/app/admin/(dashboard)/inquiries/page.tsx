import {
  InquiriesManager,
  type AdminInquiryRow,
} from "@/components/admin/InquiriesManager";
import { ADMIN_DICT } from "@/lib/admin-i18n";
import { getAdminLocale } from "@/lib/admin-locale";
import { requireStaff } from "@/lib/auth";
import { isEmailServiceConfigured } from "@/lib/email";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
  const [user, locale] = await Promise.all([
    requireStaff(),
    getAdminLocale(),
  ]);
  const t = ADMIN_DICT[locale].inquiries;
  const emailConfigured = isEmailServiceConfigured();

  const rows = prisma
    ? await prisma.inquiry.findMany({
        orderBy: { createdAt: "desc" },
      })
    : [];

  const serialized: AdminInquiryRow[] = rows.map((row) => ({
    id: row.id,
    referenceCode: row.referenceCode,
    source: row.source,
    status: row.status,
    name: row.name,
    phone: row.phone,
    email: row.email,
    companyName: row.companyName,
    projectType: row.projectType,
    budgetRange: row.budgetRange,
    message: row.message,
    relatedProjectSlug: row.relatedProjectSlug,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-nc-muted">{t.subtitle}</p>
      </div>

      <InquiriesManager
        inquiries={serialized}
        userRole={user.role}
        locale={locale}
        emailConfigured={emailConfigured}
      />
    </div>
  );
}

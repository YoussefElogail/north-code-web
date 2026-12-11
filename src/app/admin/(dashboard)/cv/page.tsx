import { redirect } from "next/navigation";
import { CvManager } from "@/components/admin/CvManager";
import { ADMIN_DICT } from "@/lib/admin-i18n";
import { getAdminLocale } from "@/lib/admin-locale";
import { getSessionUser } from "@/lib/auth";
import { getActiveCvSetting } from "@/lib/queries";

export default async function AdminCvPage() {
  const [user, locale] = await Promise.all([
    getSessionUser(),
    getAdminLocale(),
  ]);
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }

  const activeCv = await getActiveCvSetting();
  const t = ADMIN_DICT[locale].cv;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-nc-muted">{t.subtitle}</p>
      </div>

      <CvManager initialCv={activeCv} locale={locale} />
    </div>
  );
}

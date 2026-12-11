import { cookies } from "next/headers";
import { ADMIN_LOCALE_COOKIE, type AdminLocale } from "@/lib/admin-i18n";

export async function getAdminLocale(): Promise<AdminLocale> {
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_LOCALE_COOKIE)?.value;
  return value === "en" ? "en" : "ar";
}

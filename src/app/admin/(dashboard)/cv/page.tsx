import { redirect } from "next/navigation";
import { CvManager } from "@/components/admin/CvManager";
import { getSessionUser } from "@/lib/auth";
import { getActiveCvSetting } from "@/lib/queries";

export default async function AdminCvPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }

  const activeCv = await getActiveCvSetting();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Engineering CV Manager
        </h1>
        <p className="mt-1 text-sm text-nc-muted">
          Upload a new PDF resume anytime — updates{" "}
          <code>/[locale]/engineering</code> immediately.
        </p>
      </div>

      <CvManager initialCv={activeCv} />
    </div>
  );
}

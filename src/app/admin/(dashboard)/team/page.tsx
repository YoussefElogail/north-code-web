import { redirect } from "next/navigation";
import {
  TeamManager,
  type TeamMemberRow,
} from "@/components/admin/TeamManager";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminTeamPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }

  const rows = prisma
    ? await prisma.user.findMany({
        orderBy: [{ role: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
      })
    : [];

  const members: TeamMemberRow[] = rows.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Team &amp; Role Access
        </h1>
        <p className="mt-1 text-sm text-nc-muted">
          Manage Admin and Assistant accounts. Deactivating an account revokes
          access immediately.
        </p>
      </div>

      <TeamManager members={members} currentUserId={user.userId} />
    </div>
  );
}

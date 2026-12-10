import { redirect } from "next/navigation";
import { TestimonialsManager } from "@/components/admin/TestimonialsManager";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { TestimonialDTO } from "@/types/portfolio";

export default async function AdminTestimonialsPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/admin");
  }

  const [testimonialRows, projectRows] = prisma
    ? await Promise.all([
        prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }),
        prisma.project.findMany({
          orderBy: { order: "asc" },
          select: { id: true, titleEn: true },
        }),
      ])
    : [[], []];

  const testimonials: TestimonialDTO[] = testimonialRows.map((t) => ({
    id: t.id,
    clientName: t.clientName,
    roleAr: t.roleAr,
    roleEn: t.roleEn,
    contentAr: t.contentAr,
    contentEn: t.contentEn,
    avatar: t.avatar,
    isVisible: t.isVisible,
    projectId: t.projectId,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
          Client Testimonials
        </h1>
        <p className="mt-1 text-sm text-nc-muted">
          Add verified client reviews to display on the North Code homepage.
        </p>
      </div>

      <TestimonialsManager
        testimonials={testimonials}
        projects={projectRows}
      />
    </div>
  );
}

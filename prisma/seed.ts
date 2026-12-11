import bcrypt from "bcryptjs";
import { PrismaClient, ProjectScope, ProjectStatus, Role } from "@prisma/client";
import {
  SEED_CATEGORIES,
  SEED_PROJECTS,
  SEED_TECH_CATEGORIES,
  SEED_TESTIMONIALS,
} from "../src/data/fallback";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding North Code & Youssef El-Ogail database...");

  const adminEmail =
    process.env.SEED_ADMIN_EMAIL || "youssef.elogail0@gmail.com";
  const adminName = process.env.SEED_ADMIN_NAME || "Youssef El-Ogail";
  const adminPasswordRaw =
    process.env.SEED_ADMIN_PASSWORD || "ChangeMeImmediately!2026";
  const hashedPassword = await bcrypt.hash(adminPasswordRaw, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      role: Role.ADMIN,
      isActive: true,
    },
    create: {
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  // Seed Categories
  const categoryIdBySlug = new Map<string, string>();
  for (const cat of SEED_CATEGORIES) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        nameAr: cat.nameAr,
        nameEn: cat.nameEn,
        order: cat.order,
      },
      create: {
        slug: cat.slug,
        nameAr: cat.nameAr,
        nameEn: cat.nameEn,
        order: cat.order,
      },
    });
    categoryIdBySlug.set(cat.slug, record.id);
  }

  // Seed Tech Categories & Technologies
  const techIdByName = new Map<string, string>();
  for (const techCat of SEED_TECH_CATEGORIES) {
    const existingCat = await prisma.techCategory.findFirst({
      where: { nameEn: techCat.nameEn },
    });

    const catRecord = existingCat
      ? await prisma.techCategory.update({
          where: { id: existingCat.id },
          data: { nameAr: techCat.nameAr, order: techCat.order },
        })
      : await prisma.techCategory.create({
          data: {
            nameAr: techCat.nameAr,
            nameEn: techCat.nameEn,
            order: techCat.order,
          },
        });

    for (const tech of techCat.technologies) {
      const techRecord = await prisma.technology.upsert({
        where: { name: tech.name },
        update: {
          icon: tech.icon,
          isHighlighted: tech.isHighlighted,
          techCategoryId: catRecord.id,
        },
        create: {
          name: tech.name,
          icon: tech.icon,
          isHighlighted: tech.isHighlighted,
          techCategoryId: catRecord.id,
        },
      });
      techIdByName.set(tech.name, techRecord.id);
    }
  }

  // Seed Projects (1 AGENCY: SIDR PARFUMS + 5 ENGINEERING: CV Projects)
  for (const proj of SEED_PROJECTS) {
    const categoryId = categoryIdBySlug.get(proj.category.slug);
    if (!categoryId) continue;

    const techConnect = proj.technologies
      .map((t) => techIdByName.get(t.name))
      .filter((id): id is string => Boolean(id))
      .map((id) => ({ id }));

    await prisma.project.upsert({
      where: { slug: proj.slug },
      update: {
        titleAr: proj.titleAr,
        titleEn: proj.titleEn,
        summaryAr: proj.summaryAr,
        summaryEn: proj.summaryEn,
        challengeAr: proj.challengeAr,
        challengeEn: proj.challengeEn,
        solutionAr: proj.solutionAr,
        solutionEn: proj.solutionEn,
        metricsAr: proj.metricsAr,
        metricsEn: proj.metricsEn,
        featuresAr: proj.featuresAr,
        featuresEn: proj.featuresEn,
        architectureAr: proj.architectureAr,
        architectureEn: proj.architectureEn,
        year: proj.year,
        roleAr: proj.roleAr,
        roleEn: proj.roleEn,
        companyName: proj.companyName,
        thumbnail: proj.thumbnail,
        gallery: proj.gallery,
        liveUrl: proj.liveUrl,
        githubUrl: proj.githubUrl,
        scope: proj.scope as ProjectScope,
        status: proj.status as ProjectStatus,
        isFeatured: proj.isFeatured,
        order: proj.order,
        categoryId,
        technologies: {
          set: techConnect,
        },
      },
      create: {
        slug: proj.slug,
        titleAr: proj.titleAr,
        titleEn: proj.titleEn,
        summaryAr: proj.summaryAr,
        summaryEn: proj.summaryEn,
        challengeAr: proj.challengeAr,
        challengeEn: proj.challengeEn,
        solutionAr: proj.solutionAr,
        solutionEn: proj.solutionEn,
        metricsAr: proj.metricsAr,
        metricsEn: proj.metricsEn,
        featuresAr: proj.featuresAr,
        featuresEn: proj.featuresEn,
        architectureAr: proj.architectureAr,
        architectureEn: proj.architectureEn,
        year: proj.year,
        roleAr: proj.roleAr,
        roleEn: proj.roleEn,
        companyName: proj.companyName,
        thumbnail: proj.thumbnail,
        gallery: proj.gallery,
        liveUrl: proj.liveUrl,
        githubUrl: proj.githubUrl,
        scope: proj.scope as ProjectScope,
        status: proj.status as ProjectStatus,
        isFeatured: proj.isFeatured,
        order: proj.order,
        categoryId,
        authorId: adminUser.id,
        technologies: {
          connect: techConnect,
        },
      },
    });
  }

  // Seed Client Testimonials (preserve custom avatar & visibility on re-seed)
  for (const item of SEED_TESTIMONIALS) {
    await prisma.testimonial.upsert({
      where: { id: item.id },
      update: {
        clientName: item.clientName,
        roleAr: item.roleAr,
        roleEn: item.roleEn,
        contentAr: item.contentAr,
        contentEn: item.contentEn,
      },
      create: {
        id: item.id,
        clientName: item.clientName,
        roleAr: item.roleAr,
        roleEn: item.roleEn,
        contentAr: item.contentAr,
        contentEn: item.contentEn,
        avatar: item.avatar,
        isVisible: item.isVisible,
        projectId: item.projectId,
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

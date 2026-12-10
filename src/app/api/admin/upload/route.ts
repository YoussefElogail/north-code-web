import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CACHE_TAGS } from "@/lib/queries";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

function sanitizeFilename(rawName: string, fallbackExt: string): string {
  const parsed = path.parse(rawName);
  const safeBase =
    parsed.name
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 48) || "file";
  const safeExt = parsed.ext.toLowerCase().replace(/[^a-z0-9.]/g, "") || fallbackExt;
  return `${safeBase}-${Date.now()}${safeExt}`;
}

/**
 * Handles both ADMIN-only CV PDF uploads (for /engineering) and STAFF image
 * uploads (for project thumbnails/galleries).
 * Uses Supabase Storage when configured; falls back to local `public/` in dev.
 */
export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const kind = formData.get("kind");
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "No file provided." },
      { status: 400 }
    );
  }

  if (kind !== "cv" && kind !== "image") {
    return NextResponse.json(
      { ok: false, error: "Upload kind must be 'cv' or 'image'." },
      { status: 400 }
    );
  }

  // Enforce RBAC strictly before reading file bytes
  try {
    if (kind === "cv") {
      await requireAdmin();
    } else {
      await requireStaff();
    }
  } catch (error) {
    const code = error instanceof Error ? error.message : "UNAUTHORIZED";
    return NextResponse.json(
      { ok: false, error: code },
      { status: code === "FORBIDDEN_ADMIN_ONLY" ? 403 : 401 }
    );
  }

  if (kind === "cv") {
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { ok: false, error: "CV file must be a PDF document." },
        { status: 400 }
      );
    }
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, error: "CV file size must not exceed 10MB." },
        { status: 400 }
      );
    }
  } else {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return NextResponse.json(
        { ok: false, error: "Image must be PNG, JPG, WEBP, or SVG." },
        { status: 400 }
      );
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, error: "Image size must not exceed 5MB." },
        { status: 400 }
      );
    }
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const safeFilename =
    kind === "cv"
      ? `youssef-elogail-cv-${Date.now()}.pdf`
      : sanitizeFilename(file.name, ".png");

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "portfolio-media";

  let publicUrl: string;

  if (supabaseUrl && supabaseServiceKey) {
    const objectPath =
      kind === "cv" ? `cv/${safeFilename}` : `projects/${safeFilename}`;
    const uploadEndpoint = `${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`;

    const uploadRes = await fetch(uploadEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${supabaseServiceKey}`,
        apikey: supabaseServiceKey,
        "Content-Type": file.type,
        "x-upsert": "true",
      },
      body: bytes,
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      return NextResponse.json(
        { ok: false, error: `Storage upload failed: ${errText}` },
        { status: 502 }
      );
    }

    publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
  } else if (process.env.NODE_ENV !== "production") {
    const targetFolder =
      kind === "cv"
        ? path.join(process.cwd(), "public", "cv")
        : path.join(process.cwd(), "public", "uploads");
    await mkdir(targetFolder, { recursive: true });
    await writeFile(path.join(targetFolder, safeFilename), bytes);
    publicUrl =
      kind === "cv" ? `/cv/${safeFilename}` : `/uploads/${safeFilename}`;
  } else {
    return NextResponse.json(
      {
        ok: false,
        error:
          "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for uploads in production.",
      },
      { status: 503 }
    );
  }

  // Persist active CV reference in SiteSetting and invalidate /engineering cache
  if (kind === "cv" && prisma) {
    await Promise.all([
      prisma.siteSetting.upsert({
        where: { key: "cv_url" },
        update: { value: publicUrl },
        create: { key: "cv_url", value: publicUrl },
      }),
      prisma.siteSetting.upsert({
        where: { key: "cv_filename" },
        update: { value: file.name || safeFilename },
        create: { key: "cv_filename", value: file.name || safeFilename },
      }),
    ]);

    revalidateTag(CACHE_TAGS.settings, "max");
    revalidatePath("/ar/engineering");
    revalidatePath("/en/engineering");
    revalidatePath("/admin/cv");
  }

  return NextResponse.json({
    ok: true,
    url: publicUrl,
    filename: file.name || safeFilename,
  });
}

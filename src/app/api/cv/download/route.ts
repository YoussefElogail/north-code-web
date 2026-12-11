import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getActiveCvSetting } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Streams the active CV PDF with `Content-Disposition: attachment` so clicking
 * Download CV triggers an immediate file download instead of opening a viewer tab.
 */
export async function GET() {
  const cv = await getActiveCvSetting();
  const downloadFilename = cv.filename?.toLowerCase().endsWith(".pdf")
    ? cv.filename
    : "Youssef-El-Ogail-CV.pdf";

  const headers = {
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${downloadFilename.replace(/["\r\n]/g, "")}"`,
    "Cache-Control": "no-store",
  };

  if (cv.url.startsWith("http://") || cv.url.startsWith("https://")) {
    try {
      const upstream = await fetch(cv.url, { cache: "no-store" });
      if (!upstream.ok) {
        return NextResponse.json(
          { ok: false, error: "CV file could not be fetched from storage." },
          { status: 404 }
        );
      }
      const buffer = await upstream.arrayBuffer();
      return new NextResponse(buffer, { status: 200, headers });
    } catch {
      return NextResponse.json(
        { ok: false, error: "Failed to download CV from remote storage." },
        { status: 502 }
      );
    }
  }

  // Safely resolve local public/ relative path (prevents directory traversal)
  const publicRoot = path.resolve(process.cwd(), "public");
  const relativePath = cv.url.replace(/^\/+/, "");
  const resolvedPath = path.resolve(publicRoot, relativePath);

  if (!resolvedPath.startsWith(publicRoot + path.sep)) {
    return NextResponse.json(
      { ok: false, error: "Invalid CV path." },
      { status: 400 }
    );
  }

  try {
    const fileBuffer = await readFile(resolvedPath);
    return new NextResponse(fileBuffer, { status: 200, headers });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "CV file has not been uploaded yet. Please upload your PDF from /admin/cv.",
      },
      { status: 404 }
    );
  }
}

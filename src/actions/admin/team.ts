"use server";

import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { teamMemberCreateSchema } from "@/lib/validations/admin";

export async function createTeamMemberAction(rawInput: {
  name: string;
  email: string;
  password: string;
  role: "ADMIN" | "ASSISTANT";
}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    const parsed = teamMemberCreateSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid user details.",
      };
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const hashedPassword = await hashPassword(parsed.data.password);
    await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        password: hashedPassword,
        role: parsed.data.role as Role,
        isActive: true,
      },
    });

    revalidatePath("/admin/team");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : "Failed to create team member.",
    };
  }
}

export async function toggleUserActiveAction(
  targetUserId: string,
  nextActive: boolean
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const currentAdmin = await requireAdmin();
    if (!prisma) return { ok: false, error: "Database is not configured." };

    if (currentAdmin.userId === targetUserId && !nextActive) {
      return {
        ok: false,
        error: "You cannot deactivate your own active Admin account.",
      };
    }

    await prisma.user.update({
      where: { id: targetUserId },
      data: { isActive: nextActive },
    });

    revalidatePath("/admin/team");
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to update user.",
    };
  }
}

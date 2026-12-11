"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import {
  createTeamMemberAction,
  toggleUserActiveAction,
} from "@/actions/admin/team";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ADMIN_DICT, type AdminLocale } from "@/lib/admin-i18n";
import {
  createTeamMemberSchema,
  extractZodFieldErrors,
} from "@/lib/validations/admin";
import type { UserRole } from "@/types/portfolio";

export interface TeamMemberRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-rose-400">{message}</p>;
}

export function TeamManager({
  members,
  currentUserId,
  locale,
}: {
  members: TeamMemberRow[];
  currentUserId: string;
  locale: AdminLocale;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("ASSISTANT");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const t = ADMIN_DICT[locale].team;

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();

    const parsed = createTeamMemberSchema(locale).safeParse({
      name,
      email,
      password,
      role,
    });
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors(parsed.error));
      toast.error(t.fixErrorsToast);
      return;
    }

    setFieldErrors({});
    startTransition(async () => {
      const res = await createTeamMemberAction({
        name,
        email,
        password,
        role,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(t.createdToast);
      setName("");
      setEmail("");
      setPassword("");
      setRole("ASSISTANT");
      router.refresh();
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        noValidate
        className="space-y-4 rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-4"
      >
        <h2 className="font-display text-lg font-bold text-white">
          {t.addTitle}
        </h2>
        <div>
          <label className="mb-1 block text-xs font-medium text-nc-muted">
            {t.nameLabel}
          </label>
          <Input
            placeholder={t.namePlaceholder}
            value={name}
            onChange={(e) => {
              clearFieldError("name");
              setName(e.target.value);
            }}
            className={fieldErrors.name ? "border-rose-500/70" : undefined}
          />
          <FieldError message={fieldErrors.name} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-nc-muted">
            {t.emailLabel}
          </label>
          <Input
            type="text"
            inputMode="email"
            dir="ltr"
            placeholder={t.emailPlaceholder}
            value={email}
            onChange={(e) => {
              clearFieldError("email");
              setEmail(e.target.value);
            }}
            className={fieldErrors.email ? "border-rose-500/70" : undefined}
          />
          <FieldError message={fieldErrors.email} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-nc-muted">
            {t.passwordLabel}
          </label>
          <Input
            type="password"
            dir="ltr"
            placeholder={t.passwordPlaceholder}
            value={password}
            onChange={(e) => {
              clearFieldError("password");
              setPassword(e.target.value);
            }}
            className={fieldErrors.password ? "border-rose-500/70" : undefined}
          />
          <FieldError message={fieldErrors.password} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-nc-muted">
            {t.roleLabel}
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="flex h-11 w-full rounded-lg border border-nc-border bg-nc-midnight px-3 text-sm text-white"
          >
            <option value="ASSISTANT">{t.assistantRoleOption}</option>
            <option value="ADMIN">{t.adminRoleOption}</option>
          </select>
        </div>

        <Button type="submit" disabled={isPending} className="w-full gap-2">
          <UserPlus className="h-4 w-4" />
          <span>{isPending ? t.creating : t.createBtn}</span>
        </Button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-nc-border bg-nc-surface lg:col-span-8">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-nc-border bg-nc-midnight/70 text-[11px] font-semibold tracking-wider text-nc-muted uppercase">
              <tr>
                <th className="px-4 py-3.5">{t.memberCol}</th>
                <th className="px-4 py-3.5">{t.roleCol}</th>
                <th className="px-4 py-3.5">{t.statusCol}</th>
                <th className="px-4 py-3.5 text-end">{t.accessCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nc-border/70">
              {members.map((member) => {
                const isSelf = member.id === currentUserId;
                return (
                  <tr key={member.id}>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-white">{member.name}</p>
                      <p dir="ltr" className="text-xs text-nc-muted">
                        {member.email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        variant={
                          member.role === "ADMIN" ? "gradient" : "amber"
                        }
                      >
                        {member.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={member.isActive ? "emerald" : "outline"}>
                        {member.isActive ? t.active : t.disabled}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-end">
                      <Button
                        type="button"
                        size="sm"
                        variant={member.isActive ? "outline" : "secondary"}
                        disabled={isPending || isSelf}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await toggleUserActiveAction(
                              member.id,
                              !member.isActive
                            );
                            if (!res.ok) toast.error(res.error);
                            else {
                              toast.success(
                                member.isActive ? t.disabled : t.active
                              );
                              router.refresh();
                            }
                          })
                        }
                      >
                        {isSelf
                          ? t.currentAdmin
                          : member.isActive
                            ? t.disable
                            : t.enable}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

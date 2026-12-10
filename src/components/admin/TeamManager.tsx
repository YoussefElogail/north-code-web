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
import type { UserRole } from "@/types/portfolio";

export interface TeamMemberRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export function TeamManager({
  members,
  currentUserId,
}: {
  members: TeamMemberRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("ASSISTANT");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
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
      toast.success("Team member created");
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
        className="space-y-4 rounded-2xl border border-nc-border bg-nc-surface p-6 lg:col-span-4"
      >
        <h2 className="font-display text-lg font-bold text-white">
          Add Team Account
        </h2>
        <Input
          required
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          required
          type="password"
          minLength={8}
          placeholder="Password (min 8 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value as UserRole)}
          className="flex h-11 w-full rounded-lg border border-nc-border bg-nc-midnight px-3 text-sm text-white"
        >
          <option value="ASSISTANT">
            ASSISTANT (Drafts + Inquiries only)
          </option>
          <option value="ADMIN">ADMIN (Full Access)</option>
        </select>

        <Button type="submit" disabled={isPending} className="w-full gap-2">
          <UserPlus className="h-4 w-4" />
          <span>Create Account</span>
        </Button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-nc-border bg-nc-surface lg:col-span-8">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-nc-border bg-nc-midnight/70 text-[11px] font-semibold tracking-wider text-nc-muted uppercase">
              <tr>
                <th className="px-4 py-3.5">Member</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nc-border/70">
              {members.map((member) => {
                const isSelf = member.id === currentUserId;
                return (
                  <tr key={member.id}>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-white">{member.name}</p>
                      <p className="text-xs text-nc-muted">{member.email}</p>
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
                        {member.isActive ? "ACTIVE" : "DISABLED"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-right">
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
                                member.isActive
                                  ? "Account disabled immediately"
                                  : "Account activated"
                              );
                              router.refresh();
                            }
                          })
                        }
                      >
                        {isSelf
                          ? "Current Admin"
                          : member.isActive
                            ? "Disable"
                            : "Enable"}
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

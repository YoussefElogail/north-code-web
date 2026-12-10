"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Lock } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function AdminLoginForm({ dbConfigured }: { dbConfigured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !data.ok) {
        toast.error(data.error ?? "Login failed.");
        return;
      }

      toast.success("Signed in to North Code Admin");
      router.push("/admin");
      router.refresh();
    } catch {
      toast.error("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-nc-border bg-nc-surface p-8 shadow-[0_0_40px_rgba(124,58,237,0.18)]">
      <div className="mb-6 flex flex-col items-center text-center">
        <BrandLogo size="md" />
        <h1 className="mt-5 font-display text-2xl font-bold text-white">
          Admin & CRM Portal
        </h1>
        <p className="mt-1.5 text-sm text-nc-muted">
          Role-based workspace for North Code operations
        </p>
      </div>

      {!dbConfigured ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold">Database not connected yet</p>
            <p className="mt-1 text-amber-200/80">
              Add your Supabase <code>DATABASE_URL</code> &amp;{" "}
              <code>DIRECT_URL</code> to <code>.env</code>, then run{" "}
              <code>npm run db:push</code> and <code>npm run db:seed</code>.
            </p>
          </div>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="mb-1.5 block text-xs font-medium text-nc-muted"
          >
            Email
          </label>
          <Input
            id="admin-email"
            type="email"
            required
            autoComplete="email"
            placeholder="youssef.elogail0@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block text-xs font-medium text-nc-muted"
          >
            Password
          </label>
          <Input
            id="admin-password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading || !dbConfigured}
          className="mt-2 w-full gap-2"
        >
          <Lock className="h-4 w-4" />
          <span>{loading ? "Signing in..." : "Sign In"}</span>
        </Button>
      </form>
    </div>
  );
}

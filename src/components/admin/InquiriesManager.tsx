"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Mail,
  MessageCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteInquiryAction,
  updateInquiryAction,
} from "@/actions/admin/inquiries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_DICT, type AdminLocale } from "@/lib/admin-i18n";
import { buildWhatsAppUrl, cn } from "@/lib/utils";
import type { InquirySource, InquiryStatus, UserRole } from "@/types/portfolio";

export interface AdminInquiryRow {
  id: string;
  referenceCode: string;
  source: InquirySource;
  status: InquiryStatus;
  name: string;
  phone: string;
  email: string | null;
  companyName: string | null;
  projectType: string;
  budgetRange: string | null;
  message: string;
  relatedProjectSlug: string | null;
  notes: string | null;
  createdAt: string;
}

const STATUS_LIST: InquiryStatus[] = [
  "NEW",
  "CONTACTED",
  "IN_PROGRESS",
  "CLOSED",
];

function getStatusBadgeVariant(status: InquiryStatus) {
  switch (status) {
    case "NEW":
      return "gradient" as const;
    case "CONTACTED":
      return "default" as const;
    case "IN_PROGRESS":
      return "amber" as const;
    case "CLOSED":
      return "emerald" as const;
  }
}

export function InquiriesManager({
  inquiries,
  userRole,
  locale,
}: {
  inquiries: AdminInquiryRow[];
  userRole: UserRole;
  locale: AdminLocale;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"ALL" | InquirySource>("ALL");
  const [selected, setSelected] = useState<AdminInquiryRow | null>(null);
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>("NEW");
  const [draftNotes, setDraftNotes] = useState("");
  const [isPending, startTransition] = useTransition();

  const isAdmin = userRole === "ADMIN";
  const t = ADMIN_DICT[locale].inquiries;
  const isRtl = locale === "ar";

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (sourceFilter !== "ALL" && item.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        item.referenceCode.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        (item.companyName ?? "").toLowerCase().includes(q) ||
        item.projectType.toLowerCase().includes(q)
      );
    });
  }, [inquiries, search, sourceFilter]);

  const openDrawer = (row: AdminInquiryRow) => {
    setSelected(row);
    setDraftStatus(row.status);
    setDraftNotes(row.notes ?? "");
  };

  const handleSave = () => {
    if (!selected) return;
    startTransition(async () => {
      const res = await updateInquiryAction({
        id: selected.id,
        status: draftStatus,
        notes: draftNotes,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`${t.updatedToast} (${selected.referenceCode})`);
      setSelected((prev) =>
        prev ? { ...prev, status: draftStatus, notes: draftNotes } : null
      );
      router.refresh();
    });
  };

  const handleDelete = (id: string, refCode: string) => {
    if (!isAdmin) return;
    startTransition(async () => {
      const res = await deleteInquiryAction(id);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`${t.deletedToast} (${refCode})`);
      setSelected(null);
      router.refresh();
    });
  };

  const filterButtons: Array<{ key: "ALL" | InquirySource; label: string }> = [
    { key: "ALL", label: t.all },
    { key: "CLIENT", label: t.client },
    { key: "RECRUITER", label: t.recruiter },
  ];

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute top-3 start-3.5 h-4 w-4 text-nc-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="ps-10"
          />
        </div>

        <div className="flex items-center gap-2">
          {filterButtons.map((src) => (
            <button
              key={src.key}
              type="button"
              onClick={() => setSourceFilter(src.key)}
              className={cn(
                "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                sourceFilter === src.key
                  ? "border-nc-violet bg-nc-violet/15 text-white"
                  : "border-nc-border bg-nc-surface text-nc-muted hover:text-white"
              )}
            >
              {src.label}
            </button>
          ))}
        </div>
      </div>

      {/* Full-Width Inquiries CRM Table */}
      <div className="overflow-hidden rounded-2xl border border-nc-border bg-nc-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-nc-border bg-nc-midnight/70 text-[11px] font-semibold tracking-wider text-nc-muted uppercase">
              <tr>
                <th className="px-4 py-3.5">{t.refCode}</th>
                <th className="px-4 py-3.5">{t.leadContact}</th>
                <th className="px-4 py-3.5">{t.source}</th>
                <th className="px-4 py-3.5">{t.typeBudget}</th>
                <th className="px-4 py-3.5">{t.status}</th>
                <th className="px-4 py-3.5">{t.date}</th>
                <th className="px-4 py-3.5 text-end">{t.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-nc-border/70">
              {filtered.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => openDrawer(row)}
                  className="transition-colors hover:bg-nc-elevated/50 cursor-pointer"
                >
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-nc-lavender">
                    {row.referenceCode}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-white">{row.name}</p>
                    <p className="text-xs text-nc-muted">
                      {row.companyName || row.phone}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant={row.source === "CLIENT" ? "default" : "outline"}
                    >
                      {row.source}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-medium text-white">
                      {row.projectType}
                    </p>
                    <p className="text-xs text-nc-muted">
                      {row.budgetRange || "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={getStatusBadgeVariant(row.status)}>
                      {t.statuses[row.status]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-nc-muted">
                    {new Date(row.createdAt).toLocaleDateString(
                      isRtl ? "ar-EG" : "en-US",
                      { month: "short", day: "numeric" }
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-end">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDrawer(row);
                      }}
                    >
                      {t.inspect}
                    </Button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-sm text-nc-muted"
                  >
                    {t.empty}
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {/* Overlay Slide-Over Sheet */}
      <AnimatePresence>
        {selected ? (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: isRtl ? "-100%" : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? "-100%" : "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 320 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-s border-nc-border bg-nc-surface p-6 shadow-2xl"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-nc-border pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-lg font-bold text-white">
                      {selected.referenceCode}
                    </span>
                    <Badge>{selected.source}</Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label="Close drawer"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-nc-border text-nc-muted hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white">
                    {selected.name}
                  </h3>
                  {selected.companyName ? (
                    <p className="text-sm text-nc-lavender">
                      {selected.companyName}
                    </p>
                  ) : null}
                  <div className="mt-3 space-y-1.5 text-xs text-nc-muted">
                    <p>
                      {t.phoneLabel}{" "}
                      <span dir="ltr">{selected.phone}</span>
                    </p>
                    {selected.email ? (
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3.5 w-3.5" />
                        <span dir="ltr">{selected.email}</span>
                      </p>
                    ) : null}
                    <p>
                      {t.typeLabel}{" "}
                      <strong className="text-white">
                        {selected.projectType}
                      </strong>{" "}
                      • {t.budgetLabel}{" "}
                      <strong className="text-white">
                        {selected.budgetRange || "—"}
                      </strong>
                    </p>
                  </div>

                  <a
                    href={buildWhatsAppUrl(
                      selected.phone,
                      isRtl
                        ? `مرحباً ${selected.name}، بخصوص طلبك رقم ${selected.referenceCode}:`
                        : `Hello ${selected.name}, regarding your ${selected.referenceCode} inquiry:`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 block"
                  >
                    <Button variant="secondary" size="sm" className="w-full gap-2">
                      <MessageCircle className="h-4 w-4 text-emerald-400" />
                      <span>{t.whatsappReply}</span>
                    </Button>
                  </a>
                </div>

                <div className="rounded-xl border border-nc-border bg-nc-midnight p-4">
                  <p className="mb-1.5 font-mono text-[11px] font-semibold text-nc-lavender uppercase">
                    {t.messageTitle}
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-white/90">
                    {selected.message}
                  </p>
                </div>

                <div>
                  <p className="mb-2 font-mono text-[11px] font-semibold text-nc-lavender uppercase">
                    {t.pipelineTitle}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {STATUS_LIST.map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setDraftStatus(status)}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer",
                          draftStatus === status
                            ? "border-nc-violet bg-nc-violet/20 text-white"
                            : "border-nc-border bg-nc-midnight text-nc-muted hover:text-white"
                        )}
                      >
                        {t.statuses[status]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="internal-notes"
                    className="mb-2 block font-mono text-[11px] font-semibold text-nc-lavender uppercase"
                  >
                    {t.notesLabel}
                  </label>
                  <Textarea
                    id="internal-notes"
                    value={draftNotes}
                    onChange={(e) => setDraftNotes(e.target.value)}
                    placeholder={t.notesPlaceholder}
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-nc-border pt-4">
                <Button
                  type="button"
                  disabled={isPending}
                  onClick={handleSave}
                  className="flex-1"
                >
                  {isPending ? t.saving : t.saveBtn}
                </Button>
                {isAdmin ? (
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    disabled={isPending}
                    onClick={() =>
                      handleDelete(selected.id, selected.referenceCode)
                    }
                    aria-label="Delete inquiry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  Copy,
  Mail,
  Phone,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  deleteInquiryAction,
  notifyInquiryClientAction,
  updateInquiryAction,
} from "@/actions/admin/inquiries";
import { WhatsAppIcon } from "@/components/icons/BrandIcons";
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
  emailConfigured = false,
}: {
  inquiries: AdminInquiryRow[];
  userRole: UserRole;
  locale: AdminLocale;
  emailConfigured?: boolean;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"ALL" | InquirySource>("ALL");
  const [selected, setSelected] = useState<AdminInquiryRow | null>(null);
  const [draftStatus, setDraftStatus] = useState<InquiryStatus>("NEW");
  const [draftNotes, setDraftNotes] = useState("");
  const [clientMessage, setClientMessage] = useState("");
  const [notifyOnSave, setNotifyOnSave] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isAdmin = userRole === "ADMIN";
  const t = ADMIN_DICT[locale].inquiries;
  const isRtl = locale === "ar";

  const getTypeLabel = (rawType: string) =>
    t.projectTypes[rawType as keyof typeof t.projectTypes] ?? rawType;

  const buildStatusWhatsAppMessage = (
    row: AdminInquiryRow,
    status: InquiryStatus,
    customNote?: string
  ) => {
    const statusText = t.statuses[status];
    const lines = isRtl
      ? [
          `مرحباً ${row.name} ✦`,
          `تحديث بخصوص طلبك رقم: *${row.referenceCode}*`,
          `حالة الطلب الآن: *${statusText}*`,
          customNote?.trim() ? `ملاحظة: ${customNote.trim()}` : null,
        ]
      : [
          `Hello ${row.name} ✦`,
          `Update regarding your request *${row.referenceCode}*:`,
          `Current status: *${statusText}*`,
          customNote?.trim() ? `Note: ${customNote.trim()}` : null,
        ];
    return lines.filter(Boolean).join("\n");
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (sourceFilter !== "ALL" && item.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        item.referenceCode.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        (item.email ?? "").toLowerCase().includes(q) ||
        (item.companyName ?? "").toLowerCase().includes(q) ||
        item.projectType.toLowerCase().includes(q)
      );
    });
  }, [inquiries, search, sourceFilter]);

  const openDrawer = (row: AdminInquiryRow) => {
    setSelected(row);
    setDraftStatus(row.status);
    setDraftNotes(row.notes ?? "");
    setClientMessage("");
    setNotifyOnSave(false);
  };

  const copyReference = async (code: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(code);
      toast.success(`${t.copiedToast}: ${code}`);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === code ? null : prev));
      }, 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSave = () => {
    if (!selected) return;
    startTransition(async () => {
      const shouldNotify = Boolean(notifyOnSave && selected.email);
      const res = await updateInquiryAction({
        id: selected.id,
        status: draftStatus,
        notes: draftNotes,
        notifyClient: shouldNotify,
        clientMessage,
        locale,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      if (shouldNotify) {
        if (res.emailSent) {
          toast.success(`${t.emailSentToast} (${selected.referenceCode})`);
        } else if (res.emailSkipped) {
          toast.warning(t.emailSkippedToast);
        } else {
          toast.warning(t.emailFailedToast);
        }
      } else {
        toast.success(`${t.updatedToast} (${selected.referenceCode})`);
      }

      setSelected((prev) =>
        prev ? { ...prev, status: draftStatus, notes: draftNotes } : null
      );
      router.refresh();
    });
  };

  const handleSendStatusEmail = (
    row: AdminInquiryRow,
    statusToSend: InquiryStatus,
    messageToSend?: string
  ) => {
    if (!row.email) {
      toast.error(t.noEmailHint);
      return;
    }

    startTransition(async () => {
      const res = await notifyInquiryClientAction({
        id: row.id,
        status: statusToSend,
        clientMessage: messageToSend,
        locale,
      });

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      if (res.emailSent) {
        toast.success(`${t.emailSentToast} (${row.referenceCode})`);
      } else if (res.emailSkipped) {
        toast.warning(t.emailSkippedToast);
      } else {
        toast.error(res.error || t.emailFailedToast);
      }

      if (selected?.id === row.id) {
        setSelected((prev) =>
          prev ? { ...prev, status: statusToSend } : null
        );
      }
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
      {!emailConfigured ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>{t.smtpNotConfiguredHint}</span>
        </div>
      ) : null}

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
                  <td className="px-4 py-3.5">
                    <div className="inline-flex items-center gap-1.5">
                      <span
                        dir="ltr"
                        className="font-mono text-xs font-bold text-nc-lavender"
                      >
                        {row.referenceCode}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => copyReference(row.referenceCode, e)}
                        title={t.copyCodeTitle}
                        className="rounded p-1 text-nc-muted transition-colors hover:bg-nc-midnight hover:text-white cursor-pointer"
                      >
                        {copiedId === row.referenceCode ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-white">{row.name}</p>
                    <p dir="ltr" className="text-xs text-nc-lavender">
                      {row.phone}
                    </p>
                    {row.email || row.companyName ? (
                      <p className="mt-0.5 truncate text-[11px] text-nc-muted">
                        {[row.companyName, row.email].filter(Boolean).join(" • ")}
                      </p>
                    ) : null}
                  </td>

                  <td className="px-4 py-3.5">
                    <Badge
                      variant={row.source === "CLIENT" ? "default" : "outline"}
                    >
                      {t.sources[row.source]}
                    </Badge>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="text-xs font-medium text-white">
                      {getTypeLabel(row.projectType)}
                    </p>
                    <p dir="ltr" className="text-xs text-nc-muted">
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
                    <div
                      className="inline-flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <a
                        href={buildWhatsAppUrl(
                          row.phone,
                          buildStatusWhatsAppMessage(row, row.status)
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={t.whatsappReply}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-nc-border bg-nc-midnight text-emerald-400 transition-colors hover:border-emerald-400/60"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                      </a>

                      <button
                        type="button"
                        disabled={isPending || !row.email}
                        onClick={() => handleSendStatusEmail(row, row.status)}
                        title={row.email ? t.sendEmailUpdate : t.noEmailProvided}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-nc-border bg-nc-midnight text-nc-lavender transition-colors hover:border-nc-violet disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openDrawer(row)}
                      >
                        {t.inspect}
                      </Button>
                    </div>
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

      {/* Overlay Slide-Over Detail Drawer */}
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
              className="relative z-10 flex h-full w-full max-w-lg flex-col justify-between overflow-y-auto border-s border-nc-border bg-nc-surface p-6 shadow-2xl"
            >
              <div className="space-y-5">
                {/* Drawer Header with Reference ID */}
                <div className="flex items-center justify-between border-b border-nc-border pb-4">
                  <div className="flex items-center gap-2.5">
                    <span
                      dir="ltr"
                      className="rounded-lg border border-nc-violet/50 bg-nc-midnight px-3 py-1 font-mono text-base font-bold text-white"
                    >
                      {selected.referenceCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyReference(selected.referenceCode)}
                      title={t.copyCodeTitle}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-nc-border bg-nc-midnight text-nc-muted hover:text-white cursor-pointer"
                    >
                      {copiedId === selected.referenceCode ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <Badge>{t.sources[selected.source]}</Badge>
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

                {/* Full Client Details Card */}
                <div className="space-y-2.5 rounded-xl border border-nc-border bg-nc-midnight/70 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {selected.name}
                      </h3>
                      {selected.companyName ? (
                        <p className="text-xs font-medium text-nc-lavender">
                          {t.companyLabel} {selected.companyName}
                        </p>
                      ) : null}
                    </div>
                    <Badge variant={getStatusBadgeVariant(selected.status)}>
                      {t.statuses[selected.status]}
                    </Badge>
                  </div>

                  <div className="space-y-1.5 border-t border-nc-border/70 pt-3 text-xs text-nc-muted">
                    <p className="flex items-center justify-between gap-2">
                      <span>{t.phoneLabel}</span>
                      <a
                        href={`tel:${selected.phone}`}
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-nc-lavender"
                      >
                        <Phone className="h-3.5 w-3.5 text-nc-lavender" />
                        <span>{selected.phone}</span>
                      </a>
                    </p>
                    <p className="flex items-center justify-between gap-2">
                      <span>{t.emailLabel}</span>
                      {selected.email ? (
                        <a
                          href={`mailto:${selected.email}`}
                          dir="ltr"
                          className="inline-flex items-center gap-1.5 font-medium text-white hover:text-nc-lavender"
                        >
                          <Mail className="h-3.5 w-3.5 text-nc-lavender" />
                          <span>{selected.email}</span>
                        </a>
                      ) : (
                        <span className="text-nc-muted/80">
                          {t.noEmailProvided}
                        </span>
                      )}
                    </p>
                    <p className="flex items-center justify-between gap-2">
                      <span>{t.typeLabel}</span>
                      <strong className="text-white">
                        {getTypeLabel(selected.projectType)}
                      </strong>
                    </p>
                    <p className="flex items-center justify-between gap-2">
                      <span>{t.budgetLabel}</span>
                      <strong dir="ltr" className="text-emerald-300">
                        {selected.budgetRange || "—"}
                      </strong>
                    </p>
                    {selected.relatedProjectSlug ? (
                      <p className="flex items-center justify-between gap-2">
                        <span>{t.relatedProjectLabel}</span>
                        <span dir="ltr" className="font-mono text-nc-lavender">
                          /{selected.relatedProjectSlug}
                        </span>
                      </p>
                    ) : null}
                    <p className="flex items-center justify-between gap-2">
                      <span>{t.receivedAtLabel}</span>
                      <span>
                        {new Date(selected.createdAt).toLocaleString(
                          isRtl ? "ar-EG" : "en-US",
                          { dateStyle: "medium", timeStyle: "short" }
                        )}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Client Message */}
                <div className="rounded-xl border border-nc-border bg-nc-midnight p-4">
                  <p className="mb-1.5 font-mono text-[11px] font-semibold text-nc-lavender uppercase">
                    {t.messageTitle}
                  </p>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-white/90">
                    {selected.message}
                  </p>
                </div>

                {/* Pipeline Status Selector */}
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

                {/* Custom Client Notification Message & Instant Status Notify Actions */}
                <div className="space-y-3 rounded-xl border border-nc-violet/30 bg-nc-midnight/60 p-4">
                  <div>
                    <label
                      htmlFor="client-status-msg"
                      className="mb-1.5 block text-xs font-semibold text-nc-lavender"
                    >
                      {t.clientMessageLabel}
                    </label>
                    <Textarea
                      id="client-status-msg"
                      value={clientMessage}
                      onChange={(e) => setClientMessage(e.target.value)}
                      placeholder={t.clientMessagePlaceholder}
                      className="min-h-[76px]"
                    />
                  </div>

                  {selected.email ? (
                    <label className="flex items-center gap-2 text-xs text-white/90 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifyOnSave}
                        onChange={(e) => setNotifyOnSave(e.target.checked)}
                      />
                      <span>{t.notifyOnSave}</span>
                    </label>
                  ) : (
                    <p className="text-[11px] text-amber-300/90">
                      {t.noEmailHint}
                    </p>
                  )}

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      disabled={isPending || !selected.email}
                      onClick={() =>
                        handleSendStatusEmail(
                          selected,
                          draftStatus,
                          clientMessage
                        )
                      }
                      className="gap-1.5"
                    >
                      <Send className="h-3.5 w-3.5 text-nc-lavender" />
                      <span>
                        {isPending ? t.sendingEmail : t.sendEmailUpdate}
                      </span>
                    </Button>

                    <a
                      href={buildWhatsAppUrl(
                        selected.phone,
                        buildStatusWhatsAppMessage(
                          selected,
                          draftStatus,
                          clientMessage
                        )
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full gap-1.5"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{t.whatsappReply}</span>
                      </Button>
                    </a>
                  </div>
                </div>

                {/* Private Internal Team Notes */}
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

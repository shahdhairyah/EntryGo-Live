import { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Copy,
  RefreshCw,
  Download,
  Trash2,
  Edit,
  Share2,
  Mail,
  Search
} from "lucide-react";
import {
  fetchEventById,
  fetchEventScans,
  rotateGateCode,
  deleteEvent,
  updateEvent
} from "@/services/events.service";
import { fetchEventPasses, deletePass, updatePass } from "@/services/attendees.service";
import { queryKeys } from "@/lib/query-client";
import { useRealtimeScans } from "@/hooks/useRealtimeScans";
import { useToastStore } from "@/stores/toastStore";
import {
  buildPassUrl,
  buildWhatsAppShareUrl,
  buildMailtoUrl,
  formatDateTime
} from "@/utils/format";
import { generateCsvDownload } from "@/utils/csv";
import { getTierConfig, DEFAULT_TIERS } from "@/constants/tiers";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CsvImportPanel } from "@/features/import/CsvImportPanel";
import { EventAnalyticsPanel } from "@/features/analytics/EventAnalyticsPanel";

type TabKey = "passes" | "import" | "analytics";

export function EventDetailPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const [tab, setTab] = useState<TabKey>("passes");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "in" | "out">("all");
  const [confirmDeleteEvent, setConfirmDeleteEvent] = useState(false);

  useRealtimeScans(eventId);

  const { data: event, isLoading, error } = useQuery({
    queryKey: queryKeys.events.detail(eventId || ""),
    queryFn: () => fetchEventById(eventId!),
    enabled: Boolean(eventId)
  });

  const { data: passes = [] } = useQuery({
    queryKey: queryKeys.events.passes(eventId || ""),
    queryFn: () => fetchEventPasses(eventId!),
    enabled: Boolean(eventId)
  });

  const { data: scans = [] } = useQuery({
    queryKey: queryKeys.events.scans(eventId || ""),
    queryFn: () => fetchEventScans(eventId!),
    enabled: Boolean(eventId)
  });

  const firstScanMap = useMemo(() => {
    const map = new Map<string, { gate: string; scanned_at: string }>();
    scans.forEach((s) => {
      if (s.is_first) map.set(s.pass_id, { gate: s.gate, scanned_at: s.scanned_at });
    });
    return map;
  }, [scans]);

  const filteredPasses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return passes.filter((p) => {
      const checkedIn = firstScanMap.has(p.id);
      if (statusFilter === "in" && !checkedIn) return false;
      if (statusFilter === "out" && checkedIn) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.contact.toLowerCase().includes(q) ||
        p.tier.toLowerCase().includes(q)
      );
    });
  }, [passes, firstScanMap, search, statusFilter]);

  const rotateMutation = useMutation({
    mutationFn: () => rotateGateCode(eventId!),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.events.detail(eventId!) });
      addToast("Gate code rotated. Old code is now invalid.", "success");
    }
  });

  const toggleQrMutation = useMutation({
    mutationFn: (active: boolean) => updateEvent(eventId!, { qr_active: active }),
    onSuccess: (updated) => {
      void qc.invalidateQueries({ queryKey: queryKeys.events.detail(eventId!) });
      addToast(updated.qr_active ? "QR admission enabled" : "QR admission paused", "info");
    }
  });

  const deleteEventMutation = useMutation({
    mutationFn: () => deleteEvent(eventId!),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.events.all });
      addToast("Event deleted", "success");
      navigate("/dashboard");
    }
  });

  const handleExportCsv = () => {
    if (!event) return;
    generateCsvDownload(
      `${event.name.replace(/[^a-z0-9]/gi, "_")}_passes.csv`,
      ["Name", "Contact", "Tier", "Status", "Gate", "Checked In At", "Pass Link"],
      passes.map((p) => {
        const scan = firstScanMap.get(p.id);
        return [
          p.name,
          p.contact,
          p.tier,
          scan ? "Checked In" : "Pending",
          scan?.gate || "",
          scan?.scanned_at || "",
          buildPassUrl(p.token)
        ];
      })
    );
    addToast("CSV exported", "success");
  };

  if (isLoading) return <LoadingSkeleton className="h-96 w-full" />;
  if (error || !event) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "Event not found"}
        onRetry={() => navigate("/dashboard")}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/events/${event.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <Edit className="h-3.5 w-3.5" />
            Edit
          </Link>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteEvent(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Event Header & Gate Code Card */}
      <div className="grid gap-6 rounded-3xl border border-slate-800 bg-slate-900/60 p-6 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl font-bold text-white">{event.name}</h1>
            <button
              type="button"
              onClick={() => toggleQrMutation.mutate(!event.qr_active)}
              className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                event.qr_active
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
              }`}
            >
              {event.qr_active ? "QR ACTIVE" : "QR PAUSED"}
            </button>
          </div>
          <p className="text-sm text-sky-400">{event.club || "Hosted Event"}</p>
          <p className="text-xs text-slate-400">
            {formatDateTime(event.starts_at)} {event.venue ? `· ${event.venue}` : ""}
          </p>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Gate Staff Code</span>
            <button
              type="button"
              onClick={() => rotateMutation.mutate()}
              disabled={rotateMutation.isPending}
              className="inline-flex items-center gap-1 text-sky-400 hover:underline"
            >
              <RefreshCw className="h-3 w-3" />
              Rotate
            </button>
          </div>
          <div className="my-2 flex items-center justify-between">
            <code className="font-mono text-2xl font-bold tracking-widest text-white">
              {event.gate_code}
            </code>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(event.gate_code);
                addToast("Gate code copied", "success");
              }}
              aria-label="Copy gate code"
              className="rounded-lg border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500">
            Share with gate volunteers to join at <code>/gate</code>
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-2">
        {(
          [
            { id: "passes", label: `Attendees & Passes (${passes.length})` },
            { id: "import", label: "Import / Add" },
            { id: "analytics", label: "Live Analytics" }
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              tab === t.id
                ? "bg-sky-500/15 text-sky-300 border border-sky-500/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "import" && <CsvImportPanel eventId={event.id} />}
      {tab === "analytics" && <EventAnalyticsPanel scans={scans} totalPasses={passes.length} />}

      {tab === "passes" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search attendee..."
                className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white"
              />
            </div>

            <div className="flex gap-2">
              {(["all", "in", "out"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStatusFilter(f)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                    statusFilter === f
                      ? "bg-sky-600 text-white"
                      : "border border-slate-700 text-slate-300"
                  }`}
                >
                  {f === "all" ? "All" : f === "in" ? "Checked In" : "Pending"}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/60">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Attendee</th>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Share / Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredPasses.slice(0, 100).map((p) => {
                  const scan = firstScanMap.get(p.id);
                  const tierCfg = getTierConfig(p.tier);
                  const url = buildPassUrl(p.token);
                  return (
                    <tr key={p.id} className="hover:bg-slate-800/30">
                      <td className="px-4 py-3">
                        <p className="font-medium text-white">{p.name}</p>
                        {p.contact && <p className="text-xs text-slate-400">{p.contact}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={p.tier}
                          onChange={(e) => {
                            void updatePass(p.id, { tier: e.target.value }).then(() => {
                              void qc.invalidateQueries({
                                queryKey: queryKeys.events.passes(event.id)
                              });
                              addToast("Tier updated", "success");
                            });
                          }}
                          className={`rounded-lg border px-2 py-1 text-xs font-semibold ${tierCfg.badgeClass}`}
                        >
                          {DEFAULT_TIERS.map((t) => (
                            <option key={t.id} value={t.id} className="bg-slate-900 text-white">
                              {t.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {scan ? (
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-300">
                            In · {scan.gate}
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-slate-400">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard.writeText(url);
                              addToast("Pass link copied", "success");
                            }}
                            title="Copy pass link"
                            className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <a
                            href={buildWhatsAppShareUrl(p.name, event.name, url, p.tier)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Share via WhatsApp"
                            className="rounded-lg border border-emerald-500/30 p-1.5 text-emerald-400 hover:bg-emerald-500/10"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </a>
                          {p.contact.includes("@") && (
                            <a
                              href={buildMailtoUrl(p.contact, p.name, event.name, url, p.tier)}
                              title="Send email"
                              className="rounded-lg border border-sky-500/30 p-1.5 text-sky-400 hover:bg-sky-500/10"
                            >
                              <Mail className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              void deletePass(p.id).then(() => {
                                void qc.invalidateQueries({
                                  queryKey: queryKeys.events.passes(event.id)
                                });
                                addToast("Pass removed", "info");
                              });
                            }}
                            title="Delete pass"
                            className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmDeleteEvent}
        title="Delete Event?"
        description={`This will permanently delete "${event.name}" and all associated passes and scan records.`}
        confirmLabel="Delete Event"
        destructive
        loading={deleteEventMutation.isPending}
        onConfirm={() => deleteEventMutation.mutate()}
        onCancel={() => setConfirmDeleteEvent(false)}
      />
    </div>
  );
}

import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import QRCode from "qrcode";
import { Download, Share2, CheckCircle2, Clock, WifiOff, AlertTriangle } from "lucide-react";
import { fetchPublicPass } from "@/services/gate.service";
import { queryKeys } from "@/lib/query-client";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { getArtPreset } from "@/constants/artwork";
import { getTierConfig } from "@/constants/tiers";
import { formatDateTime } from "@/utils/format";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { useToastStore } from "@/stores/toastStore";

export function PassPage() {
  const location = useLocation();
  const online = useOnlineStatus();
  const addToast = useToastStore((s) => s.addToast);

  const token = location.hash.replace(/^#/, "").trim();
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.publicPass(token),
    queryFn: async () => {
      const res = await fetchPublicPass(token);
      if (res.found) {
        try {
          localStorage.setItem(`entrygo_cached_pass_${token}`, JSON.stringify(res));
        } catch {
          // Ignore storage quota errors
        }
      }
      return res;
    },
    enabled: token.length >= 32
  });

  const cachedData = (() => {
    if (data || !token) return null;
    try {
      const raw = localStorage.getItem(`entrygo_cached_pass_${token}`);
      return raw ? (JSON.parse(raw) as typeof data) : null;
    } catch {
      return null;
    }
  })();

  const passData = data || cachedData;
  const isStaleOffline = !online && Boolean(cachedData) && !data;

  useEffect(() => {
    if (!token || !passData?.found) return;
    void QRCode.toDataURL(window.location.href, {
      width: 320,
      margin: 2,
      color: { dark: "#090D16", light: "#FFFFFF" }
    }).then(setQrDataUrl);
  }, [token, passData?.found]);

  if (!token || token.length < 32) {
    return (
      <div className="mx-auto max-w-md py-12">
        <ErrorState
          title="No Pass Token Found"
          message="Open your unique EntryGo pass link (e.g. /p/#TOKEN) to view your digital ticket."
        />
      </div>
    );
  }

  if (isLoading && !cachedData) {
    return (
      <div className="mx-auto max-w-md py-8">
        <LoadingSkeleton className="h-[520px] w-full" />
      </div>
    );
  }

  if ((error && !cachedData) || !passData?.found || !passData.pass || !passData.event) {
    return (
      <div className="mx-auto max-w-md py-12">
        <ErrorState
          title="Pass Not Found"
          message="This pass link is invalid or the event has been removed."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const { pass, event, first_scan } = passData;
  const art = getArtPreset(event.art);
  const tierCfg = getTierConfig(pass.tier);

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement("a");
    a.href = qrDataUrl;
    a.download = `${pass.name.replace(/[^a-z0-9]/gi, "_")}_EntryGo_QR.png`;
    a.click();
    addToast("QR code downloaded", "success");
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${event.name} · EntryGo Pass`,
          url: window.location.href
        });
      } catch {
        // User cancelled share
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      addToast("Pass link copied", "success");
    }
  };

  return (
    <div className="mx-auto max-w-md py-4">
      {isStaleOffline && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/40 p-3 text-xs text-amber-200">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            Offline preview: showing cached pass. Online gate verification is still required at
            entry.
          </span>
        </div>
      )}

      <div className="overflow-hidden rounded-3xl border border-slate-700/80 bg-slate-900 shadow-2xl">
        <div className="relative h-44">
          <img src={art.fullUrl} alt={event.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />
          <span
            className={`absolute right-4 top-4 rounded-full border px-3 py-1 text-xs font-bold ${tierCfg.badgeClass}`}
          >
            {tierCfg.label}
          </span>
        </div>

        <div className="space-y-5 p-6 text-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              {event.club || "Official Event Pass"}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">{event.name}</h1>
            <p className="mt-1 text-xs text-slate-400">
              {formatDateTime(event.starts_at)} {event.venue ? `· ${event.venue}` : ""}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <p className="text-xs uppercase tracking-wider text-slate-400">Attendee</p>
            <p className="mt-0.5 font-display text-2xl font-bold text-white">{pass.name}</p>
          </div>

          {!event.qr_active ? (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-amber-200">
              <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-amber-400" />
              <p className="font-semibold">QR Admission Paused</p>
              <p className="mt-1 text-xs text-amber-300/80">
                The organiser has not activated QR scanning for this event yet.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              {qrDataUrl && (
                <div className="rounded-2xl bg-white p-3 shadow-lg">
                  <img src={qrDataUrl} alt="Entry QR Code" className="h-56 w-56" />
                </div>
              )}
              <p className="text-xs text-slate-400">
                Show this QR code at the gate. Valid for one entry only.
              </p>
            </div>
          )}

          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/50 py-2.5 text-xs">
            {first_scan ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span className="text-emerald-300">
                  Checked in at {first_scan.gate} ({formatDateTime(first_scan.scanned_at)})
                </span>
              </>
            ) : (
              <>
                <Clock className="h-4 w-4 text-sky-400" />
                <span className="text-slate-300">Ready for gate check-in</span>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleDownload}
              disabled={!qrDataUrl}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Save QR
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-500"
            >
              <Share2 className="h-4 w-4" />
              Share Pass
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

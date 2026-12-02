import { useEffect, useRef, useState, useCallback, type ChangeEvent } from "react";
import { useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import jsQR from "jsqr";
import {
  Camera,
  Flashlight,
  RefreshCw,
  Search,
  Upload,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  WifiOff,
  LogOut
} from "lucide-react";
import { gateJoinSchema, type GateJoinValues } from "@/lib/validation";
import { useGateStore } from "@/stores/gateStore";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useToastStore } from "@/stores/toastStore";
import {
  joinGate,
  scanPassAtGate,
  findAttendeeAtGate,
  admitAttendeeManually,
  fetchGateStats
} from "@/services/gate.service";
import { queryKeys } from "@/lib/query-client";
import { extractPassToken, formatTimeOnly } from "@/utils/format";
import type { ScanResult } from "@/types/application.types";

function playFeedbackSound(ok: boolean): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = ok ? "sine" : "sawtooth";
    osc.frequency.setValueAtTime(ok ? 880 : 220, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (ok ? 0.18 : 0.35));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (ok ? 0.2 : 0.36));
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function GatePage() {
  const location = useLocation();
  const online = useOnlineStatus();
  const addToast = useToastStore((s) => s.addToast);
  const { session, setSession, clearSession } = useGateStore();

  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<ScanResult | null>(null);
  const [recentScans, setRecentScans] = useState<ScanResult[]>([]);
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupResults, setLookupResults] = useState<
    Array<{
      id: string;
      name: string;
      tier: string;
      masked_contact: string;
      checked_in: boolean;
      first_scan_at: string | null;
      first_gate: string | null;
    }>
  >([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const lastScannedRef = useRef<{ token: string; time: number }>({ token: "", time: 0 });
  const scanningLockRef = useRef(false);

  const hashCode = location.hash.replace(/^#/, "").trim();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<GateJoinValues>({
    resolver: zodResolver(gateJoinSchema),
    defaultValues: {
      code: hashCode || "",
      gateName: "Gate 1"
    }
  });

  const { data: stats } = useQuery({
    queryKey: queryKeys.gate.stats(session?.code || ""),
    queryFn: () => fetchGateStats(session!.code),
    enabled: Boolean(session?.code) && online,
    refetchInterval: 5000
  });

  const handleJoin = async (values: GateJoinValues) => {
    try {
      const raw = (await joinGate(values.code)) as unknown as
        | {
            found?: boolean;
            event?: {
              id: string;
              name: string;
              club: string;
              starts_at: string;
              venue: string;
              art: number;
            };
            event_id?: string;
            name?: string;
            club?: string;
            starts_at?: string;
            venue?: string;
            art?: number;
          }
        | null;

      const event =
        raw?.event ??
        (raw?.event_id
          ? {
              id: raw.event_id,
              name: raw.name || "Event",
              club: raw.club || "",
              starts_at: raw.starts_at || "",
              venue: raw.venue || "",
              art: raw.art ?? 0
            }
          : null);

      if (!event) {
        addToast("Invalid gate code. Please check with the organiser.", "error");
        return;
      }

      setSession({
        code: values.code,
        gateName: values.gateName,
        deviceId: `dev-${Math.random().toString(36).slice(2, 8)}`,
        event
      });
      addToast(`Joined ${event.name} at ${values.gateName}`, "success");
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Failed to join gate", "error");
    }
  };

  const processToken = useCallback(
    async (rawQr: string) => {
      if (!session || scanningLockRef.current) return;
      const token = extractPassToken(rawQr);
      const now = Date.now();
      if (
        token === lastScannedRef.current.token &&
        now - lastScannedRef.current.time < 3000
      ) {
        return;
      }
      lastScannedRef.current = { token, time: now };
      scanningLockRef.current = true;

      if (!navigator.onLine) {
        const offlineRes: ScanResult = {
          verdict: "unavailable",
          message: "Offline: database verification unavailable",
          timestamp: now
        };
        setVerdict(offlineRes);
        playFeedbackSound(false);
        scanningLockRef.current = false;
        return;
      }

      try {
        const res = await scanPassAtGate(
          session.code,
          token,
          session.gateName,
          session.deviceId
        );
        const result: ScanResult = {
          verdict: res.verdict,
          name: res.name,
          tier: res.tier,
          firstScanAt: res.first_scan?.scanned_at,
          firstGate: res.first_scan?.gate,
          timestamp: Date.now()
        };
        setVerdict(result);
        setRecentScans((prev) => [result, ...prev].slice(0, 15));
        playFeedbackSound(res.verdict === "ok");
        if (navigator.vibrate) {
          navigator.vibrate(res.verdict === "ok" ? 100 : [100, 50, 100]);
        }
      } catch (err) {
        setVerdict({
          verdict: "unavailable",
          message: err instanceof Error ? err.message : "Scan failed",
          timestamp: Date.now()
        });
        playFeedbackSound(false);
      } finally {
        setTimeout(() => {
          scanningLockRef.current = false;
        }, 1200);
      }
    },
    [session]
  );

  // Camera lifecycle
  useEffect(() => {
    if (!session) return;
    let active = true;
    let rafId = 0;

    const stopCamera = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };

    const startCamera = async () => {
      setCameraError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const track = stream.getVideoTracks()[0];
        const caps = track.getCapabilities?.() as { torch?: boolean } | undefined;
        setTorchSupported(Boolean(caps?.torch));

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const BarcodeDetectorCls = (
          window as unknown as {
            BarcodeDetector?: new (opts: { formats: string[] }) => {
              detect: (src: HTMLVideoElement) => Promise<Array<{ rawValue: string }>>;
            };
          }
        ).BarcodeDetector;

        const detector = BarcodeDetectorCls
          ? new BarcodeDetectorCls({ formats: ["qr_code"] })
          : null;

        const tick = async () => {
          if (!active || !videoRef.current) return;
          if (videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
            if (detector) {
              try {
                const codes = await detector.detect(videoRef.current);
                if (codes.length > 0 && codes[0].rawValue) {
                  void processToken(codes[0].rawValue);
                }
              } catch {
                // Fallback below
              }
            } else if (canvasRef.current) {
              const canvas = canvasRef.current;
              const ctx = canvas.getContext("2d", { willReadFrequently: true });
              if (ctx) {
                canvas.width = videoRef.current.videoWidth;
                canvas.height = videoRef.current.videoHeight;
                ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const code = jsQR(imgData.data, imgData.width, imgData.height);
                if (code?.data) {
                  void processToken(code.data);
                }
              }
            }
          }
          rafId = requestAnimationFrame(() => void tick());
        };

        rafId = requestAnimationFrame(() => void tick());
      } catch (err) {
        setCameraError(
          err instanceof Error ? err.message : "Camera permission denied or unavailable."
        );
      }
    };

    void startCamera();

    return () => {
      active = false;
      stopCamera();
    };
  }, [session, facingMode, processToken]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as unknown as MediaTrackConstraintSet]
      });
      setTorchOn(next);
    } catch {
      addToast("Flashlight control not supported on this device", "warning");
    }
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height);
        if (code?.data) {
          void processToken(code.data);
        } else {
          addToast("No QR code found in image", "warning");
        }
      }
      URL.revokeObjectURL(img.src);
    };
  };

  const handleLookup = async () => {
    if (!session || !lookupQuery.trim()) return;
    try {
      const rows = await findAttendeeAtGate(session.code, lookupQuery.trim());
      setLookupResults(rows);
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Search failed", "error");
    }
  };

  const handleManualAdmit = async (passId: string) => {
    if (!session) return;
    try {
      const res = await admitAttendeeManually(
        session.code,
        passId,
        session.gateName,
        session.deviceId
      );
      setVerdict({
        verdict: res.verdict,
        name: res.name,
        tier: res.tier,
        firstScanAt: res.first_scan?.scanned_at,
        firstGate: res.first_scan?.gate,
        timestamp: Date.now()
      });
      void handleLookup();
    } catch (err) {
      addToast(err instanceof Error ? err.message : "Manual admit failed", "error");
    }
  };

  if (!session) {
    return (
      <div className="mx-auto max-w-md py-10">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-8 shadow-2xl">
          <h1 className="font-display text-3xl font-bold text-white">Join Gate Scanner</h1>
          <p className="mt-1 text-sm text-slate-400">
            Enter the 8-character event gate code from the organiser. No account required.
          </p>

          <form onSubmit={handleSubmit(handleJoin)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300" htmlFor="gate-code">
                8-Character Gate Code
              </label>
              <input
                id="gate-code"
                {...register("code")}
                placeholder="ABCD2345"
                maxLength={9}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center font-mono text-xl font-bold uppercase tracking-widest text-white focus:border-sky-500 focus:outline-none"
              />
              {errors.code && <p className="mt-1 text-xs text-rose-400">{errors.code.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300" htmlFor="gate-name">
                Gate Name
              </label>
              <input
                id="gate-name"
                {...register("gateName")}
                placeholder="Gate 1"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
            >
              {isSubmitting ? "Joining..." : "Start Scanning"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Top Gate Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
        <div>
          <p className="text-xs font-semibold uppercase text-sky-400">{session.gateName}</p>
          <h1 className="font-display text-xl font-bold text-white">{session.event.name}</h1>
        </div>
        <div className="flex items-center gap-3">
          {stats && (
            <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
              {stats.checked_in} / {stats.total} In
            </span>
          )}
          <button
            type="button"
            onClick={clearSession}
            title="Leave gate"
            className="rounded-xl border border-slate-700 p-2 text-slate-400 hover:text-rose-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!online && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/40 p-3 text-xs text-amber-200">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>Offline: Gate admission is paused until connection is restored.</span>
        </div>
      )}

      {/* Verdict Banner */}
      {verdict && (
        <div
          role="alert"
          onClick={() => setVerdict(null)}
          className={`cursor-pointer rounded-2xl border p-5 text-center shadow-xl ${
            verdict.verdict === "ok"
              ? "border-emerald-500 bg-emerald-950/90 text-emerald-100"
              : verdict.verdict === "duplicate"
              ? "border-rose-500 bg-rose-950/90 text-rose-100"
              : verdict.verdict === "inactive" || verdict.verdict === "unavailable"
              ? "border-amber-500 bg-amber-950/90 text-amber-100"
              : "border-pink-500 bg-pink-950/90 text-pink-100"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            {verdict.verdict === "ok" ? (
              <CheckCircle2 className="h-7 w-7 text-emerald-400" />
            ) : verdict.verdict === "duplicate" ? (
              <XCircle className="h-7 w-7 text-rose-400" />
            ) : (
              <AlertTriangle className="h-7 w-7 text-amber-400" />
            )}
            <span className="font-display text-2xl font-bold uppercase">
              {verdict.verdict === "ok"
                ? "ENTRY OK"
                : verdict.verdict === "duplicate"
                ? "ALREADY SCANNED"
                : verdict.verdict === "wrong_event"
                ? "WRONG EVENT"
                : verdict.verdict === "inactive"
                ? "QR PAUSED"
                : verdict.verdict === "unavailable"
                ? "UNAVAILABLE"
                : "INVALID PASS"}
            </span>
          </div>
          {verdict.name && <p className="mt-1 text-lg font-semibold">{verdict.name}</p>}
          {verdict.tier && <p className="text-xs uppercase opacity-80">{verdict.tier}</p>}
          {verdict.verdict === "duplicate" && verdict.firstScanAt && (
            <p className="mt-1 text-xs">
              First scanned at {verdict.firstGate} · {formatTimeOnly(verdict.firstScanAt)}
            </p>
          )}
          {verdict.message && <p className="mt-1 text-xs">{verdict.message}</p>}
        </div>
      )}

      {/* Camera Viewfinder */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-black">
        {cameraError ? (
          <div className="flex h-64 flex-col items-center justify-center p-6 text-center text-sm text-slate-400">
            <Camera className="mb-2 h-8 w-8 text-rose-400" />
            <p>{cameraError}</p>
          </div>
        ) : (
          <video ref={videoRef} playsInline muted className="h-72 w-full object-cover" />
        )}
        <canvas ref={canvasRef} className="hidden" />

        <div className="flex items-center justify-between bg-slate-950/90 px-4 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFacingMode((m) => (m === "environment" ? "user" : "environment"))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Switch Camera
            </button>
            {torchSupported && (
              <button
                type="button"
                onClick={() => void toggleTorch()}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${
                  torchOn
                    ? "border-amber-400 bg-amber-500/20 text-amber-300"
                    : "border-slate-700 text-slate-200"
                }`}
              >
                <Flashlight className="h-3.5 w-3.5" />
                Torch
              </button>
            )}
          </div>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200">
            <Upload className="h-3.5 w-3.5" />
            Scan Photo
            <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </label>
        </div>
      </div>

      {/* Manual Attendee Lookup */}
      <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="font-display text-lg font-bold text-white">Manual Name Lookup</h2>
        <div className="flex gap-2">
          <input
            type="search"
            value={lookupQuery}
            onChange={(e) => setLookupQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void handleLookup();
            }}
            placeholder="Search attendee name..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white"
          />
          <button
            type="button"
            onClick={() => void handleLookup()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white"
          >
            <Search className="h-4 w-4" />
            Find
          </button>
        </div>

        {lookupResults.length > 0 && (
          <div className="divide-y divide-slate-800 pt-2">
            {lookupResults.map((r) => (
              <div key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <p className="font-medium text-white">{r.name}</p>
                  <p className="text-xs text-slate-400">
                    {r.tier} {r.masked_contact ? `· ${r.masked_contact}` : ""}
                  </p>
                </div>
                {r.checked_in ? (
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs text-emerald-300">
                    In · {r.first_gate}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleManualAdmit(r.id)}
                    className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    Admit
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {recentScans.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <h3 className="mb-2 font-display text-base font-bold text-white">Recent Gate Scans</h3>
          <div className="divide-y divide-slate-800/70 text-xs">
            {recentScans.slice(0, 6).map((s, i) => (
              <div key={`${s.timestamp}-${i}`} className="flex justify-between py-2">
                <span className="font-medium text-slate-200">{s.name || "Unknown"}</span>
                <span
                  className={
                    s.verdict === "ok" ? "text-emerald-400 font-semibold" : "text-rose-400 font-semibold"
                  }
                >
                  {s.verdict.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

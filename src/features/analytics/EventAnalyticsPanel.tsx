import { useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import type { ScanRow } from "@/types/application.types";
import { formatDateTime } from "@/utils/format";

interface EventAnalyticsPanelProps {
  scans: ScanRow[];
  totalPasses: number;
}

export function EventAnalyticsPanel({ scans, totalPasses }: EventAnalyticsPanelProps) {
  const { gateData, acceptedCount, duplicateCount } = useMemo(() => {
    const byGate = new Map<string, { gate: string; accepted: number; duplicate: number }>();
    let accepted = 0;
    let duplicate = 0;

    scans.forEach((s) => {
      const gateName = s.gate || "Gate";
      const entry = byGate.get(gateName) || { gate: gateName, accepted: 0, duplicate: 0 };
      if (s.is_first) {
        entry.accepted += 1;
        accepted += 1;
      } else {
        entry.duplicate += 1;
        duplicate += 1;
      }
      byGate.set(gateName, entry);
    });

    return {
      gateData: Array.from(byGate.values()),
      acceptedCount: accepted,
      duplicateCount: duplicate
    };
  }, [scans]);

  const pct = totalPasses > 0 ? Math.round((acceptedCount / totalPasses) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs uppercase text-slate-400">Accepted Admissions</p>
          <p className="mt-1 font-display text-3xl font-bold text-emerald-400">
            {acceptedCount} / {totalPasses}
          </p>
          <p className="text-xs text-slate-400">{pct}% checked in</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs uppercase text-slate-400">Repeat Scans Blocked</p>
          <p className="mt-1 font-display text-3xl font-bold text-rose-400">{duplicateCount}</p>
          <p className="text-xs text-slate-400">Atomic duplicate rejections</p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs uppercase text-slate-400">Active Gates</p>
          <p className="mt-1 font-display text-3xl font-bold text-sky-400">{gateData.length}</p>
          <p className="text-xs text-slate-400">Reporting scan activity</p>
        </div>
      </div>

      {gateData.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h3 className="mb-4 font-display text-lg font-bold text-white">
            Gate-Wise Admission Breakdown
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gateData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="gate" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "12px",
                    color: "#f8fafc"
                  }}
                />
                <Bar dataKey="accepted" name="Accepted" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="duplicate" name="Blocked" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
        <h3 className="mb-3 font-display text-lg font-bold text-white">Recent Scan Activity</h3>
        {!scans.length ? (
          <p className="text-sm text-slate-400">No scans recorded yet.</p>
        ) : (
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
            {scans.slice(0, 30).map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 font-bold ${
                      s.is_first
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-rose-500/15 text-rose-300"
                    }`}
                  >
                    {s.is_first ? "ADMITTED" : "DUPLICATE"}
                  </span>
                  <span className="font-medium text-slate-200">{s.gate}</span>
                </div>
                <span className="text-slate-400">{formatDateTime(s.scanned_at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

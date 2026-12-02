import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus, Calendar, Ticket, CheckCircle2, Search, MapPin } from "lucide-react";
import { fetchOrganiserEvents } from "@/services/events.service";
import { queryKeys } from "@/lib/query-client";
import { getArtPreset } from "@/constants/artwork";
import { formatDateTime } from "@/utils/format";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";

export function DashboardPage() {
  const [search, setSearch] = useState("");
  const { data: events, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.events.all,
    queryFn: fetchOrganiserEvents
  });

  const stats = useMemo(() => {
    const list = events || [];
    const totalEvents = list.length;
    const activeEvents = list.filter((e) => e.qr_active).length;
    const totalPasses = list.reduce((sum, e) => sum + e.total_passes, 0);
    const checkedIn = list.reduce((sum, e) => sum + e.checked_in, 0);
    const pending = Math.max(0, totalPasses - checkedIn);
    const rate = totalPasses > 0 ? Math.round((checkedIn / totalPasses) * 100) : 0;
    return { totalEvents, activeEvents, totalPasses, checkedIn, pending, rate };
  }, [events]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return events || [];
    return (events || []).filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.club.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q)
    );
  }, [events, search]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-24 w-full" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <LoadingSkeleton className="h-28" />
          <LoadingSkeleton className="h-28" />
          <LoadingSkeleton className="h-28" />
          <LoadingSkeleton className="h-28" />
        </div>
        <LoadingSkeleton className="h-64 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "Failed to load events"}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Organiser Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">
            Manage club events, generate QR passes, and monitor live gate check-ins.
          </p>
        </div>
        <Link
          to="/events/new"
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
        >
          <Plus className="h-4 w-4" />
          Create Event
        </Link>
      </div>

      {/* Real Database KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Total Events</span>
            <Calendar className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-white">{stats.totalEvents}</p>
          <p className="mt-1 text-xs text-slate-400">{stats.activeEvents} QR active</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Generated Passes</span>
            <Ticket className="h-4 w-4 text-indigo-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-white">{stats.totalPasses}</p>
          <p className="mt-1 text-xs text-slate-400">Registered attendees</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Checked In</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-400">
            {stats.checkedIn}
          </p>
          <p className="mt-1 text-xs text-slate-400">{stats.rate}% attendance rate</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span>Pending Entry</span>
            <Ticket className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-amber-300">{stats.pending}</p>
          <p className="mt-1 text-xs text-slate-400">Awaiting gate scan</p>
        </div>
      </div>

      {/* Event Search & List */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="font-display text-xl font-semibold text-white">
            Your Events ({filtered.length})
          </h2>
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events, clubs, venues..."
              aria-label="Search events"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>
        </div>

        {!filtered.length ? (
          <EmptyState
            icon={<Calendar className="h-6 w-6" />}
            title={search ? "No matching events" : "No events created yet"}
            description={
              search
                ? "Try a different search term."
                : "Create your first club event, fest, or concert to start issuing QR passes."
            }
            action={
              !search && (
                <Link
                  to="/events/new"
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-500"
                >
                  <Plus className="h-4 w-4" />
                  Create First Event
                </Link>
              )
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((ev) => {
              const art = getArtPreset(ev.art);
              const pct = ev.total_passes
                ? Math.min(100, Math.round((ev.checked_in / ev.total_passes) * 100))
                : 0;
              return (
                <Link
                  key={ev.id}
                  to={`/events/${ev.id}`}
                  className="group overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 transition hover:border-sky-500/40"
                >
                  <div className="relative h-36 overflow-hidden">
                    <img
                      src={art.thumbUrl}
                      alt={ev.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span
                      className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        ev.qr_active
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {ev.qr_active ? "QR ACTIVE" : "QR PAUSED"}
                    </span>
                  </div>
                  <div className="space-y-3 p-5">
                    <div>
                      <h3 className="font-display text-xl font-bold text-white group-hover:text-sky-300">
                        {ev.name}
                      </h3>
                      {ev.club && <p className="text-xs font-medium text-sky-400">{ev.club}</p>}
                    </div>
                    <div className="space-y-1 text-xs text-slate-400">
                      <p>{formatDateTime(ev.starts_at)}</p>
                      {ev.venue && (
                        <p className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {ev.venue}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Checked in</span>
                        <span className="font-semibold text-white">
                          {ev.checked_in} / {ev.total_passes} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

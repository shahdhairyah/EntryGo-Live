import { useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { eventFormSchema, type EventFormValues } from "@/lib/validation";
import { createEvent, fetchEventById, updateEvent } from "@/services/events.service";
import { queryKeys } from "@/lib/query-client";
import { ART_PRESETS, getArtPreset } from "@/constants/artwork";
import { useToastStore } from "@/stores/toastStore";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";

function toLocalInputValue(iso?: string): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 86400000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function EventFormPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const isEdit = Boolean(eventId);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const addToast = useToastStore((s) => s.addToast);

  const { data: existing, isLoading } = useQuery({
    queryKey: queryKeys.events.detail(eventId || ""),
    queryFn: () => fetchEventById(eventId!),
    enabled: isEdit
  });

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors }
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      name: "",
      club: "",
      starts_at: toLocalInputValue(),
      venue: "",
      art: 0,
      qr_active: true,
      qr_auto_hours: 0
    }
  });

  useEffect(() => {
    if (existing) {
      reset({
        name: existing.name,
        club: existing.club,
        starts_at: toLocalInputValue(existing.starts_at),
        venue: existing.venue,
        art: existing.art,
        qr_active: existing.qr_active,
        qr_auto_hours: existing.qr_auto_hours
      });
    }
  }, [existing, reset]);

  const mutation = useMutation({
    mutationFn: (values: EventFormValues) =>
      isEdit ? updateEvent(eventId!, values) : createEvent(values),
    onSuccess: (saved) => {
      void qc.invalidateQueries({ queryKey: queryKeys.events.all });
      if (isEdit) {
        void qc.invalidateQueries({ queryKey: queryKeys.events.detail(saved.id) });
      }
      addToast(isEdit ? "Event updated" : "Event created", "success");
      navigate(`/events/${saved.id}`);
    },
    onError: (err) => {
      addToast(err instanceof Error ? err.message : "Failed to save event", "error");
    }
  });

  const watchedArt = watch("art");
  const watchedName = watch("name");
  const watchedClub = watch("club");
  const watchedVenue = watch("venue");
  const selectedPreset = getArtPreset(watchedArt);

  if (isEdit && isLoading) {
    return <LoadingSkeleton className="h-96 w-full" />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to={isEdit ? `/events/${eventId}` : "/dashboard"}
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </Link>

      <div className="grid gap-8 lg:grid-cols-5">
        <form
          onSubmit={handleSubmit((vals) => mutation.mutate(vals))}
          className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-3"
        >
          <h1 className="font-display text-2xl font-bold text-white">
            {isEdit ? "Edit Event" : "Create New Event"}
          </h1>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300" htmlFor="ev-name">
              Event Name *
            </label>
            <input
              id="ev-name"
              {...register("name")}
              placeholder="e.g. HackNova 2026"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300" htmlFor="ev-club">
              Organizing Club / Host
            </label>
            <input
              id="ev-club"
              {...register("club")}
              placeholder="e.g. Robotics & Computing Club"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300" htmlFor="ev-date">
                Date &amp; Time *
              </label>
              <input
                id="ev-date"
                type="datetime-local"
                {...register("starts_at")}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
              {errors.starts_at && (
                <p className="mt-1 text-xs text-rose-400">{errors.starts_at.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300" htmlFor="ev-venue">
                Venue
              </label>
              <input
                id="ev-venue"
                {...register("venue")}
                placeholder="e.g. Main Auditorium"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-medium text-slate-300">Poster Artwork</span>
            <div className="grid grid-cols-3 gap-2.5">
              {ART_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setValue("art", preset.id)}
                  className={`overflow-hidden rounded-xl border text-left transition ${
                    watchedArt === preset.id
                      ? "border-sky-400 ring-2 ring-sky-400/30"
                      : "border-slate-800 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={preset.thumbUrl}
                    alt={preset.name}
                    className="h-16 w-full object-cover"
                  />
                  <span className="block bg-slate-950 px-2 py-1 text-[11px] font-medium text-slate-200">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <div>
              <p className="text-sm font-medium text-white">QR Admission Active</p>
              <p className="text-xs text-slate-400">
                Allow gate scanners to admit passes for this event.
              </p>
            </div>
            <input
              type="checkbox"
              {...register("qr_active")}
              className="h-5 w-5 accent-sky-500"
            />
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {mutation.isPending ? "Saving..." : isEdit ? "Save Changes" : "Create Event"}
          </button>
        </form>

        {/* Live Poster Preview */}
        <div className="space-y-3 lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Live Pass Preview
          </p>
          <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-xl">
            <img
              src={selectedPreset.fullUrl}
              alt={selectedPreset.name}
              className="h-48 w-full object-cover"
            />
            <div className="space-y-2 p-5">
              <h2 className="font-display text-2xl font-bold text-white">
                {watchedName || "Event Title Preview"}
              </h2>
              <p className="text-sm font-medium text-sky-400">
                {watchedClub || "Organizing Club"}
              </p>
              <p className="text-xs text-slate-400">{watchedVenue || "Venue Location"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

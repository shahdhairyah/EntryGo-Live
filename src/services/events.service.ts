import { getSupabaseClient } from "@/lib/supabase";
import type { EventFormValues } from "@/lib/validation";
import type { EventRow, EventWithCounts, ScanRow } from "@/types/application.types";

export async function fetchOrganiserEvents(): Promise<EventWithCounts[]> {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("gp_events")
    .select("*, gp_passes(count), gp_scans(count)")
    .eq("gp_scans.is_first", true)
    .order("starts_at", { ascending: false });

  if (error) throw error;

  return (data || []).map((row) => {
    const passesCount = (row.gp_passes as unknown as Array<{ count: number }>)?.[0]?.count ?? 0;
    const scansCount = (row.gp_scans as unknown as Array<{ count: number }>)?.[0]?.count ?? 0;
    return {
      id: row.id,
      owner_id: row.owner_id,
      name: row.name,
      club: row.club,
      starts_at: row.starts_at,
      venue: row.venue,
      art: row.art,
      gate_code: row.gate_code,
      qr_active: row.qr_active,
      qr_auto_hours: row.qr_auto_hours,
      created_at: row.created_at,
      total_passes: passesCount,
      checked_in: scansCount
    };
  });
}

export async function fetchEventById(eventId: string): Promise<EventRow> {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("gp_events")
    .select("*")
    .eq("id", eventId)
    .single();

  if (error) throw error;
  return data;
}

export async function createEvent(values: EventFormValues): Promise<EventRow> {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("gp_events")
    .insert({
      name: values.name,
      club: values.club,
      starts_at: new Date(values.starts_at).toISOString(),
      venue: values.venue,
      art: values.art,
      qr_active: values.qr_active,
      qr_auto_hours: values.qr_auto_hours
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateEvent(eventId: string, values: Partial<EventFormValues>): Promise<EventRow> {
  const sb = getSupabaseClient();
  const payload = {
    ...values,
    ...(values.starts_at ? { starts_at: new Date(values.starts_at).toISOString() } : {})
  };

  const { data, error } = await sb
    .from("gp_events")
    .update(payload)
    .eq("id", eventId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteEvent(eventId: string): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb.from("gp_events").delete().eq("id", eventId);
  if (error) throw error;
}

export async function rotateGateCode(eventId: string): Promise<string> {
  const sb = getSupabaseClient();
  const { data, error } = await sb.rpc("gp_rotate_code", { p_event: eventId });
  if (error) throw error;
  return data;
}

export async function fetchEventScans(eventId: string): Promise<ScanRow[]> {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("gp_scans")
    .select("*")
    .eq("event_id", eventId)
    .order("scanned_at", { ascending: false })
    .limit(500);

  if (error) throw error;
  return data || [];
}

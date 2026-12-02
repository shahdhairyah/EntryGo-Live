import { getSupabaseClient } from "@/lib/supabase";
import type { PassRow } from "@/types/application.types";

export async function fetchEventPasses(eventId: string): Promise<PassRow[]> {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("gp_passes")
    .select("*")
    .eq("event_id", eventId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export interface BatchInsertResult {
  inserted: PassRow[];
  failedBatches: number;
}

export async function batchCreatePasses(
  eventId: string,
  attendees: Array<{ name: string; contact: string; tier: string }>,
  onProgress?: (completed: number, total: number) => void
): Promise<BatchInsertResult> {
  const sb = getSupabaseClient();
  const CHUNK_SIZE = 200;
  const inserted: PassRow[] = [];
  let failedBatches = 0;

  for (let i = 0; i < attendees.length; i += CHUNK_SIZE) {
    const chunk = attendees.slice(i, i + CHUNK_SIZE).map((a) => ({
      event_id: eventId,
      name: a.name.trim(),
      contact: a.contact.trim(),
      tier: a.tier.trim() || "Standard"
    }));

    const { data, error } = await sb.from("gp_passes").insert(chunk).select("*");
    if (error) {
      failedBatches += 1;
    } else if (data) {
      inserted.push(...data);
    }

    onProgress?.(Math.min(i + CHUNK_SIZE, attendees.length), attendees.length);
  }

  return { inserted, failedBatches };
}

export async function updatePass(
  passId: string,
  updates: { name?: string; contact?: string; tier?: string }
): Promise<PassRow> {
  const sb = getSupabaseClient();
  const { data, error } = await sb
    .from("gp_passes")
    .update(updates)
    .eq("id", passId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deletePass(passId: string): Promise<void> {
  const sb = getSupabaseClient();
  const { error } = await sb.from("gp_passes").delete().eq("id", passId);
  if (error) throw error;
}

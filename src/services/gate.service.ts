import { getSupabaseClient } from "@/lib/supabase";
import type { Database } from "@/types/database.types";

type PublicPassResponse = Database["public"]["Functions"]["gp_pass"]["Returns"];
type GateJoinResponse = Database["public"]["Functions"]["gp_gate_join"]["Returns"];
type ScanResponse = Database["public"]["Functions"]["gp_scan"]["Returns"];
type GateFindResponse = Database["public"]["Functions"]["gp_gate_find"]["Returns"];
type GateStatsResponse = Database["public"]["Functions"]["gp_gate_stats"]["Returns"];

export async function fetchPublicPass(token: string): Promise<PublicPassResponse> {
  const sb = getSupabaseClient();
  const { data, error } = await sb.rpc("gp_pass", { p_token: token });
  if (error) throw error;
  return data;
}

export async function joinGate(code: string): Promise<GateJoinResponse> {
  const sb = getSupabaseClient();
  const { data, error } = await sb.rpc("gp_gate_join", { p_code: code });
  if (error) throw error;
  return data;
}

export async function scanPassAtGate(
  code: string,
  token: string,
  gate: string,
  device: string
): Promise<ScanResponse> {
  if (!navigator.onLine) {
    throw new Error("Offline: admission requires a live database connection.");
  }
  const sb = getSupabaseClient();
  const { data, error } = await sb.rpc("gp_scan", {
    p_code: code,
    p_token: token,
    p_gate: gate,
    p_device: device
  });
  if (error) throw error;
  return data;
}

export async function findAttendeeAtGate(
  code: string,
  query: string
): Promise<GateFindResponse> {
  const sb = getSupabaseClient();
  const { data, error } = await sb.rpc("gp_gate_find", {
    p_code: code,
    p_query: query
  });
  if (error) throw error;
  return data || [];
}

export async function admitAttendeeManually(
  code: string,
  passId: string,
  gate: string,
  device: string
): Promise<ScanResponse> {
  if (!navigator.onLine) {
    throw new Error("Offline: admission requires a live database connection.");
  }
  const sb = getSupabaseClient();
  const { data, error } = await sb.rpc("gp_gate_admit", {
    p_code: code,
    p_pass: passId,
    p_gate: gate,
    p_device: device
  });
  if (error) throw error;
  return data;
}

export async function fetchGateStats(code: string): Promise<GateStatsResponse> {
  const sb = getSupabaseClient();
  const { data, error } = await sb.rpc("gp_gate_stats", { p_code: code });
  if (error) throw error;
  return data;
}

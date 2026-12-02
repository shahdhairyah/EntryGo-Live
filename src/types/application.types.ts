import type { Database } from "./database.types";

export type EventRow = Database["public"]["Tables"]["gp_events"]["Row"];
export type PassRow = Database["public"]["Tables"]["gp_passes"]["Row"];
export type ScanRow = Database["public"]["Tables"]["gp_scans"]["Row"];

export type EventWithCounts = EventRow & {
  total_passes: number;
  checked_in: number;
};

export type ScanVerdict =
  | "ok"
  | "duplicate"
  | "invalid"
  | "wrong_event"
  | "inactive"
  | "bad_code"
  | "unavailable"
  | "loading";

export interface ScanResult {
  verdict: ScanVerdict;
  name?: string;
  tier?: string;
  firstScanAt?: string | null;
  firstGate?: string | null;
  message?: string;
  timestamp: number;
}

export interface GateSession {
  code: string;
  gateName: string;
  deviceId: string;
  event: {
    id: string;
    name: string;
    club: string;
    starts_at: string;
    venue: string;
    art: number;
  };
}

export interface CsvAttendeeRow {
  name: string;
  contact: string;
  tier: string;
  rowIndex: number;
  error?: string;
  isDuplicate?: boolean;
}

export interface ParsedCsvResult {
  validRows: CsvAttendeeRow[];
  invalidRows: CsvAttendeeRow[];
  duplicateRows: CsvAttendeeRow[];
  headers: string[];
}

export interface ArtPreset {
  id: number;
  name: string;
  fullUrl: string;
  thumbUrl: string;
}

export interface TierConfig {
  id: string;
  label: string;
  badgeClass: string;
  accentHex: string;
}

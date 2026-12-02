export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      gp_events: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          club: string;
          starts_at: string;
          venue: string;
          art: number;
          gate_code: string;
          qr_active: boolean;
          qr_auto_hours: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          owner_id?: string;
          name: string;
          club?: string;
          starts_at: string;
          venue?: string;
          art?: number;
          gate_code?: string;
          qr_active?: boolean;
          qr_auto_hours?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          club?: string;
          starts_at?: string;
          venue?: string;
          art?: number;
          gate_code?: string;
          qr_active?: boolean;
          qr_auto_hours?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      gp_passes: {
        Row: {
          id: string;
          event_id: string;
          token: string;
          name: string;
          contact: string;
          tier: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          token?: string;
          name: string;
          contact?: string;
          tier?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          token?: string;
          name?: string;
          contact?: string;
          tier?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gp_passes_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "gp_events";
            referencedColumns: ["id"];
          }
        ];
      };
      gp_scans: {
        Row: {
          id: number;
          event_id: string;
          pass_id: string;
          is_first: boolean;
          gate: string;
          device: string;
          scanned_at: string;
        };
        Insert: {
          id?: number;
          event_id: string;
          pass_id: string;
          is_first: boolean;
          gate?: string;
          device?: string;
          scanned_at?: string;
        };
        Update: {
          id?: number;
          event_id?: string;
          pass_id?: string;
          is_first?: boolean;
          gate?: string;
          device?: string;
          scanned_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gp_scans_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "gp_events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "gp_scans_pass_id_fkey";
            columns: ["pass_id"];
            isOneToOne: false;
            referencedRelation: "gp_passes";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      gp_pass: {
        Args: { p_token: string };
        Returns: {
          found: boolean;
          pass?: {
            id: string;
            name: string;
            tier: string;
          };
          event?: {
            id: string;
            name: string;
            club: string;
            starts_at: string;
            venue: string;
            art: number;
            qr_active: boolean;
            qr_auto_hours: number;
          };
          first_scan?: {
            scanned_at: string;
            gate: string;
          } | null;
        };
      };
      gp_gate_join: {
        Args: { p_code: string };
        Returns: {
          found: boolean;
          event?: {
            id: string;
            name: string;
            club: string;
            starts_at: string;
            venue: string;
            art: number;
          };
          stats?: {
            total: number;
            checked_in: number;
          };
        };
      };
      gp_scan: {
        Args: {
          p_code: string;
          p_token: string;
          p_gate?: string;
          p_device?: string;
        };
        Returns: {
          verdict: "ok" | "duplicate" | "invalid" | "wrong_event" | "inactive" | "bad_code";
          name?: string;
          tier?: string;
          first_scan?: {
            scanned_at: string;
            gate: string;
          } | null;
        };
      };
      gp_gate_find: {
        Args: { p_code: string; p_query: string };
        Returns: Array<{
          id: string;
          name: string;
          tier: string;
          masked_contact: string;
          checked_in: boolean;
          first_scan_at: string | null;
          first_gate: string | null;
        }>;
      };
      gp_gate_admit: {
        Args: {
          p_code: string;
          p_pass: string;
          p_gate?: string;
          p_device?: string;
        };
        Returns: {
          verdict: "ok" | "duplicate" | "invalid" | "wrong_event" | "inactive" | "bad_code";
          name?: string;
          tier?: string;
          first_scan?: {
            scanned_at: string;
            gate: string;
          } | null;
        };
      };
      gp_gate_stats: {
        Args: { p_code: string };
        Returns: {
          total: number;
          checked_in: number;
        };
      };
      gp_rotate_code: {
        Args: { p_event: string };
        Returns: string;
      };
    };
  };
}

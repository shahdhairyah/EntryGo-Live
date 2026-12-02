import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabase";
import { queryKeys } from "@/lib/query-client";

export function useRealtimeScans(eventId: string | undefined): void {
  const qc = useQueryClient();

  useEffect(() => {
    if (!eventId) return;
    const sb = getSupabaseClient();

    const channel = sb
      .channel(`gp-scans-${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "gp_scans",
          filter: `event_id=eq.${eventId}`
        },
        () => {
          void qc.invalidateQueries({ queryKey: queryKeys.events.scans(eventId) });
          void qc.invalidateQueries({ queryKey: queryKeys.events.all });
        }
      )
      .subscribe();

    return () => {
      void sb.removeChannel(channel);
    };
  }, [eventId, qc]);
}

import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      retry: 1,
      refetchOnWindowFocus: false
    },
    mutations: {
      retry: 0
    }
  }
});

export const queryKeys = {
  events: {
    all: ["events"] as const,
    detail: (eventId: string) => ["events", eventId] as const,
    passes: (eventId: string) => ["events", eventId, "passes"] as const,
    scans: (eventId: string) => ["events", eventId, "scans"] as const
  },
  publicPass: (token: string) => ["public-pass", token] as const,
  gate: {
    stats: (code: string) => ["gate", code, "stats"] as const
  }
};

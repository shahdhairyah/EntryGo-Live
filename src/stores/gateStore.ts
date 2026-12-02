import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GateSession } from "@/types/application.types";

interface GateState {
  session: GateSession | null;
  setSession: (session: GateSession | null) => void;
  clearSession: () => void;
}

export const useGateStore = create<GateState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null })
    }),
    {
      name: "entrygo-gate-session"
    }
  )
);

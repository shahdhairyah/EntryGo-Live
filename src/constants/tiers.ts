import type { TierConfig } from "@/types/application.types";

export const DEFAULT_TIERS: TierConfig[] = [
  {
    id: "Standard",
    label: "Standard",
    badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    accentHex: "#38BDF8"
  },
  {
    id: "VIP",
    label: "VIP",
    badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    accentHex: "#F59E0B"
  },
  {
    id: "Backstage",
    label: "Backstage",
    badgeClass: "bg-pink-500/15 text-pink-300 border-pink-500/30",
    accentHex: "#EC4899"
  },
  {
    id: "Volunteer",
    label: "Volunteer",
    badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    accentHex: "#10B981"
  }
];

export function getTierConfig(tier?: string): TierConfig {
  const normalized = (tier || "Standard").trim();
  const found = DEFAULT_TIERS.find((t) => t.id.toLowerCase() === normalized.toLowerCase());
  if (found) return found;
  return {
    id: normalized,
    label: normalized,
    badgeClass: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
    accentHex: "#818CF8"
  };
}

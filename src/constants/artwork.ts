import type { ArtPreset } from "@/types/application.types";

export const ART_PRESETS: ArtPreset[] = [
  { id: 0, name: "Crowd", fullUrl: "/art/crowd.jpg", thumbUrl: "/art/thumb/crowd.jpg" },
  { id: 1, name: "DJ Night", fullUrl: "/art/dj.jpg", thumbUrl: "/art/thumb/dj.jpg" },
  { id: 2, name: "Live Band", fullUrl: "/art/band.jpg", thumbUrl: "/art/thumb/band.jpg" },
  { id: 3, name: "Dance", fullUrl: "/art/dance.jpg", thumbUrl: "/art/thumb/dance.jpg" },
  { id: 4, name: "Hackathon", fullUrl: "/art/hack.jpg", thumbUrl: "/art/thumb/hack.jpg" },
  { id: 5, name: "Open Mic", fullUrl: "/art/mic.jpg", thumbUrl: "/art/thumb/mic.jpg" }
];

export function getArtPreset(artIndex: number): ArtPreset {
  return ART_PRESETS[artIndex] ?? ART_PRESETS[0];
}

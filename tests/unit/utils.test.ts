import { describe, it, expect } from "vitest";
import {
  maskContact,
  extractPassToken,
  buildPassUrl,
  sanitizeCsvCell,
  buildWhatsAppShareUrl
} from "@/utils/format";

describe("format utilities", () => {
  it("masks email addresses without exposing local part", () => {
    expect(maskContact("aarav.patel@gmail.com")).toBe("aa•••@gmail.com");
  });

  it("masks phone numbers to last 4 digits", () => {
    expect(maskContact("+91 98765 43210")).toBe("•••3210");
  });

  it("extracts 32+ char token from pass URL", () => {
    const token = "ABCDEFGHIJKLMNOPQRSTUVWXYZ123456";
    expect(extractPassToken(`https://entrygo.live/p/#${token}`)).toBe(token);
  });

  it("builds canonical pass URL", () => {
    expect(buildPassUrl("TOKEN123", "https://entrygo.live")).toBe(
      "https://entrygo.live/p/#TOKEN123"
    );
  });

  it("sanitizes CSV formula injection", () => {
    expect(sanitizeCsvCell("=cmd|' /C calc'!A0")).toBe("'=cmd|' /C calc'!A0");
    expect(sanitizeCsvCell("+123456")).toBe("'+123456");
    expect(sanitizeCsvCell("Normal Name")).toBe("Normal Name");
  });

  it("builds WhatsApp share URL", () => {
    const url = buildWhatsAppShareUrl("Aarav", "TechFest", "https://entrygo.live/p/#ABC", "VIP");
    expect(url).toContain("https://wa.me/?text=");
    expect(url).toContain("Aarav");
  });
});

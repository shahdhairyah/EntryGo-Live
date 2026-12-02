import { z } from "zod";

export const eventFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Event name is required")
    .max(80, "Event name must be 80 characters or less"),
  club: z.string().trim().max(80, "Club name must be 80 characters or less"),
  starts_at: z.string().min(1, "Date and time are required"),
  venue: z.string().trim().max(120, "Venue must be 120 characters or less"),
  art: z.number().int().min(0).max(5),
  qr_active: z.boolean(),
  qr_auto_hours: z.number().min(0).max(72)
});

export type EventFormValues = z.infer<typeof eventFormSchema>;

export const attendeeFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Attendee name is required")
    .max(120, "Name must be 120 characters or less"),
  contact: z.string().trim().max(160, "Contact must be 160 characters or less").default(""),
  tier: z.string().trim().min(1, "Tier is required").max(40).default("Standard")
});

export type AttendeeFormValues = z.infer<typeof attendeeFormSchema>;

export const gateJoinSchema = z.object({
  code: z
    .string()
    .trim()
    .transform((val) => val.replace(/[^a-zA-Z0-9]/g, "").toUpperCase())
    .refine((val) => val.length === 8, "Gate code must be 8 characters"),
  gateName: z.string().trim().min(1, "Gate name is required").max(40)
});

export type GateJoinValues = z.infer<typeof gateJoinSchema>;

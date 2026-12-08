import { z } from "zod";

/** Options from the old site's "What Treatment Are You Interested In?" dropdown, plus T Veneers®. */
export const bookingServices = [
  "Single Implant",
  "Full-mouth Implant",
  "T Veneers® - Cosmetic Dentistry",
  "Vietnam Dental Tourism",
  "Other",
] as const;

const today = () => new Date(new Date().toDateString());

export const bookingSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s().-]{8,20}$/, "Please enter a valid phone number, including country code"),
  email: z.union([z.literal(""), z.string().trim().email("Please enter a valid email")]).optional(),
  service: z.enum(bookingServices, { message: "Please choose a treatment" }),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date")
    .refine((v) => new Date(v) >= today(), "Please choose a date from today onwards"),
  message: z.string().trim().max(1000).optional(),
  // Anti-spam
  company: z.string().max(0).optional(), // honeypot: must stay empty
  startedAt: z.coerce.number(), // ms timestamp when the form was rendered
  turnstileToken: z.string().optional(),
  // Attribution
  page: z.string().max(300).optional(),
  utm: z.record(z.string(), z.string().max(200)).optional(),
});

export type BookingInput = z.infer<typeof bookingSchema>;

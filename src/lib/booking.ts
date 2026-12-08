// zod/mini keeps the client bundle small (the same schema runs in the browser and in /api/book)
import * as z from "zod/mini";

/** Options from the old site's "What Treatment Are You Interested In?" dropdown, plus T Veneers®. */
export const bookingServices = [
  "Single Implant",
  "Full-mouth Implant",
  "T Veneers® - Cosmetic Dentistry",
  "Vietnam Dental Tourism",
  "Other",
] as const;

const startOfToday = () => new Date(new Date().toDateString());

export const bookingSchema = z.object({
  name: z.string().check(z.trim(), z.minLength(2, "Please enter your full name"), z.maxLength(80)),
  phone: z
    .string()
    .check(z.trim(), z.regex(/^\+?[\d\s().-]{8,20}$/, "Please enter a valid phone number, including country code")),
  email: z.optional(z.union([z.literal(""), z.email("Please enter a valid email")])),
  service: z.enum(bookingServices, "Please choose a treatment"),
  preferredDate: z
    .string()
    .check(
      z.regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date"),
      z.refine((v) => new Date(v) >= startOfToday(), "Please choose a date from today onwards"),
    ),
  message: z.optional(z.string().check(z.trim(), z.maxLength(1000))),
  // Anti-spam
  company: z.optional(z.string().check(z.maxLength(0))), // honeypot: must stay empty
  startedAt: z.number(), // ms timestamp when the form was rendered
  turnstileToken: z.optional(z.string()),
  // Attribution
  page: z.optional(z.string().check(z.maxLength(300))),
  utm: z.optional(z.record(z.string(), z.string().check(z.maxLength(200)))),
});

export type BookingInput = z.infer<typeof bookingSchema>;

/** { field: "first error message" } from a failed parse. */
export function fieldErrors(error: z.core.$ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

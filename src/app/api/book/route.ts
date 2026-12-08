import { NextResponse, type NextRequest } from "next/server";
import { bookingSchema, fieldErrors, type BookingInput } from "@/lib/booking";

export const runtime = "nodejs";

const MIN_FILL_MS = 3000; // humans take longer than 3 s to fill the form
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const hits = new Map<string, number[]>(); // per serverless instance; Turnstile covers distributed abuse

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT.max;
}

async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not enabled
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

const esc = (s = "") => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function sendEmail(b: BookingInput) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.BOOKING_EMAIL_TO;
  const from = process.env.BOOKING_EMAIL_FROM;
  if (!key || !to || !from) return "skipped" as const;
  const rows: [string, string | undefined][] = [
    ["Name", b.name],
    ["Phone", b.phone],
    ["Email", b.email],
    ["Treatment", b.service],
    ["Preferred date", b.preferredDate],
    ["Message", b.message],
    ["Page", b.page],
    ["UTM", b.utm ? Object.entries(b.utm).map(([k, v]) => `${k}=${v}`).join(", ") : undefined],
  ];
  const html = `<h2>New consultation request</h2><table cellpadding="6">${rows
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v)}</td></tr>`)
    .join("")}</table>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: to.split(",").map((s) => s.trim()),
      reply_to: b.email || undefined,
      subject: `Booking: ${b.name} – ${b.service} – ${b.preferredDate}`,
      html,
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return "sent" as const;
}

async function appendToSheet(b: BookingInput) {
  const url = process.env.GOOGLE_SHEET_WEBHOOK_URL;
  if (!url) return "skipped" as const;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      secret: process.env.GOOGLE_SHEET_WEBHOOK_SECRET,
      submittedAt: new Date().toISOString(),
      name: b.name,
      phone: b.phone,
      email: b.email ?? "",
      service: b.service,
      preferredDate: b.preferredDate,
      message: b.message ?? "",
      page: b.page ?? "",
      utm: b.utm ? JSON.stringify(b.utm) : "",
    }),
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`Sheet webhook ${res.status}`);
  return "sent" as const;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please check the form", fields: fieldErrors(parsed.error) },
      { status: 422 },
    );
  }
  const b = parsed.data;

  // Spam checks. Bots get a fake success so they don't retry.
  const tooFast = Date.now() - b.startedAt < MIN_FILL_MS;
  if (b.company || tooFast) return NextResponse.json({ ok: true });
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Too many requests. Please call or WhatsApp us." }, { status: 429 });
  }
  if (!(await verifyTurnstile(b.turnstileToken, ip))) {
    return NextResponse.json({ ok: false, error: "Spam check failed. Please try again." }, { status: 400 });
  }

  const [email, sheet] = await Promise.allSettled([sendEmail(b), appendToSheet(b)]);
  const delivered = [email, sheet].some((r) => r.status === "fulfilled" && r.value === "sent");
  const nothingConfigured = [email, sheet].every((r) => r.status === "fulfilled" && r.value === "skipped");

  [email, sheet].forEach((r) => r.status === "rejected" && console.error("[booking]", r.reason));

  if (nothingConfigured) {
    console.warn("[booking] No email or Google Sheet configured. Submission:", { ...b, utm: undefined });
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json({ ok: false, error: "Booking is temporarily unavailable. Please call or WhatsApp us." }, { status: 503 });
    }
    return NextResponse.json({ ok: true });
  }
  if (!delivered) {
    return NextResponse.json({ ok: false, error: "We could not send your request. Please call or WhatsApp us." }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

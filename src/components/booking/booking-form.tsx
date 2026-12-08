"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { Loader2 } from "lucide-react";
import { bookingSchema, bookingServices, fieldErrors } from "@/lib/booking";
import { trackConversion } from "@/lib/analytics";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Errors = Partial<Record<"name" | "phone" | "email" | "service" | "preferredDate" | "message" | "form", string>>;

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function readUtm(): Record<string, string> | undefined {
  const p = new URLSearchParams(window.location.search);
  const utm = Object.fromEntries([...p.entries()].filter(([k]) => k.startsWith("utm_") || k === "gclid" || k === "fbclid"));
  return Object.keys(utm).length ? utm : undefined;
}

export function BookingForm({ defaultService, dark = false, idPrefix = "book" }: { defaultService?: string; dark?: boolean; idPrefix?: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const startedAt = useRef<number>(0);
  const [minDate, setMinDate] = useState<string>();

  useEffect(() => {
    startedAt.current = Date.now();
    setMinDate(todayISO());
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      service: String(fd.get("service") ?? ""),
      preferredDate: String(fd.get("preferredDate") ?? ""),
      message: String(fd.get("message") ?? ""),
      company: String(fd.get("company") ?? ""),
      startedAt: startedAt.current,
      turnstileToken: String(fd.get("cf-turnstile-response") ?? "") || undefined,
      page: window.location.pathname,
      utm: readUtm(),
    };

    const parsed = bookingSchema.safeParse(payload);
    if (!parsed.success) {
      const fe = fieldErrors(parsed.error);
      setErrors(fe as Errors);
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(fe)[0]}"]`);
      first?.focus();
      return;
    }

    setErrors({});
    setPending(true);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; fields?: Record<string, string> };
      if (!res.ok || !data.ok) {
        setErrors({
          form: data.error ?? "Something went wrong. Please call or WhatsApp us.",
          ...(data.fields ?? {}),
        });
        return;
      }
      trackConversion({ name: "booking_submitted", service: parsed.data.service, location: window.location.pathname });
      router.push("/book/thank-you");
    } catch {
      setErrors({ form: "Network error. Please try again, or call or WhatsApp us." });
    } finally {
      setPending(false);
    }
  }

  const label = cn("mb-1.5 block text-sm font-medium", dark ? "text-ivory" : "text-ink");
  const err = "mt-1.5 text-sm text-error";
  const errDark = dark ? "text-[#ffb4a8]" : "";
  const field = (name: keyof Errors) => ({
    id: `${idPrefix}-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${idPrefix}-${name}-error` : undefined,
  });
  const Err = ({ name }: { name: keyof Errors }) =>
    errors[name] ? (
      <p id={`${idPrefix}-${name}-error`} className={cn(err, errDark)} role="alert">
        {errors[name]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 sm:grid-cols-2" aria-label="Book a consultation">
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-name`} className={label}>Full name *</label>
        <Input {...field("name")} autoComplete="name" required maxLength={80} />
        <Err name="name" />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-phone`} className={label}>Phone number *</label>
        <Input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="+61 4xx xxx xxx" required />
        <Err name="phone" />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-email`} className={label}>Email</label>
        <Input {...field("email")} type="email" autoComplete="email" />
        <Err name="email" />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-service`} className={label}>What Treatment Are You Interested In? *</label>
        <Select {...field("service")} defaultValue={defaultService ?? ""} required>
          <option value="" disabled>Please Select</option>
          {bookingServices.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </Select>
        <Err name="service" />
      </div>
      <div>
        <label htmlFor={`${idPrefix}-preferredDate`} className={label}>Preferred date *</label>
        <Input {...field("preferredDate")} type="date" min={minDate} required />
        <Err name="preferredDate" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${idPrefix}-message`} className={label}>Anything Else We Can Help With?</label>
        <Textarea {...field("message")} rows={3} maxLength={1000} />
        <Err name="message" />
      </div>

      {/* Honeypot: hidden from people, bots fill it in */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${idPrefix}-company`}>Company</label>
        <input id={`${idPrefix}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {TURNSTILE_KEY && (
        <div className="sm:col-span-2">
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <div className="cf-turnstile" data-sitekey={TURNSTILE_KEY} data-theme={dark ? "dark" : "light"} />
        </div>
      )}

      {errors.form && (
        <p className={cn("rounded-xl bg-error/10 px-4 py-3 text-sm text-error sm:col-span-2", errDark)} role="alert">
          {errors.form}
        </p>
      )}

      <div className="sm:col-span-2">
        <Button type="submit" size="lg" variant={dark ? "champagne" : "primary"} disabled={pending} className="w-full sm:w-auto">
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Book Consultation
        </Button>
        <p className={cn("mt-3 text-sm", dark ? "text-ivory/70" : "text-graphite")}>
          We use your details only to contact you about your consultation.
        </p>
      </div>
    </form>
  );
}

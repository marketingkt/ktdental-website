import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** "+61 2 8766 6697", "(02) 8766 6698", "(028) 5559 9968" → E.164 for tel: links. */
export function toTel(display?: string): string {
  if (!display) return "";
  const digits = display.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("0")) {
    // 11 digits = Vietnamese landline, e.g. (028) 5559 9968. 09/05 = Vietnamese mobile.
    if (digits.length === 11 || /^0[59]/.test(digits)) return "+84" + digits.slice(1);
    return "+61" + digits.slice(1); // Australian, e.g. (02) 8766 6698
  }
  return digits;
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
}

export function isExternal(href: string) {
  return /^https?:\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");
}

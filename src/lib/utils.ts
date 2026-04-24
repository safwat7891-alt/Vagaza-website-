import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a minor-unit integer as a currency string. */
export function formatCurrency(amount: number, currency = "EGP") {
  const major = amount / 100;
  try {
    return new Intl.NumberFormat("en-EG", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(major);
  } catch {
    return `${currency} ${major.toLocaleString()}`;
  }
}

export function formatDate(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** Normalize a date to midnight UTC for day-precision comparisons. */
export function startOfDayUTC(value: string | Date) {
  const d = typeof value === "string" ? new Date(value) : new Date(value);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

export function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

export function diffInNights(start: Date, end: Date) {
  const ms = startOfDayUTC(end).getTime() - startOfDayUTC(start).getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

export function isWeekend(date: Date) {
  const day = date.getUTCDay();
  // Egypt-style weekend: Friday (5) and Saturday (6).
  return day === 5 || day === 6;
}

export function buildWhatsAppLink(number: string | undefined, message: string) {
  const n = (number ?? "").replace(/\D/g, "");
  const text = encodeURIComponent(message);
  return `https://wa.me/${n}?text=${text}`;
}

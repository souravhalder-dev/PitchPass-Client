import type { BookingStatus, PaymentStatus, Role, SportType } from "./types";

export function formatCurrency(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const parsed = dateStr.length === 10 ? new Date(`${dateStr}T00:00:00`) : new Date(dateStr);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function formatSportLabel(sport: SportType): string {
  return sport.charAt(0) + sport.slice(1).toLowerCase();
}

export function getDashboardPath(role: Role): string {
  switch (role) {
    case "ADMIN":
      return "/dashboard/admin";
    case "OWNER":
      return "/dashboard/owner";
    default:
      return "/dashboard/player";
  }
}

export function getBookingStatusStyle(status: BookingStatus): string {
  switch (status) {
    case "PAID":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "COMPLETED":
      return "bg-slate-100 text-slate-700 border-slate-300";
    case "CANCELLED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export function getPaymentStatusStyle(status: PaymentStatus): string {
  switch (status) {
    case "SUCCEEDED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "REFUNDED":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "FAILED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export const SPORT_OPTIONS: SportType[] = [
  "FOOTBALL",
  "CRICKET",
  "BADMINTON",
  "TENNIS",
  "BASKETBALL",
  "PADEL",
];

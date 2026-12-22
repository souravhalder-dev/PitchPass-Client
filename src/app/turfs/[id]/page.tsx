"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  MapPin,
  Star,
  Clock,
  Users,
  CheckCircle2,
  CreditCard,
  ArrowLeft,
  AlertCircle,
  CalendarDays,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { AvailabilitySlot, Booking, Turf } from "@/lib/types";
import { formatCurrency, formatSportLabel } from "@/lib/format";
import { useAuth } from "@/components/AuthProvider";
import { ErrorState, LoadingState } from "@/components/StateViews";

function getTomorrow(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().split("T")[0];
}

function addHoursToTime(time: string, hours: number): string {
  const [h] = time.split(":").map(Number);
  return `${String(h + hours).padStart(2, "0")}:00`;
}

export default function TurfDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const turfId = params.id;

  const [bookingDate, setBookingDate] = useState(getTomorrow());
  const [selectedStart, setSelectedStart] = useState<string>("");
  const [durationHrs, setDurationHrs] = useState<number>(1);
  const [notes, setNotes] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const turfQuery = useQuery({
    queryKey: ["turf", turfId],
    queryFn: () => apiRequest<{ turf: Turf }>(`/turfs/${turfId}`),
    enabled: Boolean(turfId),
  });

  const availabilityQuery = useQuery({
    queryKey: ["turf-availability", turfId, bookingDate],
    queryFn: () =>
      apiRequest<{ slots: AvailabilitySlot[] }>(
        `/turfs/${turfId}/availability?date=${bookingDate}`
      ),
    enabled: Boolean(turfId && bookingDate),
  });

  if (turfQuery.isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <LoadingState message="Loading venue details..." />
      </div>
    );
  }

  if (turfQuery.isError || !turfQuery.data?.data.turf) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState
          message={
            turfQuery.error instanceof Error
              ? turfQuery.error.message
              : "Could not find this turf."
          }
          onRetry={() => void turfQuery.refetch()}
        />
      </div>
    );
  }

  const turf = turfQuery.data.data.turf;
  const slots = availabilityQuery.data?.data.slots ?? [];
  const coverImage =
    turf.images?.[0] ||
    "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80";

  const selectedEnd = selectedStart ? addHoursToTime(selectedStart, durationHrs) : "";
  const estimatedTotal = turf.pricePerHour * durationHrs;

  const isRangeAvailable = (start: string, hours: number) => {
    const startIdx = slots.findIndex((s) => s.startTime === start);
    if (startIdx < 0 || startIdx + hours > slots.length) return false;
    return slots.slice(startIdx, startIdx + hours).every((s) => s.isAvailable);
  };

  const handleBookAndPay = async () => {
    setActionError(null);

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/turfs/${turfId}`)}`);
      return;
    }

    if (!selectedStart) {
      setActionError("Please select an available start time slot first.");
      return;
    }

    if (!isRangeAvailable(selectedStart, durationHrs)) {
      setActionError("One or more hours in your selected duration are unavailable.");
      return;
    }

    setSubmitting(true);
    try {
      // 1. Reserve slot on server inside serializable Prisma transaction
      const bookingRes = await apiRequest<{ booking: Booking }>("/bookings", {
        method: "POST",
        body: JSON.stringify({
          turfId: turf.id,
          bookingDate,
          startTime: selectedStart,
          endTime: selectedEnd,
          notes: notes.trim() || undefined,
        }),
      });

      const booking = bookingRes.data.booking;

      // 2. Try creating Stripe Checkout session
      try {
        const checkoutRes = await apiRequest<{ checkoutUrl: string | null }>(
          "/payments/create-checkout-session",
          {
            method: "POST",
            body: JSON.stringify({ bookingId: booking.id }),
          }
        );

        if (checkoutRes.data.checkoutUrl) {
          window.location.href = checkoutRes.data.checkoutUrl;
          return;
        }
      } catch (stripeErr) {
        // Booking is already safely created as PENDING; redirect to My Bookings with context
        setActionError(
          stripeErr instanceof Error
            ? `Booking saved as PENDING. ${stripeErr.message}`
            : "Booking saved as PENDING. Complete payment from My Bookings."
        );
        void availabilityQuery.refetch();
        return;
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not create booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/turfs"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all turfs
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* Left: Venue details */}
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative h-72 w-full bg-slate-100 sm:h-96">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverImage}
                alt={turf.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
                {formatSportLabel(turf.sportType)}
              </span>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {turf.name}
                  </h1>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-slate-500">
                    <MapPin className="h-4 w-4 text-emerald-600" />
                    {turf.address}, {turf.city}
                  </p>
                </div>
                <div className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {turf.rating.toFixed(1)}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 border-y border-slate-100 py-4 sm:grid-cols-3">
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Clock className="h-4 w-4 text-emerald-600" />
                  <span>
                    {turf.openTime}–{turf.closeTime}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Users className="h-4 w-4 text-emerald-600" />
                  <span>Max {turf.capacity} players</span>
                </div>
                <div className="col-span-2 flex items-center gap-2 text-sm text-slate-700 sm:col-span-1">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>{turf.surfaceType}</span>
                </div>
              </div>

              <div className="mt-5">
                <h2 className="text-base font-semibold text-slate-900">About this venue</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {turf.description}
                </p>
              </div>

              {turf.amenities.length > 0 && (
                <div className="mt-6">
                  <h2 className="text-base font-semibold text-slate-900">Amenities</h2>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {turf.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Booking Card */}
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-3xl font-extrabold text-slate-900">
                {formatCurrency(turf.pricePerHour)}
              </span>
              <span className="text-sm text-slate-500"> / hour</span>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              Live slots
            </span>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <CalendarDays className="h-4 w-4 text-emerald-600" />
                Select date
              </label>
              <input
                type="date"
                min={new Date().toISOString().split("T")[0]}
                value={bookingDate}
                onChange={(e) => {
                  setBookingDate(e.target.value);
                  setSelectedStart("");
                }}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Duration
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[1, 2, 3, 4].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setDurationHrs(hrs)}
                    className={`rounded-lg border py-2 text-xs font-semibold transition-colors ${
                      durationHrs === hrs
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                    }`}
                  >
                    {hrs} hr{hrs > 1 ? "s" : ""}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Pick a start time
              </label>
              {availabilityQuery.isLoading ? (
                <div className="grid grid-cols-3 gap-2">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="h-9 animate-pulse rounded-lg bg-slate-100" />
                  ))}
                </div>
              ) : (
                <div className="grid max-h-60 grid-cols-3 gap-2 overflow-y-auto pr-1">
                  {slots.map((slot) => {
                    const availableForDuration = isRangeAvailable(
                      slot.startTime,
                      durationHrs
                    );
                    const isSelected = selectedStart === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        disabled={!slot.isAvailable || !availableForDuration}
                        onClick={() => setSelectedStart(slot.startTime)}
                        className={`rounded-lg border px-2 py-2 text-xs font-semibold transition-colors ${
                          isSelected
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : slot.isAvailable && availableForDuration
                              ? "border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50"
                              : "cursor-not-allowed border-slate-100 bg-slate-100 text-slate-400 line-through"
                        }`}
                      >
                        {slot.startTime}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Notes (optional)
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Team name, bibs request, or special note..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            {/* Summary */}
            <div className="rounded-xl bg-slate-50 p-3.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>
                  {formatCurrency(turf.pricePerHour)} × {durationHrs} hr
                  {durationHrs > 1 ? "s" : ""}
                </span>
                <span>{formatCurrency(estimatedTotal)}</span>
              </div>
              {selectedStart && (
                <div className="mt-1 flex justify-between text-xs text-slate-500">
                  <span>Selected window</span>
                  <span>
                    {bookingDate} • {selectedStart}–{selectedEnd}
                  </span>
                </div>
              )}
              <div className="mt-2.5 flex justify-between border-t border-slate-200 pt-2.5 font-bold text-slate-900">
                <span>Total (server-verified)</span>
                <span>{formatCurrency(estimatedTotal)}</span>
              </div>
            </div>

            {actionError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={handleBookAndPay}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
            >
              <CreditCard className="h-4 w-4" />
              {submitting
                ? "Reserving slot..."
                : user
                  ? "Reserve & Pay with Stripe"
                  : "Sign in to Book"}
            </button>
            <p className="text-center text-[11px] text-slate-400">
              Secured by Stripe Checkout (sandbox mode). Double bookings are blocked on the server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

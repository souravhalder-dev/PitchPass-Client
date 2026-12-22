"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Printer, ArrowLeft, Trophy } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Booking } from "@/lib/types";
import {
  formatCurrency,
  formatDate,
  getBookingStatusStyle,
  getPaymentStatusStyle,
} from "@/lib/format";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ErrorState, LoadingState } from "@/components/StateViews";

function ReceiptContent() {
  const params = useParams<{ id: string }>();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["booking-receipt", params.id],
    queryFn: () => apiRequest<{ booking: Booking }>(`/bookings/${params.id}`),
    enabled: Boolean(params.id),
  });

  if (isLoading) return <LoadingState message="Loading booking receipt..." />;
  if (isError || !data?.data.booking) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "Receipt not found."}
        onRetry={() => void refetch()}
      />
    );
  }

  const booking = data.data.booking;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="no-print mb-5 flex items-center justify-between">
        <Link
          href="/dashboard/player/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to bookings
        </Link>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-start justify-between border-b border-slate-200 pb-6">
          <div>
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Trophy className="h-4 w-4" />
              </span>
              <span className="text-lg">PitchPass Receipt</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">Receipt ID: {booking.id}</p>
          </div>
          <div className="text-right">
            <span
              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getBookingStatusStyle(
                booking.status
              )}`}
            >
              {booking.status}
            </span>
            {booking.payment && (
              <p className="mt-1.5">
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getPaymentStatusStyle(
                    booking.payment.status
                  )}`}
                >
                  Payment: {booking.payment.status}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Player
            </p>
            <p className="mt-1 font-semibold text-slate-900">{booking.player.name}</p>
            <p className="text-slate-500">{booking.player.email}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Venue
            </p>
            <p className="mt-1 font-semibold text-slate-900">{booking.turf.name}</p>
            <p className="text-slate-500">
              {booking.turf.address}, {booking.turf.city}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Booking Date</span>
            <span className="font-medium text-slate-900">
              {formatDate(booking.bookingDate)}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Time Slot</span>
            <span className="font-medium text-slate-900">
              {booking.startTime} – {booking.endTime} ({booking.durationHrs} hr)
            </span>
          </div>
          {booking.payment?.stripePaymentId && (
            <div className="flex justify-between py-1">
              <span className="text-slate-500">Stripe Ref</span>
              <span className="font-mono text-xs text-slate-700">
                {booking.payment.stripePaymentId}
              </span>
            </div>
          )}
          <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
            <span>Total</span>
            <span className="text-emerald-700">
              {formatCurrency(booking.totalAmount)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingReceiptPage() {
  return (
    <ProtectedRoute>
      <ReceiptContent />
    </ProtectedRoute>
  );
}

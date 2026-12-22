"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Printer, Trash2, XCircle, AlertCircle } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Booking } from "@/lib/types";
import {
  formatCurrency,
  formatDate,
  getBookingStatusStyle,
  getPaymentStatusStyle,
} from "@/lib/format";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/StateViews";

function PlayerBookingsContent() {
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["my-bookings"],
    queryFn: () => apiRequest<{ items: Booking[] }>("/bookings/me"),
  });

  const handlePayNow = async (bookingId: string) => {
    setFeedback(null);
    setBusyId(bookingId);
    try {
      const res = await apiRequest<{ checkoutUrl: string | null }>(
        "/payments/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({ bookingId }),
        }
      );
      if (res.data.checkoutUrl) {
        window.location.href = res.data.checkoutUrl;
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not start checkout.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async (bookingId: string) => {
    if (!confirm("Cancel this booking?")) return;
    setFeedback(null);
    setBusyId(bookingId);
    try {
      await apiRequest(`/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      await queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard-player"] });
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not cancel booking.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (bookingId: string) => {
    if (!confirm("Delete this booking record permanently?")) return;
    setFeedback(null);
    setBusyId(bookingId);
    try {
      await apiRequest(`/bookings/${bookingId}`, { method: "DELETE" });
      await queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : "Could not delete booking.");
    } finally {
      setBusyId(null);
    }
  };

  const bookings = data?.data.items ?? [];

  return (
    <DashboardShell
      title="My Bookings"
      subtitle="View booking history, payment status, receipts, and manage pending reservations."
    >
      {feedback && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {isLoading ? (
        <LoadingState message="Loading your bookings..." />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load bookings."}
          onRetry={() => void refetch()}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description="Reserve a turf slot and it will appear here with live status and payment details."
          action={
            <Link
              href="/turfs"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Browse Turfs
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <Link
                    href={`/turfs/${booking.turf.id}`}
                    className="text-base font-semibold text-slate-900 hover:text-emerald-700"
                  >
                    {booking.turf.name}
                  </Link>
                  <p className="mt-0.5 text-sm text-slate-500">
                    {formatDate(booking.bookingDate)} • {booking.startTime}–
                    {booking.endTime} ({booking.durationHrs} hr) • {booking.turf.city}
                  </p>
                  {booking.notes && (
                    <p className="mt-1 text-xs text-slate-500">Note: {booking.notes}</p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-1.5">
                  <span className="text-lg font-bold text-slate-900">
                    {formatCurrency(booking.totalAmount)}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getBookingStatusStyle(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                    {booking.payment && (
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getPaymentStatusStyle(
                          booking.payment.status
                        )}`}
                      >
                        Pay: {booking.payment.status}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {booking.status === "PENDING" && (
                  <button
                    disabled={busyId === booking.id}
                    onClick={() => handlePayNow(booking.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    Pay with Stripe
                  </button>
                )}

                <Link
                  href={`/bookings/${booking.id}/receipt`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Receipt
                </Link>

                {(booking.status === "PENDING" || booking.status === "PAID") && (
                  <button
                    disabled={busyId === booking.id}
                    onClick={() => handleCancel(booking.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-60"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}

                {(booking.status === "PENDING" || booking.status === "CANCELLED") && (
                  <button
                    disabled={busyId === booking.id}
                    onClick={() => handleDelete(booking.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

export default function PlayerBookingsPage() {
  return (
    <ProtectedRoute>
      <PlayerBookingsContent />
    </ProtectedRoute>
  );
}

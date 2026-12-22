"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CheckCheck, XCircle, AlertCircle } from "lucide-react";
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

function OwnerBookingsContent() {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["owner-bookings"],
    queryFn: () => apiRequest<{ items: Booking[] }>("/bookings/owner"),
  });

  const handleStatusChange = async (
    bookingId: string,
    status: "APPROVED" | "COMPLETED" | "CANCELLED"
  ) => {
    setErrorMsg(null);
    setBusyId(bookingId);
    try {
      await apiRequest(`/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard-owner"] });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update booking.");
    } finally {
      setBusyId(null);
    }
  };

  const bookings = data?.data.items ?? [];

  return (
    <DashboardShell
      title="Venue Bookings"
      subtitle="Approve paid reservations, mark matches completed, or cancel slots."
    >
      {errorMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <LoadingState message="Loading venue bookings..." />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load bookings."}
          onRetry={() => void refetch()}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          description="When players book your turfs, their requests and payment status will appear here."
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
                  <h3 className="text-base font-semibold text-slate-900">
                    {booking.turf.name}
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Player: <strong>{booking.player.name}</strong> ({booking.player.email})
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {formatDate(booking.bookingDate)} • {booking.startTime}–
                    {booking.endTime} ({booking.durationHrs} hr)
                  </p>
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
                        {booking.payment.status}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {booking.status === "PAID" && (
                  <button
                    disabled={busyId === booking.id}
                    onClick={() => handleStatusChange(booking.id, "APPROVED")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve Booking
                  </button>
                )}

                {booking.status === "APPROVED" && (
                  <button
                    disabled={busyId === booking.id}
                    onClick={() => handleStatusChange(booking.id, "COMPLETED")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark Completed
                  </button>
                )}

                {["PENDING", "PAID", "APPROVED"].includes(booking.status) && (
                  <button
                    disabled={busyId === booking.id}
                    onClick={() => handleStatusChange(booking.id, "CANCELLED")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Decline / Cancel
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

export default function OwnerBookingsPage() {
  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <OwnerBookingsContent />
    </ProtectedRoute>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { formatCurrency, formatDate, getPaymentStatusStyle } from "@/lib/format";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/StateViews";

function AdminPaymentsContent() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-payments"],
    queryFn: () => apiRequest<{ items: Payment[] }>("/payments/admin/all"),
  });

  const payments = data?.data.items ?? [];

  return (
    <DashboardShell
      title="All Payments"
      subtitle="Complete audit log of every Stripe Checkout transaction across PitchPass."
    >
      {isLoading ? (
        <LoadingState message="Loading payments..." />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load payments."}
          onRetry={() => void refetch()}
        />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payments recorded"
          description="Verified payments and pending Stripe checkouts will appear here."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Player</th>
                  <th className="px-4 py-3">Venue / Slot</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Stripe Ref</th>
                  <th className="px-4 py-3">Paid At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {payment.player?.name ?? "—"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {payment.player?.email ?? ""}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {payment.booking?.turf?.name ?? "—"}
                      </p>
                      {payment.booking && (
                        <p className="text-xs text-slate-500">
                          {payment.booking.bookingDate} • {payment.booking.startTime}–
                          {payment.booking.endTime}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {formatCurrency(payment.amount, payment.currency.toUpperCase())}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getPaymentStatusStyle(
                          payment.status
                        )}`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {payment.stripePaymentId || payment.stripeSessionId || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {payment.paidAt ? formatDate(payment.paidAt) : "Pending"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminPaymentsPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminPaymentsContent />
    </ProtectedRoute>
  );
}

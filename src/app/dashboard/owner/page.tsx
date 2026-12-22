"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Building2, CalendarDays, Clock, DollarSign } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiRequest } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { formatCurrency, formatDate, getBookingStatusStyle } from "@/lib/format";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { StatCard } from "@/components/StatCard";
import { ErrorState, LoadingState } from "@/components/StateViews";

interface OwnerDashboardData {
  stats: {
    totalTurfs: number;
    totalBookings: number;
    awaitingApproval: number;
    totalRevenue: number;
  };
  revenueByTurf: Array<{ name: string; revenue: number; bookings: number }>;
  recentBookings: Booking[];
}

function OwnerDashboardContent() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["dashboard-owner"],
    queryFn: () => apiRequest<OwnerDashboardData>("/dashboard/owner"),
  });

  return (
    <DashboardShell
      title="Turf Owner Dashboard"
      subtitle="Monitor venue revenue, approve paid reservations, and manage your pitches."
    >
      {isLoading ? (
        <LoadingState message="Loading owner overview..." />
      ) : isError || !data?.data ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load dashboard."}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="My Turfs"
              value={data.data.stats.totalTurfs}
              icon={<Building2 className="h-5 w-5" />}
            />
            <StatCard
              label="Total Bookings"
              value={data.data.stats.totalBookings}
              icon={<CalendarDays className="h-5 w-5" />}
            />
            <StatCard
              label="Awaiting Approval"
              value={data.data.stats.awaitingApproval}
              hint="Paid & ready for review"
              icon={<Clock className="h-5 w-5" />}
            />
            <StatCard
              label="Total Revenue"
              value={formatCurrency(data.data.stats.totalRevenue)}
              icon={<DollarSign className="h-5 w-5" />}
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">
              Revenue by Venue (USD)
            </h2>
            {data.data.revenueByTurf.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Add your first turf to start tracking revenue.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.data.revenueByTurf}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(val) => [`$${val}`, "Revenue"]} />
                    <Bar dataKey="revenue" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Recent Venue Bookings
              </h2>
              <Link
                href="/dashboard/owner/bookings"
                className="text-sm font-semibold text-emerald-700 hover:underline"
              >
                Manage all →
              </Link>
            </div>
            {data.data.recentBookings.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No bookings yet for your venues.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.data.recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{booking.turf.name}</p>
                      <p className="text-xs text-slate-500">
                        {booking.player.name} • {formatDate(booking.bookingDate)} •{" "}
                        {booking.startTime}–{booking.endTime}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(booking.totalAmount)}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getBookingStatusStyle(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export default function OwnerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <OwnerDashboardContent />
    </ProtectedRoute>
  );
}

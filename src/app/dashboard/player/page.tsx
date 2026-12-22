"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, CheckCircle2, Clock, Wallet } from "lucide-react";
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
import { EmptyState, ErrorState, LoadingState } from "@/components/StateViews";

interface PlayerDashboardData {
  stats: {
    totalBookings: number;
    upcomingCount: number;
    completedCount: number;
    totalSpent: number;
  };
  bookingsBySport: Array<{ sport: string; count: number }>;
  recentBookings: Booking[];
}

function PlayerDashboardContent() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["dashboard-player"],
    queryFn: () => apiRequest<PlayerDashboardData>("/dashboard/player"),
  });

  return (
    <DashboardShell
      title="Player Dashboard"
      subtitle="Track your upcoming slots, match history, and payment receipts."
    >
      {isLoading ? (
        <LoadingState message="Loading your dashboard..." />
      ) : isError || !data?.data ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load dashboard."}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Bookings"
              value={data.data.stats.totalBookings}
              icon={<CalendarDays className="h-5 w-5" />}
            />
            <StatCard
              label="Upcoming"
              value={data.data.stats.upcomingCount}
              icon={<Clock className="h-5 w-5" />}
            />
            <StatCard
              label="Completed"
              value={data.data.stats.completedCount}
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
            <StatCard
              label="Total Spent"
              value={formatCurrency(data.data.stats.totalSpent)}
              icon={<Wallet className="h-5 w-5" />}
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-slate-900">
              Bookings by Sport
            </h2>
            {data.data.bookingsBySport.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                Book your first game to see sport activity here.
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.data.bookingsBySport}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="sport" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Recent Bookings</h2>
              <Link
                href="/dashboard/player/bookings"
                className="text-sm font-semibold text-emerald-700 hover:underline"
              >
                View all →
              </Link>
            </div>
            {data.data.recentBookings.length === 0 ? (
              <EmptyState
                title="No bookings yet"
                description="Explore available turfs and reserve your first hourly slot."
                action={
                  <Link
                    href="/turfs"
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Explore Turfs
                  </Link>
                }
              />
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
                        {formatDate(booking.bookingDate)} • {booking.startTime}–
                        {booking.endTime}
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

export default function PlayerDashboardPage() {
  return (
    <ProtectedRoute>
      <PlayerDashboardContent />
    </ProtectedRoute>
  );
}

"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Building2, CalendarDays, CreditCard, ShieldAlert, Users } from "lucide-react";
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
import { formatCurrency } from "@/lib/format";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { StatCard } from "@/components/StatCard";
import { ErrorState, LoadingState } from "@/components/StateViews";

interface AdminDashboardData {
  stats: {
    totalUsers: number;
    blockedUsers: number;
    totalTurfs: number;
    totalBookings: number;
    totalRevenue: number;
    totalPayments: number;
  };
  revenueBySport: Array<{ sport: string; revenue: number }>;
  bookingsByStatus: Array<{ status: string; count: number }>;
}

function AdminDashboardContent() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["dashboard-admin"],
    queryFn: () => apiRequest<AdminDashboardData>("/dashboard/admin"),
  });

  return (
    <DashboardShell
      title="Admin Overview"
      subtitle="Platform-wide analytics, user governance, and payment oversight."
    >
      {isLoading ? (
        <LoadingState message="Loading platform metrics..." />
      ) : isError || !data?.data ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load admin stats."}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Users"
              value={data.data.stats.totalUsers}
              hint={`${data.data.stats.blockedUsers} blocked`}
              icon={<Users className="h-5 w-5" />}
            />
            <StatCard
              label="Active Turfs"
              value={data.data.stats.totalTurfs}
              icon={<Building2 className="h-5 w-5" />}
            />
            <StatCard
              label="Total Bookings"
              value={data.data.stats.totalBookings}
              icon={<CalendarDays className="h-5 w-5" />}
            />
            <StatCard
              label="Verified Revenue"
              value={formatCurrency(data.data.stats.totalRevenue)}
              hint={`${data.data.stats.totalPayments} paid transactions`}
              icon={<CreditCard className="h-5 w-5" />}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-slate-900">
                Revenue by Sport (USD)
              </h2>
              {data.data.revenueBySport.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No verified payments yet.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.data.revenueBySport}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="sport" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(val) => [`$${val}`, "Revenue"]} />
                      <Bar dataKey="revenue" fill="#059669" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-slate-900">
                Bookings by Status
              </h2>
              {data.data.bookingsByStatus.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">
                  No bookings recorded yet.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.data.bookingsByStatus}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0f172a" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href="/dashboard/admin/users"
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-300"
            >
              <div>
                <h3 className="font-semibold text-slate-900">Manage Users & Roles</h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  Promote owners, adjust roles, or block abusive accounts.
                </p>
              </div>
              <ShieldAlert className="h-6 w-6 text-emerald-600" />
            </Link>
            <Link
              href="/dashboard/admin/payments"
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-300"
            >
              <div>
                <h3 className="font-semibold text-slate-900">View All Payments</h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  Audit every Stripe transaction, refund, and pending checkout.
                </p>
              </div>
              <CreditCard className="h-6 w-6 text-emerald-600" />
            </Link>
          </div>
        </>
      )}
    </DashboardShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}

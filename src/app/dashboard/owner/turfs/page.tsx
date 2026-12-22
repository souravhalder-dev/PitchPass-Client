"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, PlusCircle, Trash2, AlertCircle } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Turf } from "@/lib/types";
import { formatCurrency, formatSportLabel } from "@/lib/format";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/StateViews";

function OwnerTurfsContent() {
  const queryClient = useQueryClient();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["owner-turfs"],
    queryFn: () => apiRequest<{ items: Turf[] }>("/turfs/mine"),
  });

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This will also remove its associated bookings.`)) {
      return;
    }
    setErrorMsg(null);
    setDeletingId(id);
    try {
      await apiRequest(`/turfs/${id}`, { method: "DELETE" });
      await queryClient.invalidateQueries({ queryKey: ["owner-turfs"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard-owner"] });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not delete turf.");
    } finally {
      setDeletingId(null);
    }
  };

  const turfs = data?.data.items ?? [];

  return (
    <DashboardShell
      title="My Turfs"
      subtitle="Create, edit, and remove the sports venues you manage."
    >
      <div className="flex justify-end">
        <Link
          href="/dashboard/owner/turfs/new"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Turf
        </Link>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <LoadingState message="Loading your turfs..." />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load turfs."}
          onRetry={() => void refetch()}
        />
      ) : turfs.length === 0 ? (
        <EmptyState
          title="No venues listed yet"
          description="Add your first turf or court so players can discover and book hourly slots."
          action={
            <Link
              href="/dashboard/owner/turfs/new"
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Add Your First Turf
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {turfs.map((turf) => (
            <div
              key={turf.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  turf.images?.[0] ||
                  "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80"
                }
                alt={turf.name}
                className="h-40 w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-slate-900">{turf.name}</h3>
                    <p className="text-xs text-slate-500">
                      {formatSportLabel(turf.sportType)} • {turf.city} •{" "}
                      {turf.openTime}–{turf.closeTime}
                    </p>
                  </div>
                  <span className="font-bold text-emerald-700">
                    {formatCurrency(turf.pricePerHour)}/hr
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {turf._count?.bookings ?? 0} total bookings
                </p>

                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                  <Link
                    href={`/dashboard/owner/turfs/${turf.id}/edit`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Link>
                  <button
                    disabled={deletingId === turf.id}
                    onClick={() => handleDelete(turf.id, turf.name)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

export default function OwnerTurfsPage() {
  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <OwnerTurfsContent />
    </ProtectedRoute>
  );
}

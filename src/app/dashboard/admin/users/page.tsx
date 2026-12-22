"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, CheckCircle2, AlertCircle } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Role, User } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { ErrorState, LoadingState } from "@/components/StateViews";

function AdminUsersContent() {
  const { user: currentAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => apiRequest<{ items: User[] }>("/admin/users"),
  });

  const handleRoleChange = async (userId: string, role: Role) => {
    setErrorMsg(null);
    setBusyId(userId);
    try {
      await apiRequest(`/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not change role.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleBlock = async (target: User) => {
    setErrorMsg(null);
    setBusyId(target.id);
    try {
      await apiRequest(`/admin/users/${target.id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: !target.isBlocked }),
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard-admin"] });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not update block status.");
    } finally {
      setBusyId(null);
    }
  };

  const users = data?.data.items ?? [];

  return (
    <DashboardShell
      title="Manage Users"
      subtitle="View all registered accounts, change roles, and block or unblock users."
    >
      {errorMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <LoadingState message="Loading users..." />
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load users."}
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Activity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = u.id === currentAdmin?.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          disabled={busyId === u.id || isSelf}
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value as Role)
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 disabled:opacity-60"
                        >
                          <option value="PLAYER">PLAYER</option>
                          <option value="OWNER">OWNER</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {u._count?.turfs ?? 0} turfs • {u._count?.bookings ?? 0} bookings
                      </td>
                      <td className="px-4 py-3">
                        {u.isBlocked ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                            <Ban className="h-3 w-3" />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          disabled={busyId === u.id || isSelf}
                          onClick={() => handleToggleBlock(u)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold disabled:opacity-40 ${
                            u.isBlocked
                              ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                          }`}
                        >
                          {isSelf ? "You" : u.isBlocked ? "Unblock" : "Block"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <AdminUsersContent />
    </ProtectedRoute>
  );
}

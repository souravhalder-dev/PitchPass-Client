"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api";
import type { Turf } from "@/lib/types";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { TurfForm } from "@/components/TurfForm";
import { ErrorState, LoadingState } from "@/components/StateViews";

function EditTurfContent() {
  const params = useParams<{ id: string }>();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["turf", params.id],
    queryFn: () => apiRequest<{ turf: Turf }>(`/turfs/${params.id}`),
    enabled: Boolean(params.id),
  });

  return (
    <DashboardShell
      title="Edit Turf"
      subtitle="Update venue details, pricing, operating hours, or amenities."
    >
      {isLoading ? (
        <LoadingState message="Loading venue details..." />
      ) : isError || !data?.data.turf ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load turf."}
          onRetry={() => void refetch()}
        />
      ) : (
        <TurfForm existing={data.data.turf} />
      )}
    </DashboardShell>
  );
}

export default function EditTurfPage() {
  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <EditTurfContent />
    </ProtectedRoute>
  );
}

"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardShell } from "@/components/DashboardShell";
import { TurfForm } from "@/components/TurfForm";

export default function NewTurfPage() {
  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <DashboardShell
        title="Add New Turf"
        subtitle="List a new sports venue with operating hours, amenities, and hourly pricing."
      >
        <TurfForm />
      </DashboardShell>
    </ProtectedRoute>
  );
}

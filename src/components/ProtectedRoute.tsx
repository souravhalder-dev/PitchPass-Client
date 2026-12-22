"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import type { Role } from "@/lib/types";
import { getDashboardPath } from "@/lib/format";
import { LoadingState } from "./StateViews";

export function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: Role[];
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      const redirect = encodeURIComponent(pathname || "/");
      router.replace(`/login?redirect=${redirect}`);
      return;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace(getDashboardPath(user.role));
    }
  }, [user, loading, allowedRoles, pathname, router]);

  if (loading || !user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <LoadingState message="Verifying your session..." />
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <LoadingState message="Redirecting to your dashboard..." />
      </div>
    );
  }

  return <>{children}</>;
}

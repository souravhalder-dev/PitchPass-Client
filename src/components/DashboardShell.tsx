"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Building2,
  Users,
  CreditCard,
  PlusCircle,
  Compass,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import type { ReactNode } from "react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export function DashboardShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { user } = useAuth();
  const pathname = usePathname();

  const items: NavItem[] =
    user?.role === "ADMIN"
      ? [
          { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
          { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
          { href: "/dashboard/admin/payments", label: "All Payments", icon: CreditCard },
          { href: "/turfs", label: "Browse Turfs", icon: Compass },
        ]
      : user?.role === "OWNER"
        ? [
            { href: "/dashboard/owner", label: "Overview", icon: LayoutDashboard },
            { href: "/dashboard/owner/turfs", label: "My Turfs", icon: Building2 },
            { href: "/dashboard/owner/turfs/new", label: "Add Turf", icon: PlusCircle },
            { href: "/dashboard/owner/bookings", label: "Venue Bookings", icon: CalendarDays },
          ]
        : [
            { href: "/dashboard/player", label: "Overview", icon: LayoutDashboard },
            { href: "/dashboard/player/bookings", label: "My Bookings", icon: CalendarDays },
            { href: "/turfs", label: "Book a Turf", icon: Compass },
          ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="no-print h-fit rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="mb-3 border-b border-slate-100 px-3 pb-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {user?.role} Portal
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">
              {user?.name}
            </p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col">
            {items.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${active ? "text-emerald-600" : "text-slate-400"}`}
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>
          {children}
        </section>
      </div>
    </div>
  );
}

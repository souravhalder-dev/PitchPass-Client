import Link from "next/link";
import { Trophy } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 font-semibold text-slate-800">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Trophy className="h-4 w-4" />
          </span>
          PitchPass
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/turfs" className="hover:text-emerald-700">
            Explore Turfs
          </Link>
          <Link href="/login" className="hover:text-emerald-700">
            Sign in
          </Link>
          <Link href="/register" className="hover:text-emerald-700">
            List your venue
          </Link>
        </div>
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} PitchPass. Built with Next.js, Express, Prisma & Stripe.
        </p>
      </div>
    </footer>
  );
}

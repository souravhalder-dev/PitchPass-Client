import Link from "next/link";
import { XCircle } from "lucide-react";

export default function CheckoutCancelPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="rounded-2xl border border-amber-200 bg-white p-10 shadow-sm">
        <XCircle className="mx-auto h-12 w-12 text-amber-500" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Payment Cancelled</h1>
        <p className="mt-2 text-sm text-slate-500">
          Your card was not charged. You can complete payment anytime from your bookings
          dashboard or cancel the pending reservation.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/dashboard/player/bookings"
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Go to My Bookings
          </Link>
          <Link
            href="/turfs"
            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Browse Turfs
          </Link>
        </div>
      </div>
    </div>
  );
}

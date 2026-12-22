"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Printer, CalendarDays, AlertCircle, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { Booking } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/format";
import { ProtectedRoute } from "@/components/ProtectedRoute";

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [booking, setBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    if (!sessionId) {
      setError("Missing Stripe session ID.");
      setVerifying(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await apiRequest<{ booking: Booking }>("/payments/verify-session", {
          method: "POST",
          body: JSON.stringify({ sessionId }),
        });
        if (!cancelled) {
          setBooking(res.data.booking);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not verify payment with Stripe."
          );
        }
      } finally {
        if (!cancelled) setVerifying(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  if (verifying) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-emerald-600" />
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Verifying your payment with Stripe...
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Please wait while our server confirms your transaction.
          </p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-10">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
          <h1 className="mt-4 text-xl font-bold text-rose-900">Verification failed</h1>
          <p className="mt-2 text-sm text-rose-700">{error}</p>
          <Link
            href="/dashboard/player/bookings"
            className="mt-6 inline-block rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Check My Bookings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Payment Confirmed!
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Your booking has been verified on the server and marked as{" "}
          <strong className="text-emerald-700">{booking.status}</strong>.
        </p>

        <div className="mt-6 space-y-2 rounded-xl bg-slate-50 p-4 text-left text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Venue</span>
            <span className="font-semibold text-slate-900">{booking.turf.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Date</span>
            <span className="font-medium text-slate-900">
              {formatDate(booking.bookingDate)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Slot</span>
            <span className="font-medium text-slate-900">
              {booking.startTime} – {booking.endTime}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2">
            <span className="font-semibold text-slate-700">Amount Paid</span>
            <span className="font-bold text-emerald-700">
              {formatCurrency(booking.totalAmount)}
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href={`/bookings/${booking.id}/receipt`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            View Receipt
          </Link>
          <Link
            href="/dashboard/player/bookings"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <CalendarDays className="h-4 w-4" />
            My Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <ProtectedRoute>
      <Suspense>
        <CheckoutSuccessContent />
      </Suspense>
    </ProtectedRoute>
  );
}

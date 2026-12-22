import Link from "next/link";
import { ArrowRight, CalendarCheck2, ShieldCheck, Zap, Trophy } from "lucide-react";

const SPORTS = [
  { name: "Football", key: "FOOTBALL", desc: "5v5, 7v7 & 11v11 turf arenas" },
  { name: "Cricket", key: "CRICKET", desc: "Box cricket & practice lanes" },
  { name: "Badminton", key: "BADMINTON", desc: "Indoor wooden & mat courts" },
  { name: "Tennis", key: "TENNIS", desc: "Acrylic & floodlit hardcourts" },
  { name: "Basketball", key: "BASKETBALL", desc: "Full-court indoor maple floors" },
  { name: "Padel", key: "PADEL", desc: "Panoramic glass padel clubs" },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/40" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Trophy className="h-3.5 w-3.5" />
              Instant Sports Venue Booking
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl">
              Book your next pitch in{" "}
              <span className="text-emerald-400">60 seconds.</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              Compare verified football turfs, box cricket arenas, badminton, tennis, and
              padel courts. Pick a live hourly slot, pay securely via Stripe, and get instant
              confirmation with zero double bookings.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/turfs"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400"
              >
                Explore Turfs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/register?role=OWNER"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20"
              >
                List Your Venue
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sports Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Browse by sport
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Filter by city, price, rating, and real-time hourly availability.
            </p>
          </div>
          <Link
            href="/turfs"
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            View all venues →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SPORTS.map((sport) => (
            <Link
              key={sport.key}
              href={`/turfs?sportType=${sport.key}`}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-emerald-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900 group-hover:text-emerald-700">
                  {sport.name}
                </h3>
                <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-emerald-600" />
              </div>
              <p className="mt-1 text-sm text-slate-500">{sport.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Value props */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-16 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="space-y-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Zap className="h-5 w-5" />
            </span>
            <h3 className="text-base font-semibold text-slate-900">No double bookings</h3>
            <p className="text-sm text-slate-500">
              Every reservation runs inside a serializable PostgreSQL transaction checking
              overlapping slots on the server.
            </p>
          </div>
          <div className="space-y-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <h3 className="text-base font-semibold text-slate-900">
              Server-verified Stripe payments
            </h3>
            <p className="text-sm text-slate-500">
              Total price is always computed from database rates and verified with Stripe
              before marking your booking Paid.
            </p>
          </div>
          <div className="space-y-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <CalendarCheck2 className="h-5 w-5" />
            </span>
            <h3 className="text-base font-semibold text-slate-900">
              Dedicated role dashboards
            </h3>
            <p className="text-sm text-slate-500">
              Players track history and receipts, owners approve slots and view revenue,
              and admins manage users and all payments.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

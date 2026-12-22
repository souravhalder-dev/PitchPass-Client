import Link from "next/link";
import { MapPin, Star, Clock, Users } from "lucide-react";
import type { Turf } from "@/lib/types";
import { formatCurrency, formatSportLabel } from "@/lib/format";

export function TurfCard({ turf }: { turf: Turf }) {
  const coverImage =
    turf.images?.[0] ||
    "https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=1200&q=80";

  return (
    <Link
      href={`/turfs/${turf.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
    >
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverImage}
          alt={turf.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-emerald-800 shadow-sm backdrop-blur">
          {formatSportLabel(turf.sportType)}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {turf.rating.toFixed(1)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-emerald-700">
          {turf.name}
        </h3>
        <p className="mt-1 inline-flex items-center gap-1 text-sm text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span className="line-clamp-1">
            {turf.city} • {turf.surfaceType}
          </span>
        </p>

        <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {turf.openTime}–{turf.closeTime}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            Up to {turf.capacity}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5">
          <div>
            <span className="text-lg font-bold text-slate-900">
              {formatCurrency(turf.pricePerHour)}
            </span>
            <span className="text-xs text-slate-500"> / hr</span>
          </div>
          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            View slots →
          </span>
        </div>
      </div>
    </Link>
  );
}

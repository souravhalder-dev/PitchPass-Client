"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, X } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { SportType, Turf } from "@/lib/types";
import { SPORT_OPTIONS, formatSportLabel } from "@/lib/format";
import { TurfCard } from "@/components/TurfCard";
import { EmptyState, ErrorState } from "@/components/StateViews";

interface TurfListData {
  items: Turf[];
  cities: string[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function TurfsContent() {
  const searchParams = useSearchParams();
  const initialSport = (searchParams.get("sportType") as SportType) || "";

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [sportType, setSportType] = useState<string>(initialSport);
  const [city, setCity] = useState("");
  const [maxPriceDollars, setMaxPriceDollars] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const queryParams = new URLSearchParams();
  if (search) queryParams.set("search", search);
  if (sportType) queryParams.set("sportType", sportType);
  if (city) queryParams.set("city", city);
  if (maxPriceDollars && Number(maxPriceDollars) > 0) {
    queryParams.set("maxPrice", String(Math.round(Number(maxPriceDollars) * 100)));
  }
  queryParams.set("sort", sort);
  queryParams.set("page", String(page));
  queryParams.set("limit", "6");

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["turfs", queryParams.toString()],
    queryFn: () => apiRequest<TurfListData>(`/turfs?${queryParams.toString()}`),
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setSportType("");
    setCity("");
    setMaxPriceDollars("");
    setSort("newest");
    setPage(1);
  };

  const turfs = data?.data.items ?? [];
  const cities = data?.data.cities ?? [];
  const pagination = data?.data.pagination;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Explore Turfs & Courts
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Search, filter, sort, and book verified sports venues with real-time availability.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by turf name, city, or address..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Search
          </button>
        </form>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={sportType}
            onChange={(e) => {
              setSportType(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
          >
            <option value="">All sports</option>
            {SPORT_OPTIONS.map((sport) => (
              <option key={sport} value={sport}>
                {formatSportLabel(sport)}
              </option>
            ))}
          </select>

          <select
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
          >
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="5"
            step="5"
            value={maxPriceDollars}
            onChange={(e) => {
              setMaxPriceDollars(e.target.value);
              setPage(1);
            }}
            placeholder="Max $/hr"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          />

          <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 py-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="w-full bg-transparent text-sm outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
              <option value="rating_desc">Highest rated</option>
            </select>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={error instanceof Error ? error.message : "Could not load turfs."}
          onRetry={() => void refetch()}
        />
      ) : turfs.length === 0 ? (
        <EmptyState
          title="No venues match your filters"
          description="Try broadening your search query, increasing the maximum price, or clearing the selected city."
          action={
            <button
              onClick={resetFilters}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Clear all filters
            </button>
          }
        />
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-slate-500">
            <span>
              Showing <strong className="text-slate-900">{turfs.length}</strong> of{" "}
              <strong className="text-slate-900">{pagination?.total ?? turfs.length}</strong>{" "}
              venues
            </span>
            {pagination && (
              <span>
                Page {pagination.page} of {pagination.totalPages}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {turfs.map((turf) => (
              <TurfCard key={turf.id} turf={turf} />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="px-3 text-sm font-medium text-slate-600">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function TurfsPage() {
  return (
    <Suspense>
      <TurfsContent />
    </Suspense>
  );
}

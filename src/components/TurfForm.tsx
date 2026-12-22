"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Save } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { turfFormSchema } from "@/lib/validation";
import { SPORT_OPTIONS, formatSportLabel } from "@/lib/format";
import type { SportType, Turf } from "@/lib/types";

export function TurfForm({ existing }: { existing?: Turf }) {
  const router = useRouter();
  const isEdit = Boolean(existing);

  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [sportType, setSportType] = useState<SportType>(existing?.sportType ?? "FOOTBALL");
  const [address, setAddress] = useState(existing?.address ?? "");
  const [city, setCity] = useState(existing?.city ?? "");
  const [priceDollars, setPriceDollars] = useState(
    existing ? String(existing.pricePerHour / 100) : "50"
  );
  const [openTime, setOpenTime] = useState(existing?.openTime ?? "06:00");
  const [closeTime, setCloseTime] = useState(existing?.closeTime ?? "23:00");
  const [surfaceType, setSurfaceType] = useState(
    existing?.surfaceType ?? "Artificial Grass"
  );
  const [capacity, setCapacity] = useState(String(existing?.capacity ?? 14));
  const [amenitiesText, setAmenitiesText] = useState(
    existing?.amenities.join(", ") ?? "Floodlights, Parking, Drinking Water"
  );
  const [imageUrl, setImageUrl] = useState(existing?.images?.[0] ?? "");

  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const parsed = turfFormSchema.safeParse({
      name,
      description,
      sportType,
      address,
      city,
      priceDollars,
      openTime,
      closeTime,
      surfaceType,
      capacity,
      amenitiesText,
      imageUrl,
    });

    if (!parsed.success) {
      setFieldErrors(parsed.error.flatten().fieldErrors);
      return;
    }

    const payload = {
      name: parsed.data.name,
      description: parsed.data.description,
      sportType: parsed.data.sportType,
      address: parsed.data.address,
      city: parsed.data.city,
      pricePerHour: Math.round(parsed.data.priceDollars * 100),
      openTime: parsed.data.openTime,
      closeTime: parsed.data.closeTime,
      surfaceType: parsed.data.surfaceType,
      capacity: parsed.data.capacity,
      amenities: (parsed.data.amenitiesText || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      images: parsed.data.imageUrl ? [parsed.data.imageUrl] : [],
    };

    setSubmitting(true);
    try {
      if (isEdit && existing) {
        await apiRequest(`/turfs/${existing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/turfs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      router.push("/dashboard/owner/turfs");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save turf.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700">Venue name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Emerald 7v7 Football Arena"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.name[0]}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe surface quality, lighting, seating, and parking..."
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          {fieldErrors.description && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.description[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Sport</label>
          <select
            value={sportType}
            onChange={(e) => setSportType(e.target.value as SportType)}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          >
            {SPORT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {formatSportLabel(s)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Price per hour (USD)
          </label>
          <input
            type="number"
            min="5"
            step="1"
            value={priceDollars}
            onChange={(e) => setPriceDollars(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          {fieldErrors.priceDollars && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.priceDollars[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">City</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Austin"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          {fieldErrors.city && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.city[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="420 Stadium Way, Downtown"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          {fieldErrors.address && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.address[0]}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Opening time (HH:mm)
          </label>
          <input
            type="time"
            value={openTime}
            onChange={(e) => setOpenTime(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">
            Closing time (HH:mm)
          </label>
          <input
            type="time"
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Surface type</label>
          <input
            type="text"
            value={surfaceType}
            onChange={(e) => setSurfaceType(e.target.value)}
            placeholder="4G Artificial Grass"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Max players</label>
          <input
            type="number"
            min="2"
            max="40"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700">
            Amenities (comma-separated)
          </label>
          <input
            type="text"
            value={amenitiesText}
            onChange={(e) => setAmenitiesText(e.target.value)}
            placeholder="Floodlights, Locker Rooms, Free Parking"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700">
            Cover image URL (optional)
          </label>
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
          />
          {fieldErrors.imageUrl && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.imageUrl[0]}</p>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {submitting ? "Saving..." : isEdit ? "Update Turf" : "Create Turf"}
        </button>
      </div>
    </form>
  );
}

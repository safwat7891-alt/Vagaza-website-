"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Initial {
  id?: string;
  slug?: string;
  name?: string;
  type?: string;
  description?: string;
  shortDescription?: string | null;
  location?: string;
  address?: string | null;
  bedrooms?: number;
  bathrooms?: number;
  maxGuests?: number;
  sizeSqm?: number | null;
  basePrice?: number;
  weekendPrice?: number | null;
  weekendMultiplier?: number;
  cleaningFee?: number;
  minNights?: number;
  maxNights?: number;
  amenities?: string[];
  whatsappNumber?: string | null;
  featured?: boolean;
  published?: boolean;
  images?: { url: string }[];
}

const TYPES = ["VILLA", "CHALET", "APARTMENT", "TOWNHOUSE", "STUDIO"];

export function PropertyForm({ initial }: { initial?: Initial }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    slug: initial?.slug ?? "",
    name: initial?.name ?? "",
    type: initial?.type ?? "VILLA",
    location: initial?.location ?? "",
    address: initial?.address ?? "",
    description: initial?.description ?? "",
    shortDescription: initial?.shortDescription ?? "",
    bedrooms: initial?.bedrooms ?? 1,
    bathrooms: initial?.bathrooms ?? 1,
    maxGuests: initial?.maxGuests ?? 2,
    sizeSqm: initial?.sizeSqm ?? 0,
    basePrice: (initial?.basePrice ?? 0) / 100,
    weekendPrice: initial?.weekendPrice != null ? initial.weekendPrice / 100 : "",
    weekendMultiplier: initial?.weekendMultiplier ?? 1.25,
    cleaningFee: (initial?.cleaningFee ?? 0) / 100,
    minNights: initial?.minNights ?? 1,
    maxNights: initial?.maxNights ?? 30,
    amenities: (initial?.amenities ?? []).join(", "),
    whatsappNumber: initial?.whatsappNumber ?? "",
    featured: initial?.featured ?? false,
    published: initial?.published ?? true,
    images: (initial?.images ?? []).map((i) => i.url).join("\n"),
  });

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      slug: form.slug,
      name: form.name,
      type: form.type,
      description: form.description,
      shortDescription: form.shortDescription || undefined,
      location: form.location,
      address: form.address || undefined,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      maxGuests: Number(form.maxGuests),
      sizeSqm: form.sizeSqm ? Number(form.sizeSqm) : undefined,
      basePrice: Math.round(Number(form.basePrice) * 100),
      weekendPrice:
        form.weekendPrice === "" ? null : Math.round(Number(form.weekendPrice) * 100),
      weekendMultiplier: Number(form.weekendMultiplier),
      cleaningFee: Math.round(Number(form.cleaningFee) * 100),
      minNights: Number(form.minNights),
      maxNights: Number(form.maxNights),
      amenities: form.amenities
        .split(",")
        .map((a) => a.trim())
        .filter(Boolean),
      whatsappNumber: form.whatsappNumber || undefined,
      featured: form.featured,
      published: form.published,
      images: form.images
        .split("\n")
        .map((u) => u.trim())
        .filter((u) => u.length > 0),
    };

    try {
      const res = await fetch(
        initial ? `/api/admin/properties/${initial.id}` : "/api/admin/properties",
        {
          method: initial ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Save failed");
        return;
      }
      router.push("/admin/properties");
      router.refresh();
    } catch (err) {
      setError("Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!initial?.id) return;
    if (!confirm("Delete this property? This cannot be undone.")) return;
    const res = await fetch(`/api/admin/properties/${initial.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.push("/admin/properties");
      router.refresh();
    }
  }

  return (
    <form onSubmit={submit} className="card space-y-5 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Name</label>
          <input
            className="field"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Slug (URL)</label>
          <input
            className="field"
            value={form.slug}
            onChange={(e) => update("slug", e.target.value)}
            pattern="[a-z0-9-]+"
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label">Type</label>
          <select
            className="field"
            value={form.type}
            onChange={(e) => update("type", e.target.value)}
          >
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Location</label>
          <input
            className="field"
            value={form.location}
            onChange={(e) => update("location", e.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Address</label>
          <input
            className="field"
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="label">Short description</label>
        <input
          className="field"
          maxLength={280}
          value={form.shortDescription}
          onChange={(e) => update("shortDescription", e.target.value)}
        />
      </div>

      <div>
        <label className="label">Description</label>
        <textarea
          className="field min-h-[140px]"
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <NumField label="Bedrooms" value={form.bedrooms} onChange={(v) => update("bedrooms", v)} />
        <NumField label="Bathrooms" value={form.bathrooms} onChange={(v) => update("bathrooms", v)} />
        <NumField label="Max guests" value={form.maxGuests} onChange={(v) => update("maxGuests", v)} />
        <NumField label="Size (m²)" value={form.sizeSqm} onChange={(v) => update("sizeSqm", v)} />
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <NumField
          label="Weekday price (EGP)"
          value={form.basePrice}
          onChange={(v) => update("basePrice", v)}
        />
        <div>
          <label className="label">Weekend price (EGP)</label>
          <input
            type="number"
            className="field"
            value={form.weekendPrice}
            onChange={(e) =>
              update("weekendPrice", e.target.value === "" ? "" : Number(e.target.value))
            }
            placeholder="Leave empty to use multiplier"
          />
        </div>
        <NumField
          label="Weekend multiplier"
          value={form.weekendMultiplier}
          step="0.05"
          onChange={(v) => update("weekendMultiplier", v)}
        />
        <NumField
          label="Cleaning fee (EGP)"
          value={form.cleaningFee}
          onChange={(v) => update("cleaningFee", v)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <NumField label="Min nights" value={form.minNights} onChange={(v) => update("minNights", v)} />
        <NumField label="Max nights" value={form.maxNights} onChange={(v) => update("maxNights", v)} />
        <div>
          <label className="label">WhatsApp number</label>
          <input
            className="field"
            value={form.whatsappNumber}
            onChange={(e) => update("whatsappNumber", e.target.value)}
            placeholder="201000000000"
          />
        </div>
      </div>

      <div>
        <label className="label">Amenities (comma-separated)</label>
        <input
          className="field"
          value={form.amenities}
          onChange={(e) => update("amenities", e.target.value)}
          placeholder="Private pool, Wi-Fi, Air conditioning"
        />
      </div>

      <div>
        <label className="label">Image URLs (one per line)</label>
        <textarea
          className="field min-h-[120px] font-mono text-xs"
          value={form.images}
          onChange={(e) => update("images", e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div className="flex items-center gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.published}
            onChange={(e) => update("published", e.target.checked)}
          />
          Published
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => update("featured", e.target.checked)}
          />
          Featured
        </label>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <div className="flex justify-between">
        {initial?.id ? (
          <button
            type="button"
            onClick={remove}
            className="rounded-full border border-red-300 px-5 py-2 text-sm text-red-700 hover:bg-red-50"
          >
            Delete
          </button>
        ) : (
          <span />
        )}
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Saving..." : initial ? "Save changes" : "Create property"}
        </button>
      </div>
    </form>
  );
}

function NumField({
  label,
  value,
  onChange,
  step,
}: {
  label: string;
  value: number | string;
  onChange: (v: number) => void;
  step?: string;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        type="number"
        step={step ?? "1"}
        className="field"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

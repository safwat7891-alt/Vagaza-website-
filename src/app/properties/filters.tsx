"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Initial {
  location?: string;
  guests?: string;
  maxPrice?: string;
  checkIn?: string;
  checkOut?: string;
}

export function PropertyFilters({
  locations,
  initial,
}: {
  locations: string[];
  initial: Initial;
}) {
  const router = useRouter();
  const [location, setLocation] = useState(initial.location ?? "");
  const [guests, setGuests] = useState(initial.guests ?? "");
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice ?? "");
  const [checkIn, setCheckIn] = useState(initial.checkIn ?? "");
  const [checkOut, setCheckOut] = useState(initial.checkOut ?? "");

  function apply(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (guests) params.set("guests", guests);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    router.push(`/properties?${params.toString()}`);
  }

  return (
    <form
      onSubmit={apply}
      className="card grid gap-4 p-6 md:grid-cols-6 md:items-end"
    >
      <div className="md:col-span-2">
        <label className="label">Location</label>
        <select
          className="field"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        >
          <option value="">Any</option>
          {locations.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Check-in</label>
        <input
          type="date"
          className="field"
          value={checkIn}
          onChange={(e) => setCheckIn(e.target.value)}
        />
      </div>
      <div>
        <label className="label">Check-out</label>
        <input
          type="date"
          className="field"
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
        />
      </div>
      <div>
        <label className="label">Guests</label>
        <input
          type="number"
          min={1}
          className="field"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
        />
      </div>
      <div>
        <label className="label">Max price/night (EGP)</label>
        <input
          type="number"
          min={0}
          step={100}
          className="field"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="e.g. 25000"
        />
      </div>
      <button type="submit" className="btn-primary md:col-span-6">
        Search
      </button>
    </form>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Property = { id: string; name: string; slug: string };
type Booking = {
  id: string;
  propertyId: string;
  status: string;
  checkIn: string;
  checkOut: string;
  label: string;
};
type Block = {
  id: string;
  propertyId: string;
  startDate: string;
  endDate: string;
  label: string;
};

function buildDays(start: string, n: number) {
  const out: string[] = [];
  const d = new Date(start);
  for (let i = 0; i < n; i++) {
    const nd = new Date(d);
    nd.setUTCDate(d.getUTCDate() + i);
    out.push(nd.toISOString().slice(0, 10));
  }
  return out;
}

export function CalendarGrid({
  properties,
  bookings,
  blocks,
  startDate,
  days,
}: {
  properties: Property[];
  bookings: Booking[];
  blocks: Block[];
  startDate: string;
  days: number;
}) {
  const router = useRouter();
  const dayList = useMemo(() => buildDays(startDate, days), [startDate, days]);

  const [blockModal, setBlockModal] = useState<{
    propertyId: string;
    start: string;
  } | null>(null);
  const [blockEnd, setBlockEnd] = useState("");
  const [blockReason, setBlockReason] = useState("");

  function cellState(propertyId: string, day: string) {
    const booking = bookings.find(
      (b) =>
        b.propertyId === propertyId &&
        day >= b.checkIn &&
        day < b.checkOut,
    );
    if (booking)
      return {
        type: "booking" as const,
        label: booking.label,
        status: booking.status,
      };
    const block = blocks.find(
      (b) =>
        b.propertyId === propertyId &&
        day >= b.startDate &&
        day < b.endDate,
    );
    if (block) return { type: "block" as const, label: block.label, id: block.id };
    return null;
  }

  async function createBlock(e: React.FormEvent) {
    e.preventDefault();
    if (!blockModal) return;
    await fetch("/api/admin/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        propertyId: blockModal.propertyId,
        startDate: blockModal.start,
        endDate: blockEnd || blockModal.start,
        reason: blockReason,
      }),
    });
    setBlockModal(null);
    setBlockEnd("");
    setBlockReason("");
    router.refresh();
  }

  async function removeBlock(id: string) {
    await fetch(`/api/admin/blocked-dates/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="card overflow-x-auto p-0">
      <table className="min-w-full text-xs">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-sand-100 px-3 py-2 text-left font-medium uppercase tracking-widest text-charcoal-900/60">
              Property
            </th>
            {dayList.map((d) => {
              const date = new Date(d);
              const weekend = date.getUTCDay() === 5 || date.getUTCDay() === 6;
              return (
                <th
                  key={d}
                  className={`px-1 py-2 text-center font-medium ${
                    weekend ? "bg-sand-100/70" : ""
                  }`}
                >
                  <div className="text-[10px] text-charcoal-900/60">
                    {date.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 1)}
                  </div>
                  <div>{date.getUTCDate()}</div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {properties.map((p) => (
            <tr key={p.id} className="border-t border-sand-200">
              <td className="sticky left-0 z-10 bg-sand-50 px-3 py-2 font-medium">
                {p.name}
              </td>
              {dayList.map((d) => {
                const state = cellState(p.id, d);
                const classes = !state
                  ? "bg-white hover:bg-sand-100 cursor-pointer"
                  : state.type === "booking"
                  ? state.status === "CONFIRMED"
                    ? "bg-gold-500/80 text-sand-50"
                    : "bg-gold-200 text-charcoal-900"
                  : "bg-charcoal-900 text-sand-50 cursor-pointer";

                return (
                  <td
                    key={d}
                    title={state?.label ?? "Free — click to block"}
                    onClick={() => {
                      if (!state) setBlockModal({ propertyId: p.id, start: d });
                      else if (state.type === "block")
                        removeBlock(state.id as string);
                    }}
                    className={`h-8 border-l border-sand-100 ${classes}`}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {blockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/50 p-4">
          <form
            onSubmit={createBlock}
            className="card w-full max-w-sm space-y-4 p-6"
          >
            <div>
              <div className="eyebrow">Block dates</div>
              <h3 className="mt-1 font-serif text-lg">Manual block</h3>
            </div>
            <div>
              <label className="label">From</label>
              <input
                type="date"
                className="field"
                value={blockModal.start}
                readOnly
              />
            </div>
            <div>
              <label className="label">To (exclusive)</label>
              <input
                type="date"
                className="field"
                value={blockEnd}
                min={blockModal.start}
                onChange={(e) => setBlockEnd(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Reason (optional)</label>
              <input
                className="field"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Maintenance, owner stay, etc."
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setBlockModal(null)}
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Block
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

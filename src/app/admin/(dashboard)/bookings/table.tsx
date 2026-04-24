"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Row = {
  id: string;
  reference: string;
  propertyName: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  total: string;
  status: string;
  createdAt: string;
};

const STATUSES = ["ALL", "PENDING", "CONFIRMED", "REJECTED", "CANCELLED", "COMPLETED"];

export function BookingsTable({ rows }: { rows: Row[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("ALL");
  const [pending, startTransition] = useTransition();

  const visible = rows.filter((r) => filter === "ALL" || r.status === filter);

  async function setStatus(id: string, status: string) {
    await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    startTransition(() => router.refresh());
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1 text-[11px] uppercase tracking-widest transition ${
              filter === s
                ? "border-gold-500 bg-gold-500 text-sand-50"
                : "border-sand-300 text-charcoal-900/70 hover:border-gold-400 hover:text-gold-700"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="card overflow-x-auto p-0">
        <table className="min-w-full text-sm">
          <thead className="bg-sand-100 text-left text-xs uppercase tracking-widest text-charcoal-900/60">
            <tr>
              <th className="px-5 py-3">Ref</th>
              <th>Property</th>
              <th>Guest</th>
              <th>Dates</th>
              <th>Nights</th>
              <th>Total</th>
              <th>Status</th>
              <th className="px-5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-charcoal-900/50">
                  No bookings match.
                </td>
              </tr>
            ) : (
              visible.map((r) => (
                <tr key={r.id} className="border-t border-sand-200">
                  <td className="px-5 py-3 font-mono text-xs">
                    {r.reference.slice(0, 10)}
                  </td>
                  <td>{r.propertyName}</td>
                  <td>
                    <div className="font-medium">{r.guestName}</div>
                    <div className="text-xs text-charcoal-900/60">{r.guestEmail}</div>
                    <div className="text-xs text-charcoal-900/60">{r.guestPhone}</div>
                  </td>
                  <td>
                    <div>{r.checkIn}</div>
                    <div className="text-xs text-charcoal-900/60">→ {r.checkOut}</div>
                  </td>
                  <td>{r.nights}</td>
                  <td>{r.total}</td>
                  <td>
                    <StatusPill status={r.status} />
                  </td>
                  <td className="px-5 py-3">
                    {r.status === "PENDING" && (
                      <div className="flex gap-2">
                        <button
                          disabled={pending}
                          onClick={() => setStatus(r.id, "CONFIRMED")}
                          className="rounded-full bg-emerald-600 px-3 py-1 text-[11px] uppercase tracking-widest text-white hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                        <button
                          disabled={pending}
                          onClick={() => setStatus(r.id, "REJECTED")}
                          className="rounded-full bg-red-600 px-3 py-1 text-[11px] uppercase tracking-widest text-white hover:bg-red-700"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                    {r.status === "CONFIRMED" && (
                      <button
                        disabled={pending}
                        onClick={() => setStatus(r.id, "CANCELLED")}
                        className="rounded-full border border-red-400 px-3 py-1 text-[11px] uppercase tracking-widest text-red-700 hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-800",
    CONFIRMED: "bg-emerald-100 text-emerald-800",
    CANCELLED: "bg-red-100 text-red-700",
    REJECTED: "bg-red-100 text-red-700",
    COMPLETED: "bg-sand-200 text-charcoal-900/80",
  };
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-widest ${
        map[status] ?? "bg-sand-200"
      }`}
    >
      {status}
    </span>
  );
}

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, addDays, startOfDayUTC } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function loadDashboard() {
  const now = startOfDayUTC(new Date());
  const in30 = addDays(now, 30);

  const [totalProperties, totalBookings, pending, upcoming, revenue, bookingsInWindow] =
    await Promise.all([
      prisma.property.count({ where: { published: true } }),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: "PENDING" } }),
      prisma.booking.findMany({
        where: {
          status: { in: ["CONFIRMED", "PENDING"] },
          checkIn: { gte: now, lte: in30 },
        },
        orderBy: { checkIn: "asc" },
        take: 10,
        include: { property: { select: { name: true, slug: true } } },
      }),
      prisma.booking.aggregate({
        _sum: { totalPrice: true },
        where: { status: "CONFIRMED" },
      }),
      prisma.booking.findMany({
        where: {
          status: { in: ["CONFIRMED", "PENDING"] },
          checkIn: { lte: in30 },
          checkOut: { gte: now },
        },
        select: { checkIn: true, checkOut: true },
      }),
    ]);

  const windowNights = 30;
  const totalAvailableNights = totalProperties * windowNights;
  const occupiedNights = bookingsInWindow.reduce((sum, b) => {
    const s = b.checkIn > now ? b.checkIn : now;
    const e = b.checkOut < in30 ? b.checkOut : in30;
    const nights = Math.max(
      0,
      Math.round(
        (startOfDayUTC(e).getTime() - startOfDayUTC(s).getTime()) / 86_400_000,
      ),
    );
    return sum + nights;
  }, 0);
  const occupancy = totalAvailableNights
    ? Math.round((occupiedNights / totalAvailableNights) * 100)
    : 0;

  return {
    totalProperties,
    totalBookings,
    pending,
    upcoming,
    revenue: revenue._sum.totalPrice ?? 0,
    occupancy,
  };
}

export default async function AdminDashboard() {
  const data = await loadDashboard();

  const stats = [
    { label: "Properties", value: data.totalProperties },
    { label: "Total bookings", value: data.totalBookings },
    { label: "Pending approvals", value: data.pending, highlight: data.pending > 0 },
    {
      label: "Confirmed revenue",
      value: formatCurrency(data.revenue, "EGP"),
    },
    { label: "30-day occupancy", value: `${data.occupancy}%` },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <div className="eyebrow">Overview</div>
          <h1 className="mt-1 font-serif text-3xl">Dashboard</h1>
        </div>
        <Link href="/admin/properties/new" className="btn-primary">
          New property
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`card p-5 ${s.highlight ? "ring-2 ring-gold-400" : ""}`}
          >
            <div className="eyebrow">{s.label}</div>
            <div className="mt-2 font-serif text-2xl text-charcoal-900">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-10 card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl">Next 30 days</h2>
          <Link href="/admin/bookings" className="btn-ghost">
            View all bookings →
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-widest text-charcoal-900/60">
              <tr>
                <th className="py-2">Reference</th>
                <th>Property</th>
                <th>Guest</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Status</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {data.upcoming.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-charcoal-900/50">
                    No upcoming bookings
                  </td>
                </tr>
              ) : (
                data.upcoming.map((b) => (
                  <tr key={b.id} className="border-t border-sand-200">
                    <td className="py-3 font-mono text-xs">{b.reference.slice(0, 10)}</td>
                    <td>{b.property.name}</td>
                    <td>{b.guestName}</td>
                    <td>{formatDate(b.checkIn)}</td>
                    <td>{formatDate(b.checkOut)}</td>
                    <td>
                      <StatusPill status={b.status} />
                    </td>
                    <td className="text-right">
                      {formatCurrency(b.totalPrice, b.currency)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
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

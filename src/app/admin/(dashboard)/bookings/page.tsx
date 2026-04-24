import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import { BookingsTable } from "./table";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const bookings = await prisma.booking.findMany({
    include: { property: { select: { name: true, slug: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const rows = bookings.map((b) => ({
    id: b.id,
    reference: b.reference,
    propertyName: b.property.name,
    guestName: b.guestName,
    guestEmail: b.guestEmail,
    guestPhone: b.guestPhone,
    checkIn: formatDate(b.checkIn),
    checkOut: formatDate(b.checkOut),
    nights: b.nights,
    total: formatCurrency(b.totalPrice, b.currency),
    status: b.status,
    createdAt: formatDate(b.createdAt),
  }));

  return (
    <div>
      <div className="eyebrow">Reservations</div>
      <h1 className="mt-1 font-serif text-3xl">All bookings</h1>
      <p className="mt-1 text-sm text-charcoal-900/60">
        Approve, reject, or manage reservations across the portfolio.
      </p>

      <div className="mt-8">
        <BookingsTable rows={rows} />
      </div>
    </div>
  );
}

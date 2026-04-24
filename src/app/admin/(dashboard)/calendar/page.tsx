import { prisma } from "@/lib/prisma";
import { addDays, startOfDayUTC } from "@/lib/utils";
import { CalendarGrid } from "./grid";

export const dynamic = "force-dynamic";

export default async function AdminCalendarPage() {
  const today = startOfDayUTC(new Date());
  const end = addDays(today, 45);

  const properties = await prisma.property.findMany({
    where: { published: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });

  const [bookings, blocks] = await Promise.all([
    prisma.booking.findMany({
      where: {
        status: { in: ["PENDING", "CONFIRMED"] },
        checkOut: { gt: today },
        checkIn: { lt: end },
      },
      select: {
        id: true,
        propertyId: true,
        status: true,
        checkIn: true,
        checkOut: true,
        guestName: true,
      },
    }),
    prisma.blockedDate.findMany({
      where: { startDate: { lt: end }, endDate: { gt: today } },
      select: {
        id: true,
        propertyId: true,
        startDate: true,
        endDate: true,
        reason: true,
      },
    }),
  ]);

  return (
    <div>
      <div className="eyebrow">Operations</div>
      <h1 className="mt-1 font-serif text-3xl">Portfolio calendar</h1>
      <p className="mt-1 text-sm text-charcoal-900/60">
        Next 45 days across all units. Bookings in gold, manual blocks in
        charcoal.
      </p>

      <div className="mt-8">
        <CalendarGrid
          properties={properties}
          bookings={bookings.map((b) => ({
            id: b.id,
            propertyId: b.propertyId,
            status: b.status,
            checkIn: b.checkIn.toISOString().slice(0, 10),
            checkOut: b.checkOut.toISOString().slice(0, 10),
            label: b.guestName,
          }))}
          blocks={blocks.map((b) => ({
            id: b.id,
            propertyId: b.propertyId,
            startDate: b.startDate.toISOString().slice(0, 10),
            endDate: b.endDate.toISOString().slice(0, 10),
            label: b.reason ?? "Blocked",
          }))}
          startDate={today.toISOString().slice(0, 10)}
          days={45}
        />
      </div>
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { addDays, startOfDayUTC } from "@/lib/utils";

export async function GET() {
  try {
    await requireRole(["ADMIN", "STAFF"]);

    const now = startOfDayUTC(new Date());
    const in30 = addDays(now, 30);

    const [totalProperties, totalBookings, pending, upcoming, revenueAgg] =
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
          take: 20,
          include: { property: { select: { name: true, slug: true } } },
        }),
        prisma.booking.aggregate({
          _sum: { totalPrice: true },
          where: { status: "CONFIRMED" },
        }),
      ]);

    // Simple 30-day occupancy estimate across all published units.
    const window = 30;
    const totalNightsAvailable = totalProperties * window;
    const nightsBooked = await prisma.booking.findMany({
      where: {
        status: { in: ["CONFIRMED", "PENDING"] },
        checkIn: { lte: in30 },
        checkOut: { gte: now },
      },
      select: { checkIn: true, checkOut: true },
    });
    const occupiedNights = nightsBooked.reduce((sum, b) => {
      const start = b.checkIn > now ? b.checkIn : now;
      const end = b.checkOut < in30 ? b.checkOut : in30;
      const nights = Math.max(
        0,
        Math.round(
          (startOfDayUTC(end).getTime() - startOfDayUTC(start).getTime()) /
            86400000,
        ),
      );
      return sum + nights;
    }, 0);
    const occupancyRate = totalNightsAvailable
      ? Math.round((occupiedNights / totalNightsAvailable) * 100)
      : 0;

    return ok({
      totals: {
        properties: totalProperties,
        bookings: totalBookings,
        pending,
        revenue: revenueAgg._sum.totalPrice ?? 0,
        occupancyRate,
      },
      upcoming,
    });
  } catch (err) {
    return handleError(err);
  }
}

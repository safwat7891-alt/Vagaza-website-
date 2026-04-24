import { prisma } from "./prisma";
import { startOfDayUTC } from "./utils";
import type { Prisma } from "@prisma/client";

/**
 * Check whether a given date range is free for a property.
 * A range overlaps an existing booking when:
 *   existing.checkIn  < requested.checkOut  AND
 *   existing.checkOut > requested.checkIn
 *
 * Confirmed bookings AND pending bookings both hold the calendar to prevent
 * a race condition where two guests request the same window.
 */
export async function isRangeAvailable(
  propertyId: string,
  checkIn: Date,
  checkOut: Date,
  options: { excludeBookingId?: string; tx?: Prisma.TransactionClient } = {},
): Promise<boolean> {
  const client = options.tx ?? prisma;
  const start = startOfDayUTC(checkIn);
  const end = startOfDayUTC(checkOut);

  if (end <= start) return false;

  const [booking, blocked] = await Promise.all([
    client.booking.findFirst({
      where: {
        propertyId,
        status: { in: ["PENDING", "CONFIRMED"] },
        ...(options.excludeBookingId
          ? { NOT: { id: options.excludeBookingId } }
          : {}),
        checkIn: { lt: end },
        checkOut: { gt: start },
      },
      select: { id: true },
    }),
    client.blockedDate.findFirst({
      where: {
        propertyId,
        startDate: { lt: end },
        endDate: { gt: start },
      },
      select: { id: true },
    }),
  ]);

  return !booking && !blocked;
}

/** Return all unavailable date ranges for a property in a window. */
export async function getUnavailableRanges(
  propertyId: string,
  from: Date,
  to: Date,
) {
  const [bookings, blocks] = await Promise.all([
    prisma.booking.findMany({
      where: {
        propertyId,
        status: { in: ["PENDING", "CONFIRMED"] },
        checkIn: { lt: to },
        checkOut: { gt: from },
      },
      select: { checkIn: true, checkOut: true, status: true },
    }),
    prisma.blockedDate.findMany({
      where: {
        propertyId,
        startDate: { lt: to },
        endDate: { gt: from },
      },
      select: { startDate: true, endDate: true, reason: true },
    }),
  ]);

  return {
    bookings: bookings.map((b) => ({
      from: b.checkIn.toISOString().slice(0, 10),
      to: b.checkOut.toISOString().slice(0, 10),
      status: b.status,
    })),
    blocked: blocks.map((b) => ({
      from: b.startDate.toISOString().slice(0, 10),
      to: b.endDate.toISOString().slice(0, 10),
      reason: b.reason,
    })),
  };
}

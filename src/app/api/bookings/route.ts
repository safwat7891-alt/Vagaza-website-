import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { priceStay } from "@/lib/pricing";
import { isRangeAvailable } from "@/lib/availability";
import { sendBookingRequestedEmail } from "@/lib/email";
import { formatCurrency, formatDate, startOfDayUTC, diffInNights } from "@/lib/utils";
import { fail, handleError, ok } from "@/lib/api";

const schema = z.object({
  propertySlug: z.string().min(1),
  checkIn: z.string().min(8),
  checkOut: z.string().min(8),
  guestName: z.string().min(2),
  guestEmail: z.string().email(),
  guestPhone: z.string().min(5),
  guestCount: z.number().int().min(1).max(40),
  specialRequests: z.string().max(2000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const checkIn = startOfDayUTC(body.checkIn);
    const checkOut = startOfDayUTC(body.checkOut);
    const nights = diffInNights(checkIn, checkOut);
    if (nights <= 0) return fail(400, "checkOut must be after checkIn");

    const property = await prisma.property.findUnique({
      where: { slug: body.propertySlug },
      include: { pricingRules: { where: { active: true } } },
    });
    if (!property || !property.published) return fail(404, "Property not found");

    if (body.guestCount > property.maxGuests)
      return fail(400, `Maximum guests: ${property.maxGuests}`);
    if (nights < property.minNights)
      return fail(400, `Minimum stay is ${property.minNights} night(s)`);
    if (nights > property.maxNights)
      return fail(400, `Maximum stay is ${property.maxNights} night(s)`);

    const quote = priceStay(property, checkIn, checkOut);

    // Atomically verify availability AND insert the booking to prevent race
    // conditions where two guests request the same window concurrently.
    const booking = await prisma.$transaction(async (tx) => {
      const free = await isRangeAvailable(property.id, checkIn, checkOut, { tx });
      if (!free) {
        throw new BookingUnavailableError();
      }
      return tx.booking.create({
        data: {
          propertyId: property.id,
          guestName: body.guestName,
          guestEmail: body.guestEmail.toLowerCase(),
          guestPhone: body.guestPhone,
          guestCount: body.guestCount,
          specialRequests: body.specialRequests,
          checkIn,
          checkOut,
          nights,
          nightlyBreakdown: quote.nightly,
          subtotal: quote.subtotal,
          cleaningFee: quote.cleaningFee,
          serviceFee: quote.serviceFee,
          discount: quote.discount,
          totalPrice: quote.total,
          currency: property.currency,
          status: "PENDING",
        },
      });
    });

    // Fire-and-forget email — failure shouldn't block the booking response.
    sendBookingRequestedEmail({
      to: booking.guestEmail,
      guestName: booking.guestName,
      propertyName: property.name,
      checkIn: formatDate(booking.checkIn),
      checkOut: formatDate(booking.checkOut),
      nights: booking.nights,
      total: formatCurrency(booking.totalPrice, booking.currency),
      reference: booking.reference,
    }).catch((err) => console.error("[email] booking notification failed", err));

    return ok({ booking }, { status: 201 });
  } catch (err) {
    if (err instanceof BookingUnavailableError) {
      return fail(409, "Dates are no longer available");
    }
    return handleError(err);
  }
}

class BookingUnavailableError extends Error {}

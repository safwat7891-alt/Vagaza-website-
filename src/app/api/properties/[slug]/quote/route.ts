import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { priceStay } from "@/lib/pricing";
import { isRangeAvailable } from "@/lib/availability";
import { startOfDayUTC, diffInNights } from "@/lib/utils";
import { fail, handleError, ok } from "@/lib/api";

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } },
) {
  try {
    const checkInRaw = req.nextUrl.searchParams.get("checkIn");
    const checkOutRaw = req.nextUrl.searchParams.get("checkOut");
    if (!checkInRaw || !checkOutRaw)
      return fail(400, "checkIn and checkOut are required");

    const checkIn = startOfDayUTC(checkInRaw);
    const checkOut = startOfDayUTC(checkOutRaw);
    const nights = diffInNights(checkIn, checkOut);
    if (nights <= 0) return fail(400, "checkOut must be after checkIn");

    const property = await prisma.property.findUnique({
      where: { slug: params.slug },
      include: { pricingRules: { where: { active: true } } },
    });
    if (!property) return fail(404, "Property not found");

    if (nights < property.minNights)
      return fail(400, `Minimum stay is ${property.minNights} night(s)`);
    if (nights > property.maxNights)
      return fail(400, `Maximum stay is ${property.maxNights} night(s)`);

    const available = await isRangeAvailable(property.id, checkIn, checkOut);
    const quote = priceStay(property, checkIn, checkOut);

    return ok({ quote, available });
  } catch (err) {
    return handleError(err);
  }
}

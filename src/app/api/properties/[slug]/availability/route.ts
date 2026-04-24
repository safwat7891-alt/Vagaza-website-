import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUnavailableRanges } from "@/lib/availability";
import { addDays, startOfDayUTC } from "@/lib/utils";
import { fail, handleError, ok } from "@/lib/api";

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } },
) {
  try {
    const property = await prisma.property.findUnique({
      where: { slug: params.slug },
      select: { id: true },
    });
    if (!property) return fail(404, "Property not found");

    const fromParam = req.nextUrl.searchParams.get("from");
    const toParam = req.nextUrl.searchParams.get("to");

    const from = fromParam ? startOfDayUTC(fromParam) : startOfDayUTC(new Date());
    const to = toParam ? startOfDayUTC(toParam) : addDays(from, 180);

    const data = await getUnavailableRanges(property.id, from, to);
    return ok(data);
  } catch (err) {
    return handleError(err);
  }
}

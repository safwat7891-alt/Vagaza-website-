import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { handleError, ok } from "@/lib/api";
import { isRangeAvailable } from "@/lib/availability";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const location = searchParams.get("location") || undefined;
    const minGuests = Number(searchParams.get("guests") ?? 0) || undefined;
    const maxPrice = Number(searchParams.get("maxPrice") ?? 0) || undefined;
    const checkIn = searchParams.get("checkIn");
    const checkOut = searchParams.get("checkOut");

    const properties = await prisma.property.findMany({
      where: {
        published: true,
        ...(location ? { location: { equals: location, mode: "insensitive" } } : {}),
        ...(minGuests ? { maxGuests: { gte: minGuests } } : {}),
        ...(maxPrice ? { basePrice: { lte: maxPrice } } : {}),
      },
      include: {
        images: { orderBy: { position: "asc" }, take: 1 },
      },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });

    // Optional availability filter: if a date window is provided, narrow to
    // properties whose range is free.
    let filtered = properties;
    if (checkIn && checkOut) {
      const ci = new Date(checkIn);
      const co = new Date(checkOut);
      const checks = await Promise.all(
        properties.map(async (p) => ({
          id: p.id,
          available: await isRangeAvailable(p.id, ci, co),
        })),
      );
      const allowed = new Set(checks.filter((c) => c.available).map((c) => c.id));
      filtered = properties.filter((p) => allowed.has(p.id));
    }

    return ok({ properties: filtered });
  } catch (err) {
    return handleError(err);
  }
}

import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import type { BookingStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "STAFF"]);
    const status = req.nextUrl.searchParams.get("status") as BookingStatus | null;
    const bookings = await prisma.booking.findMany({
      where: status ? { status } : {},
      include: { property: { select: { name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    return ok({ bookings });
  } catch (err) {
    return handleError(err);
  }
}

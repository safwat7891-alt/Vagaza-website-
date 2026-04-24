import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";
import { startOfDayUTC } from "@/lib/utils";

const createSchema = z.object({
  propertyId: z.string().min(1),
  startDate: z.string().min(8),
  endDate: z.string().min(8),
  reason: z.string().max(240).optional(),
});

export async function GET(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "STAFF"]);
    const propertyId = req.nextUrl.searchParams.get("propertyId") ?? undefined;
    const blocks = await prisma.blockedDate.findMany({
      where: propertyId ? { propertyId } : {},
      orderBy: { startDate: "asc" },
    });
    return ok({ blocks });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["ADMIN", "STAFF"]);
    const body = createSchema.parse(await req.json());
    const block = await prisma.blockedDate.create({
      data: {
        propertyId: body.propertyId,
        startDate: startOfDayUTC(body.startDate),
        endDate: startOfDayUTC(body.endDate),
        reason: body.reason,
      },
    });
    return ok({ block }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}

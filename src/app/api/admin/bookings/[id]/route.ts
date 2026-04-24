import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";
import { sendBookingConfirmedEmail } from "@/lib/email";
import { formatCurrency, formatDate } from "@/lib/utils";

const schema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "REJECTED"]).optional(),
  notes: z.string().max(4000).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await requireRole(["ADMIN", "STAFF"]);
    const body = schema.parse(await req.json());

    const existing = await prisma.booking.findUnique({
      where: { id: params.id },
      include: { property: true },
    });
    if (!existing) return fail(404, "Booking not found");

    const updated = await prisma.booking.update({
      where: { id: params.id },
      data: {
        status: body.status,
        notes: body.notes,
        confirmedAt:
          body.status === "CONFIRMED" && !existing.confirmedAt
            ? new Date()
            : undefined,
        cancelledAt:
          body.status === "CANCELLED" || body.status === "REJECTED"
            ? new Date()
            : undefined,
      },
      include: { property: true },
    });

    if (body.status === "CONFIRMED" && existing.status !== "CONFIRMED") {
      sendBookingConfirmedEmail({
        to: updated.guestEmail,
        guestName: updated.guestName,
        propertyName: updated.property.name,
        checkIn: formatDate(updated.checkIn),
        checkOut: formatDate(updated.checkOut),
        nights: updated.nights,
        total: formatCurrency(updated.totalPrice, updated.currency),
        reference: updated.reference,
      }).catch((err) => console.error("[email] confirmation failed", err));
    }

    return ok({ booking: updated });
  } catch (err) {
    return handleError(err);
  }
}

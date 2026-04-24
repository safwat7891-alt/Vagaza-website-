import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { fail, handleError, ok } from "@/lib/api";

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  type: z.enum(["VILLA", "CHALET", "APARTMENT", "TOWNHOUSE", "STUDIO"]).optional(),
  description: z.string().min(10).optional(),
  shortDescription: z.string().max(280).optional(),
  location: z.string().min(2).optional(),
  address: z.string().optional(),
  bedrooms: z.number().int().min(0).optional(),
  bathrooms: z.number().int().min(0).optional(),
  maxGuests: z.number().int().min(1).optional(),
  sizeSqm: z.number().int().min(0).optional(),
  basePrice: z.number().int().min(0).optional(),
  weekendPrice: z.number().int().min(0).nullable().optional(),
  weekendMultiplier: z.number().min(0).optional(),
  cleaningFee: z.number().int().min(0).optional(),
  serviceFeePercent: z.number().min(0).optional(),
  minNights: z.number().int().min(1).optional(),
  maxNights: z.number().int().min(1).optional(),
  amenities: z.array(z.string()).optional(),
  whatsappNumber: z.string().optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  images: z.array(z.string().url()).optional(),
});

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireRole(["ADMIN", "STAFF"]);
    const property = await prisma.property.findUnique({
      where: { id: params.id },
      include: { images: { orderBy: { position: "asc" } }, pricingRules: true },
    });
    if (!property) return fail(404, "Property not found");
    return ok({ property });
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireRole(["ADMIN"]);
    const body = updateSchema.parse(await req.json());
    const { images, ...data } = body;

    const property = await prisma.$transaction(async (tx) => {
      if (images) {
        await tx.propertyImage.deleteMany({ where: { propertyId: params.id } });
        await tx.propertyImage.createMany({
          data: images.map((url, idx) => ({
            propertyId: params.id,
            url,
            position: idx,
            isCover: idx === 0,
          })),
        });
      }
      return tx.property.update({
        where: { id: params.id },
        data,
        include: { images: { orderBy: { position: "asc" } } },
      });
    });

    return ok({ property });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await requireRole(["ADMIN"]);
    await prisma.property.delete({ where: { id: params.id } });
    return ok({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}

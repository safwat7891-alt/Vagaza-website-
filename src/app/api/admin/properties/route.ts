import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { handleError, ok } from "@/lib/api";

const propertySchema = z.object({
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  name: z.string().min(2),
  type: z.enum(["VILLA", "CHALET", "APARTMENT", "TOWNHOUSE", "STUDIO"]),
  description: z.string().min(10),
  shortDescription: z.string().max(280).optional(),
  location: z.string().min(2),
  address: z.string().optional(),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().int().min(0),
  maxGuests: z.number().int().min(1),
  sizeSqm: z.number().int().min(0).optional(),
  basePrice: z.number().int().min(0),
  weekendPrice: z.number().int().min(0).nullable().optional(),
  weekendMultiplier: z.number().min(0).optional(),
  cleaningFee: z.number().int().min(0).default(0),
  serviceFeePercent: z.number().min(0).default(0),
  currency: z.string().default("EGP"),
  minNights: z.number().int().min(1).default(1),
  maxNights: z.number().int().min(1).default(30),
  amenities: z.array(z.string()).default([]),
  whatsappNumber: z.string().optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  images: z.array(z.string().url()).default([]),
});

export async function GET() {
  try {
    await requireRole(["ADMIN", "STAFF"]);
    const properties = await prisma.property.findMany({
      include: { images: { orderBy: { position: "asc" } } },
      orderBy: { createdAt: "desc" },
    });
    return ok({ properties });
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireRole(["ADMIN"]);
    const body = propertySchema.parse(await req.json());
    const { images, ...data } = body;
    const property = await prisma.property.create({
      data: {
        ...data,
        images: {
          create: images.map((url, idx) => ({
            url,
            position: idx,
            isCover: idx === 0,
          })),
        },
      },
    });
    return ok({ property }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}

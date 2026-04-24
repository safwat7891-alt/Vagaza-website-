import { prisma } from "@/lib/prisma";
import { fail, handleError, ok } from "@/lib/api";

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  try {
    const property = await prisma.property.findUnique({
      where: { slug: params.slug },
      include: {
        images: { orderBy: { position: "asc" } },
        pricingRules: { where: { active: true } },
      },
    });
    if (!property || !property.published) return fail(404, "Property not found");
    return ok({ property });
  } catch (err) {
    return handleError(err);
  }
}

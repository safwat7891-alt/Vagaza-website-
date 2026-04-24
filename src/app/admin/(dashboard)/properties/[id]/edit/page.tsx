import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { PropertyForm } from "../../property-form";

export const dynamic = "force-dynamic";

export default async function EditPropertyPage({
  params,
}: {
  params: { id: string };
}) {
  const property = await prisma.property.findUnique({
    where: { id: params.id },
    include: { images: { orderBy: { position: "asc" } } },
  });
  if (!property) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="eyebrow">Edit</div>
      <h1 className="mt-1 font-serif text-3xl">{property.name}</h1>
      <p className="mt-1 text-sm text-charcoal-900/60">
        Update pricing, amenities, and availability.
      </p>
      <div className="mt-8">
        <PropertyForm
          initial={{
            id: property.id,
            slug: property.slug,
            name: property.name,
            type: property.type,
            description: property.description,
            shortDescription: property.shortDescription,
            location: property.location,
            address: property.address,
            bedrooms: property.bedrooms,
            bathrooms: property.bathrooms,
            maxGuests: property.maxGuests,
            sizeSqm: property.sizeSqm,
            basePrice: property.basePrice,
            weekendPrice: property.weekendPrice,
            weekendMultiplier: property.weekendMultiplier,
            cleaningFee: property.cleaningFee,
            minNights: property.minNights,
            maxNights: property.maxNights,
            amenities: property.amenities,
            whatsappNumber: property.whatsappNumber,
            featured: property.featured,
            published: property.published,
            images: property.images.map((i) => ({ url: i.url })),
          }}
        />
      </div>
    </div>
  );
}

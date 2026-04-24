import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyFilters } from "./filters";
import { isRangeAvailable } from "@/lib/availability";

export const revalidate = 30;
export const metadata = {
  title: "Properties",
};

interface SearchParams {
  location?: string;
  guests?: string;
  maxPrice?: string;
  checkIn?: string;
  checkOut?: string;
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const guests = Number(searchParams.guests ?? 0) || undefined;
  const maxPrice = Number(searchParams.maxPrice ?? 0) || undefined;

  const properties = await prisma.property.findMany({
    where: {
      published: true,
      ...(searchParams.location
        ? { location: { equals: searchParams.location, mode: "insensitive" } }
        : {}),
      ...(guests ? { maxGuests: { gte: guests } } : {}),
      ...(maxPrice ? { basePrice: { lte: maxPrice } } : {}),
    },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  let filtered = properties;
  if (searchParams.checkIn && searchParams.checkOut) {
    const ci = new Date(searchParams.checkIn);
    const co = new Date(searchParams.checkOut);
    const availability = await Promise.all(
      properties.map(async (p) => ({
        id: p.id,
        available: await isRangeAvailable(p.id, ci, co),
      })),
    );
    const allowed = new Set(availability.filter((a) => a.available).map((a) => a.id));
    filtered = properties.filter((p) => allowed.has(p.id));
  }

  const locations = Array.from(new Set(properties.map((p) => p.location)));

  return (
    <PublicShell>
      <section className="border-b border-sand-200 bg-sand-100">
        <div className="container-vagaza py-14 text-center">
          <div className="eyebrow">Our collection</div>
          <h1 className="mt-3 font-serif text-4xl">Find your stay</h1>
          <div className="divider-gold" />
          <p className="mx-auto mt-3 max-w-xl text-sm text-charcoal-900/70">
            Refine by location, dates, or guest count to discover your next escape.
          </p>
        </div>
      </section>

      <section className="container-vagaza py-10">
        <PropertyFilters locations={locations} initial={searchParams} />
      </section>

      <section className="container-vagaza pb-20">
        {filtered.length === 0 ? (
          <div className="card p-12 text-center text-charcoal-900/70">
            <p className="font-serif text-xl">No properties match your search.</p>
            <p className="mt-2 text-sm">Try adjusting your filters.</p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <PropertyCard
                key={p.id}
                slug={p.slug}
                name={p.name}
                location={p.location}
                bedrooms={p.bedrooms}
                maxGuests={p.maxGuests}
                basePrice={p.basePrice}
                currency={p.currency}
                cover={p.images[0]?.url}
              />
            ))}
          </div>
        )}
      </section>
    </PublicShell>
  );
}

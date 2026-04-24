import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import { Gallery } from "@/components/property/Gallery";
import { BookingPanel } from "@/components/booking/BookingPanel";
import { formatCurrency } from "@/lib/utils";

export const revalidate = 60;

async function getProperty(slug: string) {
  return prisma.property.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { position: "asc" } },
      pricingRules: { where: { active: true } },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const property = await getProperty(params.slug);
  if (!property) return { title: "Property not found" };
  return {
    title: property.name,
    description: property.shortDescription ?? property.description.slice(0, 160),
    openGraph: {
      title: property.name,
      description: property.shortDescription ?? undefined,
      images: property.images.map((i) => i.url),
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const property = await getProperty(params.slug);
  if (!property || !property.published) notFound();

  return (
    <PublicShell>
      <section className="container-vagaza pt-10">
        <div className="eyebrow">{property.location}</div>
        <h1 className="mt-2 font-serif text-3xl sm:text-5xl">{property.name}</h1>
        <p className="mt-2 text-sm text-charcoal-900/60">
          {property.bedrooms} bedrooms · {property.bathrooms} bathrooms · up to{" "}
          {property.maxGuests} guests
          {property.sizeSqm ? ` · ${property.sizeSqm} m²` : ""}
        </p>
      </section>

      <section className="container-vagaza mt-8">
        <Gallery images={property.images} name={property.name} />
      </section>

      <section className="container-vagaza mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div>
          <div>
            <h2 className="font-serif text-2xl">About this home</h2>
            <div className="divider-gold !mx-0" />
            <p className="mt-4 whitespace-pre-line text-charcoal-900/80 leading-relaxed">
              {property.description}
            </p>
          </div>

          {property.amenities.length > 0 && (
            <div className="mt-12">
              <h2 className="font-serif text-2xl">Amenities</h2>
              <div className="divider-gold !mx-0" />
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {property.amenities.map((a) => (
                  <div
                    key={a}
                    className="flex items-center gap-3 rounded-lg bg-sand-100 px-4 py-3 text-sm"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
                    {a}
                  </div>
                ))}
              </div>
            </div>
          )}

          {property.pricingRules.length > 0 && (
            <div className="mt-12">
              <h2 className="font-serif text-2xl">Rates</h2>
              <div className="divider-gold !mx-0" />
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between rounded-lg bg-sand-100 px-4 py-3">
                  <span>Weekday base</span>
                  <span>{formatCurrency(property.basePrice, property.currency)} / night</span>
                </div>
                {property.weekendPrice != null ? (
                  <div className="flex justify-between rounded-lg bg-sand-100 px-4 py-3">
                    <span>Weekend (Fri – Sat)</span>
                    <span>{formatCurrency(property.weekendPrice, property.currency)} / night</span>
                  </div>
                ) : (
                  <div className="flex justify-between rounded-lg bg-sand-100 px-4 py-3">
                    <span>Weekend (Fri – Sat)</span>
                    <span>+{Math.round((property.weekendMultiplier - 1) * 100)}%</span>
                  </div>
                )}
                {property.pricingRules.map((r) => (
                  <div
                    key={r.id}
                    className="flex justify-between rounded-lg bg-sand-100 px-4 py-3"
                  >
                    <span>{r.name}</span>
                    <span>
                      {r.price
                        ? formatCurrency(r.price, property.currency) + " / night"
                        : r.multiplier
                        ? `×${r.multiplier}`
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div id="location" className="mt-12">
            <h2 className="font-serif text-2xl">Location</h2>
            <div className="divider-gold !mx-0" />
            <p className="mt-3 text-charcoal-900/80">
              {property.address ?? property.location}
            </p>
            {property.latitude && property.longitude ? (
              <iframe
                title="Map"
                className="mt-4 h-80 w-full rounded-2xl border border-sand-200"
                src={`https://maps.google.com/maps?q=${property.latitude},${property.longitude}&z=14&output=embed`}
              />
            ) : (
              <div className="mt-4 flex h-60 items-center justify-center rounded-2xl bg-sand-100 text-sm text-charcoal-900/60">
                Map view coming soon
              </div>
            )}
          </div>
        </div>

        <aside>
          <BookingPanel
            propertySlug={property.slug}
            propertyName={property.name}
            basePrice={property.basePrice}
            currency={property.currency}
            maxGuests={property.maxGuests}
            minNights={property.minNights}
            whatsappNumber={property.whatsappNumber}
          />
        </aside>
      </section>
    </PublicShell>
  );
}

import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { PublicShell } from "@/components/layout/PublicShell";
import { PropertyCard } from "@/components/property/PropertyCard";

export const revalidate = 60;

async function getFeatured() {
  return prisma.property.findMany({
    where: { published: true, featured: true },
    take: 6,
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });
}

export default async function HomePage() {
  const featured = await getFeatured();

  return (
    <PublicShell>
      {/* HERO */}
      <section className="relative h-[88vh] min-h-[560px] w-full overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1920"
          alt="Vagaza Hospitality coastline"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="container-vagaza relative z-10 flex h-full flex-col items-center justify-center text-center text-sand-50">
          <div className="eyebrow text-gold-200">Vagaza Hospitality</div>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight sm:text-6xl">
            Egypt&apos;s most refined coastal stays — reserved for you.
          </h1>
          <div className="divider-gold"/>
          <p className="mt-2 max-w-xl text-sm tracking-wide text-sand-100/90 sm:text-base">
            Handpicked villas and chalets across the North Coast, Ain Sokhna,
            and beyond. Direct bookings, concierge support, no surprises.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link href="/properties" className="btn-primary">
              Explore properties
            </Link>
            <Link href="/#destinations" className="btn-outline border-sand-50 text-sand-50 hover:text-gold-900">
              Our destinations
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-vagaza py-20">
        <div className="text-center">
          <div className="eyebrow">Featured stays</div>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
            Signature villas & chalets
          </h2>
          <div className="divider-gold" />
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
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
        <div className="mt-12 text-center">
          <Link href="/properties" className="btn-outline">
            View all properties
          </Link>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section id="destinations" className="bg-sand-100 py-20">
        <div className="container-vagaza">
          <div className="text-center">
            <div className="eyebrow">Destinations</div>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
              Where we host
            </h2>
            <div className="divider-gold" />
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {[
              {
                name: "North Coast",
                img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600",
                desc: "Turquoise lagoons, private beaches, and chic summer social scene from Marassi to Hacienda.",
                href: "/properties?location=North+Coast",
              },
              {
                name: "Ain Sokhna",
                img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600",
                desc: "A year-round Red Sea escape just two hours from Cairo.",
                href: "/properties?location=Ain+Sokhna",
              },
            ].map((d) => (
              <Link
                key={d.name}
                href={d.href}
                className="group relative block h-80 overflow-hidden rounded-2xl"
              >
                <Image
                  src={d.img}
                  alt={d.name}
                  fill
                  sizes="(max-width:768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/85 via-charcoal-950/20 to-transparent" />
                <div className="absolute bottom-0 p-8 text-sand-50">
                  <div className="font-serif text-3xl">{d.name}</div>
                  <p className="mt-2 max-w-xs text-sm text-sand-100/80">{d.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="container-vagaza py-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="eyebrow">About Vagaza</div>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
            Coastal stays, elevated.
          </h2>
          <div className="divider-gold" />
          <p className="mt-4 text-charcoal-900/75">
            Vagaza Hospitality manages a curated collection of 100+ villas
            and chalets across Egypt&apos;s premier coastal destinations. Every
            home is hand-selected, professionally serviced, and backed by a
            concierge team — so your only job is to arrive.
          </p>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="bg-charcoal-950 py-20 text-sand-50">
        <div className="container-vagaza text-center">
          <div className="eyebrow text-gold-300">Reservations</div>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">
            Speak with our concierge
          </h2>
          <div className="divider-gold" />
          <p className="mt-4 text-sand-100/80">
            Our team is available daily, 9am – 11pm (Cairo time).
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a
              href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? ""}`}
              className="btn-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp us
            </a>
            <a href="mailto:reservations@vagaza.com" className="btn-outline border-sand-50 text-sand-50 hover:text-gold-900">
              reservations@vagaza.com
            </a>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

import Link from "next/link";
import Image from "next/image";
import { formatCurrency } from "@/lib/utils";

type Props = {
  slug: string;
  name: string;
  location: string;
  bedrooms: number;
  maxGuests: number;
  basePrice: number;
  currency: string;
  cover?: string;
};

export function PropertyCard({
  slug,
  name,
  location,
  bedrooms,
  maxGuests,
  basePrice,
  currency,
  cover,
}: Props) {
  return (
    <Link
      href={`/properties/${slug}`}
      className="group card overflow-hidden transition hover:-translate-y-1 hover:shadow-gold"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        {cover ? (
          <Image
            src={cover}
            alt={name}
            fill
            sizes="(max-width:768px) 100vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-sand-200" />
        )}
        <div className="absolute bottom-3 left-3 rounded-full bg-sand-50/90 px-3 py-1 text-xs uppercase tracking-widest text-gold-700">
          {location}
        </div>
      </div>
      <div className="p-6">
        <h3 className="font-serif text-xl text-charcoal-900 group-hover:text-gold-700">
          {name}
        </h3>
        <p className="mt-1 text-sm text-charcoal-900/60">
          {bedrooms} bedrooms · up to {maxGuests} guests
        </p>
        <div className="mt-4 flex items-baseline justify-between border-t border-sand-200 pt-4">
          <span className="text-xs uppercase tracking-[0.2em] text-gold-700">
            From
          </span>
          <span className="font-serif text-lg text-charcoal-900">
            {formatCurrency(basePrice, currency)}
            <span className="ml-1 text-xs tracking-normal text-charcoal-900/60">
              /night
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}

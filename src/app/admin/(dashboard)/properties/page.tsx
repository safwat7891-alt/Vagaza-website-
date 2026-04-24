import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPropertiesPage() {
  const properties = await prisma.property.findMany({
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <div className="eyebrow">Inventory</div>
          <h1 className="mt-1 font-serif text-3xl">Properties</h1>
          <p className="mt-1 text-sm text-charcoal-900/60">
            {properties.length} unit{properties.length === 1 ? "" : "s"} in the portfolio
          </p>
        </div>
        <Link href="/admin/properties/new" className="btn-primary">
          New property
        </Link>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {properties.map((p) => (
          <Link
            key={p.id}
            href={`/admin/properties/${p.id}/edit`}
            className="card overflow-hidden transition hover:-translate-y-1"
          >
            <div className="relative aspect-[16/10] w-full bg-sand-200">
              {p.images[0]?.url && (
                <Image
                  src={p.images[0].url}
                  alt={p.name}
                  fill
                  sizes="(max-width:768px) 100vw, 33vw"
                  className="object-cover"
                />
              )}
              {!p.published && (
                <div className="absolute left-3 top-3 rounded-full bg-charcoal-900/80 px-2 py-0.5 text-[10px] uppercase tracking-widest text-sand-50">
                  Draft
                </div>
              )}
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between">
                <div className="eyebrow">{p.location}</div>
                <span className="text-[10px] uppercase tracking-widest text-charcoal-900/60">
                  {p.type}
                </span>
              </div>
              <div className="mt-1 font-serif text-lg">{p.name}</div>
              <div className="mt-2 flex items-center justify-between text-sm text-charcoal-900/70">
                <span>
                  {p.bedrooms} bd · {p.maxGuests} guests
                </span>
                <span className="font-medium">
                  {formatCurrency(p.basePrice, p.currency)}/night
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

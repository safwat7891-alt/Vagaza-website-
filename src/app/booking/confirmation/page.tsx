import Link from "next/link";
import { PublicShell } from "@/components/layout/PublicShell";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: { ref?: string };
}) {
  const reference = searchParams.ref;
  const booking = reference
    ? await prisma.booking.findUnique({
        where: { reference },
        include: { property: true },
      })
    : null;

  return (
    <PublicShell>
      <section className="container-vagaza py-24">
        <div className="card mx-auto max-w-xl p-10 text-center">
          <div className="eyebrow">Reservation</div>
          <h1 className="mt-2 font-serif text-3xl">Request received</h1>
          <div className="divider-gold" />
          {booking ? (
            <>
              <p className="mt-4 text-charcoal-900/75">
                Thank you, {booking.guestName}. We&apos;ve emailed a copy to{" "}
                <strong>{booking.guestEmail}</strong>. Our reservations team
                will confirm your booking within a few hours.
              </p>
              <div className="mt-8 divide-y divide-sand-200 rounded-xl bg-sand-100 text-left text-sm">
                <Row label="Reference" value={booking.reference} />
                <Row label="Property" value={booking.property.name} />
                <Row label="Check-in" value={formatDate(booking.checkIn)} />
                <Row label="Check-out" value={formatDate(booking.checkOut)} />
                <Row label="Nights" value={String(booking.nights)} />
                <Row
                  label="Total"
                  value={formatCurrency(booking.totalPrice, booking.currency)}
                />
                <Row label="Status" value={booking.status} />
              </div>
            </>
          ) : (
            <p className="mt-4 text-charcoal-900/70">
              We could not find that reservation reference.
            </p>
          )}
          <Link href="/properties" className="btn-outline mt-10">
            Continue browsing
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between px-5 py-3">
      <span className="text-charcoal-900/60">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

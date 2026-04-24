"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatCurrency, buildWhatsAppLink } from "@/lib/utils";

interface QuoteData {
  nights: number;
  nightly: { date: string; price: number; ruleApplied?: string }[];
  subtotal: number;
  cleaningFee: number;
  serviceFee: number;
  discount: number;
  total: number;
  currency: string;
}

interface Props {
  propertySlug: string;
  propertyName: string;
  basePrice: number;
  currency: string;
  maxGuests: number;
  minNights: number;
  whatsappNumber?: string | null;
}

export function BookingPanel({
  propertySlug,
  propertyName,
  basePrice,
  currency,
  maxGuests,
  minNights,
  whatsappNumber,
}: Props) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const fetchQuote = useCallback(async () => {
    if (!checkIn || !checkOut) return;
    setLoadingQuote(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/properties/${propertySlug}/quote?checkIn=${checkIn}&checkOut=${checkOut}`,
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to calculate price");
        setQuote(null);
        setAvailable(null);
        return;
      }
      setQuote(data.quote);
      setAvailable(data.available);
    } catch {
      setError("Unable to calculate price");
    } finally {
      setLoadingQuote(false);
    }
  }, [checkIn, checkOut, propertySlug]);

  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  const whatsappHref = useMemo(() => {
    const message = `Hi Vagaza, I'd like to book "${propertyName}"${
      checkIn && checkOut ? ` from ${checkIn} to ${checkOut}` : ""
    } for ${guests} guest(s). Could you share availability and next steps?`;
    return buildWhatsAppLink(
      whatsappNumber ?? process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
      message,
    );
  }, [propertyName, checkIn, checkOut, guests, whatsappNumber]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!quote || !available) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertySlug,
          checkIn,
          checkOut,
          guestName,
          guestEmail,
          guestPhone,
          guestCount: guests,
          specialRequests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Booking failed");
        return;
      }
      router.push(`/booking/confirmation?ref=${data.booking.reference}`);
    } catch {
      setError("Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card sticky top-24 p-6 lg:p-7">
      <div className="flex items-baseline justify-between">
        <div>
          <div className="eyebrow">From</div>
          <div className="font-serif text-3xl text-charcoal-900">
            {formatCurrency(basePrice, currency)}
            <span className="ml-1 text-sm tracking-normal text-charcoal-900/60">
              /night
            </span>
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Check-in</label>
            <input
              type="date"
              className="field"
              min={today}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label">Check-out</label>
            <input
              type="date"
              className="field"
              min={checkIn || today}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="label">Guests</label>
          <input
            type="number"
            className="field"
            min={1}
            max={maxGuests}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
          />
          <p className="mt-1 text-xs text-charcoal-900/50">
            Up to {maxGuests} guests · {minNights}+ night minimum
          </p>
        </div>

        {quote && (
          <div className="rounded-xl bg-sand-100 p-4 text-sm">
            <div className="flex justify-between">
              <span>
                {formatCurrency(Math.round(quote.subtotal / quote.nights), currency)} × {quote.nights} nights
              </span>
              <span>{formatCurrency(quote.subtotal, currency)}</span>
            </div>
            {quote.discount > 0 && (
              <div className="mt-1 flex justify-between text-gold-700">
                <span>Discount</span>
                <span>−{formatCurrency(quote.discount, currency)}</span>
              </div>
            )}
            {quote.cleaningFee > 0 && (
              <div className="mt-1 flex justify-between">
                <span>Cleaning fee</span>
                <span>{formatCurrency(quote.cleaningFee, currency)}</span>
              </div>
            )}
            {quote.serviceFee > 0 && (
              <div className="mt-1 flex justify-between">
                <span>Service fee</span>
                <span>{formatCurrency(quote.serviceFee, currency)}</span>
              </div>
            )}
            <div className="mt-3 flex justify-between border-t border-sand-300 pt-3 font-serif text-base text-charcoal-900">
              <span>Total</span>
              <span>{formatCurrency(quote.total, currency)}</span>
            </div>
            {available === false && (
              <p className="mt-3 text-xs text-red-700">
                These dates are unavailable. Please try another window.
              </p>
            )}
          </div>
        )}

        {checkIn && checkOut && (
          <div className="space-y-3 border-t border-sand-200 pt-4">
            <input
              className="field"
              placeholder="Full name"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              required
            />
            <input
              type="email"
              className="field"
              placeholder="Email"
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              required
            />
            <input
              type="tel"
              className="field"
              placeholder="Phone"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              required
            />
            <textarea
              className="field min-h-[80px]"
              placeholder="Special requests (optional)"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
            />
          </div>
        )}

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={
            submitting || loadingQuote || !quote || available === false
          }
        >
          {submitting ? "Sending..." : "Request booking"}
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline w-full"
        >
          Book via WhatsApp
        </a>
        <p className="text-center text-[11px] text-charcoal-900/50">
          You won&apos;t be charged yet — our team will confirm within a few hours.
        </p>
      </form>
    </div>
  );
}

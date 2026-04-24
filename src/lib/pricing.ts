import type { PricingRule, Property } from "@prisma/client";
import { addDays, isWeekend, startOfDayUTC } from "./utils";

export interface NightlyPrice {
  date: string;       // ISO yyyy-MM-dd
  price: number;      // minor units
  ruleApplied?: string;
}

export interface Quote {
  nights: number;
  nightly: NightlyPrice[];
  subtotal: number;
  cleaningFee: number;
  serviceFee: number;
  discount: number;
  total: number;
  currency: string;
}

type PropertyWithRules = Property & { pricingRules?: PricingRule[] };

/**
 * Core pricing engine — computes the nightly price for each date of a stay,
 * applying seasonal overrides, holiday overrides, weekend multipliers, and
 * long-stay discounts. Rules are applied in priority order.
 */
export function priceStay(
  property: PropertyWithRules,
  checkIn: Date,
  checkOut: Date,
): Quote {
  const start = startOfDayUTC(checkIn);
  const end = startOfDayUTC(checkOut);
  const nights: NightlyPrice[] = [];

  const activeRules = (property.pricingRules ?? [])
    .filter((r) => r.active)
    .sort((a, b) => b.priority - a.priority);

  for (let d = new Date(start); d < end; d = addDays(d, 1)) {
    const iso = d.toISOString().slice(0, 10);
    let price = property.basePrice;
    let ruleApplied: string | undefined;

    // 1) Date-specific override rules (SEASONAL, HOLIDAY) — highest priority.
    const override = activeRules.find((r) => {
      if (r.type !== "SEASONAL" && r.type !== "HOLIDAY") return false;
      if (!r.startDate || !r.endDate) return false;
      return d >= startOfDayUTC(r.startDate) && d <= startOfDayUTC(r.endDate);
    });

    if (override) {
      if (override.price != null) {
        price = override.price;
      } else if (override.multiplier != null) {
        price = Math.round(price * override.multiplier);
      }
      ruleApplied = override.name;
    } else if (isWeekend(d)) {
      // 2) Weekend rate (explicit or multiplier-based).
      if (property.weekendPrice != null) {
        price = property.weekendPrice;
        ruleApplied = "Weekend rate";
      } else if (property.weekendMultiplier && property.weekendMultiplier !== 1) {
        price = Math.round(price * property.weekendMultiplier);
        ruleApplied = "Weekend rate";
      }
    }

    nights.push({ date: iso, price, ruleApplied });
  }

  const subtotal = nights.reduce((sum, n) => sum + n.price, 0);
  const nightsCount = nights.length;

  // 3) Long-stay discount (applies to the subtotal).
  let discount = 0;
  const longStay = activeRules.find(
    (r) => r.type === "LONG_STAY" && r.minNights && nightsCount >= r.minNights,
  );
  if (longStay?.multiplier) {
    discount = Math.round(subtotal * (1 - longStay.multiplier));
  }

  const cleaningFee = property.cleaningFee ?? 0;
  const serviceFee = property.serviceFeePercent
    ? Math.round(subtotal * (property.serviceFeePercent / 100))
    : 0;

  const total = subtotal - discount + cleaningFee + serviceFee;

  return {
    nights: nightsCount,
    nightly: nights,
    subtotal,
    cleaningFee,
    serviceFee,
    discount,
    total,
    currency: property.currency,
  };
}

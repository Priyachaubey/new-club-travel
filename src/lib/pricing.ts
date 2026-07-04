export type AddOns = {
  insurance: boolean;
  visa: boolean;
  flight: boolean;
  transfer: boolean;
};

export const ADD_ON_PRICES: Record<keyof AddOns, number> = {
  insurance: 375000, // ₹3,750.00 per traveler
  visa: 1000000, // ₹10,000.00 per traveler
  flight: 5400000, // ₹54,000.00 per traveler (placeholder — real flight pricing needs a GDS integration)
  transfer: 290000, // ₹2,900.00 per traveler
};

export function calculateBookingTotal({
  basePrice,
  travelers,
  addOns,
  discountAmount = 0,
}: {
  basePrice: number; // paise, per person
  travelers: number;
  addOns: Partial<AddOns>;
  discountAmount?: number;
}) {
  const packageSubtotal = basePrice * travelers;
  const addOnKeys = Object.keys(ADD_ON_PRICES) as (keyof AddOns)[];
  const addOnSubtotal = addOnKeys.reduce(
    (sum, key) => sum + (addOns[key] ? ADD_ON_PRICES[key] * travelers : 0),
    0
  );

  const subtotal = packageSubtotal + addOnSubtotal;
  const total = Math.max(0, subtotal - discountAmount);

  return { packageSubtotal, addOnSubtotal, subtotal, discountAmount, total };
}

export function applyCoupon(
  subtotal: number,
  coupon: { type: string; value: number } | null
): number {
  if (!coupon) return 0;
  if (coupon.type === "PERCENT") {
    return Math.round((subtotal * Math.min(coupon.value, 100)) / 100);
  }
  return Math.min(coupon.value, subtotal); // FLAT, capped at subtotal
}

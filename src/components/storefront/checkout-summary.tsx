"use client";

import { useCurrency } from "./currency-provider";
import { formatPrice } from "@/lib/utils";

export function CheckoutSummary({
  title,
  category,
  image,
  priceINR,
  priceUSD,
}: {
  title: string;
  category: string;
  image?: string;
  priceINR: number;
  priceUSD: number;
}) {
  const { currency } = useCurrency();
  const price = currency === "INR" ? priceINR : priceUSD;

  return (
    <aside className="mt-5 rounded-2xl border border-line bg-white p-4 sm:p-5" aria-label="Order summary">
      <p className="text-xs font-semibold uppercase tracking-wider text-ink/45">Order summary</p>
      <div className="mt-3 flex items-center gap-3">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand/10 font-display text-xl font-bold text-brand">
            {title.charAt(0)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 font-semibold leading-snug">{title}</h2>
          <p className="mt-1 text-xs text-ink/55">{category}</p>
        </div>
        <p className="shrink-0 font-display text-lg font-bold">{formatPrice(price, currency)}</p>
      </div>
      <div className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
        <div className="flex justify-between text-ink/60">
          <span>Payment fee</span>
          <span>{formatPrice(0, currency)}</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>Total</span>
          <span>{formatPrice(price, currency)}</span>
        </div>
      </div>
      <ul className="mt-3 space-y-1 border-t border-line pt-3 text-xs leading-relaxed text-ink/55">
        <li>Digital product; refund exceptions apply for duplicate payments or failed delivery.</li>
      </ul>
    </aside>
  );
}

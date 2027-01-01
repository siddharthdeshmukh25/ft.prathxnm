"use client";

import Link from "next/link";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import { useCurrency } from "./currency-provider";

export function PurchasePanel({
  slug,
  priceINR,
  priceUSD,
}: {
  slug: string;
  priceINR: number;
  priceUSD: number;
}) {
  const { currency } = useCurrency();
  const price = currency === "INR" ? priceINR : priceUSD;

  return (
    <>
      <div className="mt-6 flex items-baseline gap-2">
        <span className="text-3xl font-extrabold tracking-tight">{formatPrice(price, currency)}</span>
        <span className="text-sm text-ink/45">{currency === "INR" ? "(India price)" : "(International price)"}</span>
      </div>

      <Link href={`/checkout/${slug}`} className="mt-6 hidden md:block">
        <Button variant="brand" size="lg" className="w-full sm:w-auto">
          Buy Now <ArrowRight size={18} />
        </Button>
      </Link>

      <ul className="mt-6 space-y-2.5 text-sm text-ink/65">
        <li className="flex items-center gap-2">
          <Mail size={16} className="text-brand" /> Instant email delivery after payment
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-brand" /> PDF invoice included
        </li>
        <li className="flex items-center gap-2">
          <ShieldCheck size={16} className="text-brand" /> Secure checkout · Instant email delivery
        </li>
      </ul>

      {/* Sticky mobile Buy Now bar (blueprint section 03) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-ink/45">
              {currency === "INR" ? "India price" : "International price"}
            </p>
            <p className="text-lg font-extrabold">{formatPrice(price, currency)}</p>
          </div>
          <Link href={`/checkout/${slug}`}>
            <Button variant="brand">
              Buy Now <ArrowRight size={16} />
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}

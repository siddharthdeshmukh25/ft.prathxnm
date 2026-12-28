"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCurrency } from "./currency-provider";

type Props = {
  resource: {
    id: string;
    title: string;
    slug: string;
    description: string;
    images: string[];
    priceINR: number;
    priceUSD: number;
    category: string;
  };
};

export function ResourceCard({ resource }: Props) {
  const { currency } = useCurrency();
  const price = currency === "INR" ? resource.priceINR : resource.priceUSD;

  return (
    <Link
      href={`/resources/${resource.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-1 hover:shadow-lg hover:shadow-black/5"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#eef2f1]">
        {resource.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resource.images[0]}
            alt={resource.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-2xl font-bold text-ink/20">
            {resource.title.charAt(0)}
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink/70 backdrop-blur">
          {resource.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-bold">{resource.title}</h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-ink/60">{resource.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-lg font-extrabold">{formatPrice(price, currency)}</p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand">
            View <ArrowUpRight size={15} />
          </span>
        </div>
      </div>
    </Link>
  );
}

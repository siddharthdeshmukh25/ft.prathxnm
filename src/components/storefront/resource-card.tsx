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
      className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-none transition duration-300 hover:border-neutral-300 hover:-translate-y-0.5 hover:shadow-sm"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#eef2f1]">
        {resource.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={resource.images[0]}
            alt={resource.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand/10 via-white to-canvas font-display text-3xl font-extrabold text-brand/30">
            {resource.title.charAt(0)}
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink/25 to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />
        <span className="absolute left-2.5 top-2.5 rounded-full border border-white/60 bg-white/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink/70 shadow-sm backdrop-blur sm:left-3 sm:top-3 sm:text-[11px]">
          {resource.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-5">
        <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug tracking-tight sm:text-base">
          {resource.title}
        </h3>
        <p className="mt-1.5 hidden line-clamp-2 flex-1 text-sm leading-relaxed text-ink/55 sm:block">
          {resource.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 sm:pt-4">
          <p className="font-display text-base font-extrabold leading-none sm:text-lg">
            {formatPrice(price, currency)}
          </p>
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand transition duration-300 group-hover:bg-brand group-hover:text-white sm:h-8 sm:w-auto sm:gap-1 sm:px-3">
            <span className="hidden text-xs font-semibold sm:inline">View</span>
            <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}

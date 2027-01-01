"use client";

import { useMemo, useState } from "react";
import { PackageOpen, Search } from "lucide-react";
import { ResourceCard } from "./resource-card";
import type { ResourceView } from "@/lib/queries";

export function ResourceCatalog({ resources }: { resources: ResourceView[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(() => ["All", ...Array.from(new Set(resources.map((r) => r.category)))], [resources]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      const inCategory = category === "All" || r.category === category;
      const inQuery = !q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
  }, [resources, query, category]);

  if (resources.length === 0) {
    return (
      <div className="relative isolate mx-auto mt-8 max-w-3xl overflow-hidden py-14 text-center sm:py-20">
        <div aria-hidden="true" className="absolute inset-x-8 top-1/2 -z-10 h-36 -translate-y-1/2 rounded-full bg-gradient-to-r from-transparent via-brand/5 to-transparent blur-2xl" />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand ring-8 ring-brand/[0.035]">
          <PackageOpen size={25} strokeWidth={1.7} />
        </div>
        <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">A new collection is taking shape</p>
        <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          A fresh drop is on the way.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink/55 sm:text-base">
          We’re putting together practical resources for your next project. Check back soon.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resources..."
            aria-label="Search resources"
            className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-6 text-sm outline-none transition placeholder:text-ink/35 focus:border-brand focus:ring-2 focus:ring-brand/15"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                category === c ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/65 hover:border-ink/30"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-line bg-white p-12 text-center text-sm text-ink/55">
          No resources match your search. Try another keyword or category.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {filtered.map((r) => (
            <ResourceCard key={r.id} resource={r} />
          ))}
        </div>
      )}
    </div>
  );
}

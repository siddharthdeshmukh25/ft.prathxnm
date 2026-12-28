"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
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

import type { Metadata } from "next";
import { ResourceCatalog } from "@/components/storefront/resource-catalog";
import { getResources } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Resources Catalog",
  description:
    "Browse all digital resources: ebooks, templates, swipe files and tools with zero-login checkout and instant email delivery.",
  alternates: { canonical: "/resources" },
};

export default async function ResourcesPage() {
  const resources = await getResources();
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">Catalog</p>
      <h1 className="mt-2 text-4xl font-extrabold">All resources</h1>
      <p className="mt-3 max-w-xl text-ink/60">
        Pick a resource. Pay without an account. Get the file and invoice in your inbox right away. Use search and
        category filters to find the right resource fast.
      </p>
      <ResourceCatalog resources={resources} />
    </section>
  );
}

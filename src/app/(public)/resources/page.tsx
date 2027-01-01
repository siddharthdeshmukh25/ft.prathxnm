import type { Metadata } from "next";
import { ResourceCatalog } from "@/components/storefront/resource-catalog";
import { getResources } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Resources Catalog",
  description:
    "Browse practical ebooks, templates, swipe files, and tools. Choose what fits, check out securely, and get your download by email.",
  alternates: { canonical: "/resources" },
};

export default async function ResourcesPage() {
  const resources = await getResources();
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">Catalog</p>
      <h1 className="mt-2 text-4xl font-extrabold">All resources</h1>
      <p className="mt-3 max-w-xl text-ink/60">
        Find a guide, template, or tool for your next project. Checkout is simple, and your download and invoice arrive by email.
      </p>
      <ResourceCatalog resources={resources} />
    </section>
  );
}

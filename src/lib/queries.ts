import "server-only";
import { demoResources, demoSiteSettings } from "./demo-data";

export type ResourceView = {
  id: string;
  title: string;
  slug: string;
  description: string;
  images: string[];
  priceINR: number;
  priceUSD: number;
  category: string;
  salesCount: number;
};

function toView(r: (typeof demoResources)[number]): ResourceView {
  return {
    id: r._id,
    title: r.title,
    slug: r.slug,
    description: r.description,
    images: r.images,
    priceINR: r.priceINR,
    priceUSD: r.priceUSD,
    category: r.category,
    salesCount: r.salesCount,
  };
}

export async function getResources(): Promise<ResourceView[]> {
  return demoResources.filter((r) => r.isActive).map(toView);
}

export async function getResourceBySlug(slug: string): Promise<ResourceView | null> {
  const found = demoResources.find((r) => r.slug === slug && r.isActive);
  return found ? toView(found) : null;
}

export async function getSiteSettings() {
  return demoSiteSettings;
}

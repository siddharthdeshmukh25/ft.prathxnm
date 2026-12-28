import type { MetadataRoute } from "next";
import { getResources } from "@/lib/queries";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const resources = await getResources();
  const staticRoutes = [
    "",
    "/resources",
    "/contact",
    "/support",
    "/policies/privacy-policy",
    "/policies/terms-and-conditions",
    "/policies/refund-policy",
    "/policies/delivery-policy",
    "/policies/cookie-policy",
    "/policies/disclaimer",
  ];

  return [
    ...staticRoutes.map((path) => ({ url: `${baseUrl}${path}`, lastModified: new Date(), changeFrequency: "weekly" as const })),
    ...resources.map((r) => ({
      url: `${baseUrl}/resources/${r.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
    })),
  ];
}

import "server-only";
import { unstable_cache } from "next/cache";
import { connectDb, isDbConfigured } from "./db";
import { Resource, SiteSettings, GatewayConfig } from "@/models";
import { fallbackResources, demoSiteSettings } from "./demo-data";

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

export type SiteSettingsView = typeof demoSiteSettings;

function toView(r: {
  _id: unknown;
  title: string;
  slug: string;
  description: string;
  images?: { url?: string }[] | string[];
  priceINR: number;
  priceUSD: number;
  category?: string;
  salesCount?: number;
}): ResourceView {
  const images = (r.images || [])
    .map((img) => (typeof img === "string" ? img : img?.url || ""))
    .filter(Boolean);
  return {
    id: String(r._id),
    title: r.title,
    slug: r.slug,
    description: r.description,
    images,
    priceINR: r.priceINR,
    priceUSD: r.priceUSD,
    category: r.category || "Resource",
    salesCount: r.salesCount || 0,
  };
}

async function readResources(): Promise<ResourceView[]> {
  if (isDbConfigured()) {
    try {
      await connectDb();
      const docs = await Resource.find({ isActive: true }).select("_id title slug description images priceINR priceUSD category salesCount").sort({ createdAt: -1 }).lean();
      if (docs.length > 0) return docs.map((d) => toView(d as never));
    } catch (err) {
      console.error("[queries] getResources could not read the database:", err);
    }
  }
  return fallbackResources.filter((r) => r.isActive).map(toView);
}

export const getResources = unstable_cache(readResources, ["public-resources-v1"], { revalidate: 60, tags: ["resources"] });

async function readResourceBySlug(slug: string): Promise<ResourceView | null> {
  if (isDbConfigured()) {
    try {
      await connectDb();
      const doc = await Resource.findOne({ slug, isActive: true }).select("_id title slug description images priceINR priceUSD category salesCount").lean();
      if (doc) return toView(doc as never);
    } catch (err) {
      console.error("[queries] getResourceBySlug could not read the database:", err);
    }
  }
  const found = fallbackResources.find((r) => r.slug === slug && r.isActive);
  return found ? toView(found) : null;
}

const cachedResourceBySlug = unstable_cache(readResourceBySlug, ["public-resource-by-slug-v1"], { revalidate: 60, tags: ["resources"] });
export function getResourceBySlug(slug: string) { return cachedResourceBySlug(slug); }

async function readSiteSettings(): Promise<SiteSettingsView> {
  if (isDbConfigured()) {
    try {
      await connectDb();
      const doc = await SiteSettings.findOne().select("brandName tagline logoUrl faviconUrl ogImageUrl heroHeadline heroSubtext aboutTitle aboutContent aboutImageUrl supportEmail phone address socials turnstileSiteKey").sort({ updatedAt: -1 }).lean();
      if (doc) {
        // Never send the encrypted Turnstile secret to any component.
        const { turnstileSecretEnc: _secret, ...d } = doc as unknown as Partial<SiteSettingsView> & {
          turnstileSecretEnc?: string;
        };
        void _secret;
        return {
          ...demoSiteSettings,
          ...d,
          socials: { ...demoSiteSettings.socials, ...(d.socials || {}) },
        } as SiteSettingsView;
      }
    } catch (err) {
      console.error("[queries] getSiteSettings fell back to demo data:", err);
    }
  }
  return demoSiteSettings;
}

export const getSiteSettings = unstable_cache(readSiteSettings, ["public-site-settings-v1"], { revalidate: 60, tags: ["site-settings"] });

export type PublicGatewayInfo = {
  razorpayEnabled: boolean;
  paypalEnabled: boolean;
  razorpayKeyId: string;
  allowRazorpayInternational: boolean;
  routingMode: "split" | "razorpay_all" | "dual";
  demo: boolean;
};

async function readPublicGatewayInfo(): Promise<PublicGatewayInfo> {
  const fallback: PublicGatewayInfo = {
    razorpayEnabled: false,
    paypalEnabled: false,
    razorpayKeyId: "",
    allowRazorpayInternational: false,
    routingMode: "split",
    demo: true,
  };
  if (!isDbConfigured()) return fallback;
  try {
    await connectDb();
    const doc = await GatewayConfig.findOne().select("razorpay.enabled razorpay.keyId razorpay.allowInternational paypal.enabled routingMode").sort({ updatedAt: -1 }).lean();
    if (!doc) return fallback;
    const cfg = doc as unknown as {
      razorpay?: { enabled?: boolean; keyId?: string; allowInternational?: boolean };
      paypal?: { enabled?: boolean };
      routingMode?: "split" | "razorpay_all" | "dual";
    };
    const rzp = Boolean(cfg.razorpay?.enabled && cfg.razorpay?.keyId);
    const ppl = Boolean(cfg.paypal?.enabled);
    return {
      razorpayEnabled: rzp,
      paypalEnabled: ppl,
      razorpayKeyId: rzp ? cfg.razorpay?.keyId || "" : "",
      allowRazorpayInternational: Boolean(cfg.razorpay?.allowInternational),
      routingMode: cfg.routingMode || "split",
      demo: !rzp && !ppl,
    };
  } catch (err) {
    console.error("[queries] getPublicGatewayInfo failed:", err);
    return fallback;
  }
}

export const getPublicGatewayInfo = unstable_cache(readPublicGatewayInfo, ["public-gateway-info-v1"], { revalidate: 60, tags: ["gateway-settings"] });

import "server-only";
import { connectDb, isDbConfigured } from "./db";
import { Resource, SiteSettings, GatewayConfig } from "@/models";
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

export async function getResources(): Promise<ResourceView[]> {
  if (isDbConfigured()) {
    try {
      await connectDb();
      const docs = await Resource.find({ isActive: true }).sort({ createdAt: -1 }).lean();
      if (docs.length > 0) return docs.map((d) => toView(d as never));
    } catch (err) {
      console.error("[queries] getResources fell back to demo data:", err);
    }
  }
  return demoResources.filter((r) => r.isActive).map(toView);
}

export async function getResourceBySlug(slug: string): Promise<ResourceView | null> {
  if (isDbConfigured()) {
    try {
      await connectDb();
      const doc = await Resource.findOne({ slug, isActive: true }).lean();
      if (doc) return toView(doc as never);
    } catch (err) {
      console.error("[queries] getResourceBySlug fell back to demo data:", err);
    }
  }
  const found = demoResources.find((r) => r.slug === slug && r.isActive);
  return found ? toView(found) : null;
}

export async function getSiteSettings(): Promise<SiteSettingsView> {
  if (isDbConfigured()) {
    try {
      await connectDb();
      const doc = await SiteSettings.findOne().sort({ updatedAt: -1 }).lean();
      if (doc) {
        const d = doc as unknown as Partial<SiteSettingsView>;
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

export type PublicGatewayInfo = {
  razorpayEnabled: boolean;
  paypalEnabled: boolean;
  razorpayKeyId: string;
  allowRazorpayInternational: boolean;
  routingMode: "split" | "razorpay_all" | "dual";
  demo: boolean;
};

export async function getPublicGatewayInfo(): Promise<PublicGatewayInfo> {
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
    const doc = await GatewayConfig.findOne().sort({ updatedAt: -1 }).lean();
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

import "server-only";
import { connectDb, isDbConfigured } from "./db";
import {
  EmailConfig,
  EmailLog,
  GatewayConfig,
  Inquiry,
  Order,
  Resource,
  Subscriber,
} from "@/models";
import { demoSiteSettings } from "./demo-data";
import type { SiteSettingsView } from "./queries";

export type AdminResource = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  images: { url: string; publicId: string }[];
  priceINR: number;
  priceUSD: number;
  deliveryUrl: string;
  deliveryInstructions: string;
  isActive: boolean;
  salesCount: number;
  createdAt: string;
};

export type AdminOrder = {
  id: string;
  orderId: string;
  paymentId: string;
  resourceTitle: string;
  customer: { name: string; email: string; gender: string; phone: string; pinCode: string };
  gateway: string;
  currency: "INR" | "USD";
  amount: number;
  paymentStatus: string;
  deliveryStatus: string;
  invoiceNumber: string;
  createdAt: string;
};

export type AdminInquiry = {
  id: string;
  type: "contact" | "support";
  ticketId: string;
  name: string;
  email: string;
  age: number;
  orderId: string;
  issueType: string;
  message: string;
  status: string;
  adminNote: string;
  createdAt: string;
};

export type AdminSubscriber = { id: string; email: string; sourcePage: string; subscribedAt: string };

export type AdminEmailLog = {
  id: string;
  to: string;
  subject: string;
  kind: string;
  status: "sent" | "failed";
  error: string;
  orderId: string;
  resourceTitle: string;
  createdAt: string;
};

export type DashboardStats = {
  totalOrders: number;
  paidOrders: number;
  revenueINR: number;
  revenueUSD: number;
  pendingTickets: number;
  subscriberCount: number;
  activeResources: number;
  recentOrders: AdminOrder[];
  weekTraffic: { label: string; views: number }[];
};

export function isDemoMode() {
  return !isDbConfigured();
}

const iso = (d: unknown) => (d ? new Date(d as string).toISOString() : "");

function mapOrder(doc: Record<string, unknown>): AdminOrder {
  const customer = (doc.customer || {}) as Record<string, string>;
  return {
    id: String(doc._id),
    orderId: doc.orderId as string,
    paymentId: (doc.paymentId as string) || "",
    resourceTitle: (doc.resourceTitle as string) || "",
    customer: {
      name: customer.name || "",
      email: customer.email || "",
      gender: customer.gender || "",
      phone: customer.phone || "",
      pinCode: customer.pinCode || "",
    },
    gateway: doc.gateway as string,
    currency: doc.currency as "INR" | "USD",
    amount: Number(doc.amount || 0),
    paymentStatus: (doc.paymentStatus as string) || "pending",
    deliveryStatus: (doc.deliveryStatus as string) || "pending",
    invoiceNumber: (doc.invoiceNumber as string) || "",
    createdAt: iso(doc.createdAt),
  };
}

export async function listAdminResources(): Promise<AdminResource[]> {
  if (!isDbConfigured()) return [];
  await connectDb();
  const docs = await Resource.find().select("_id title slug category description images priceINR priceUSD deliveryUrl deliveryInstructions isActive salesCount createdAt").sort({ createdAt: -1 }).lean();
  return docs.map((d) => {
    const r = d as unknown as Record<string, unknown>;
    const imgs = (r.images || []) as { url?: string; publicId?: string }[];
    return {
      id: String(r._id),
      title: r.title as string,
      slug: r.slug as string,
      category: (r.category as string) || "Resource",
      description: r.description as string,
      images: imgs.map((i) => ({ url: i.url || "", publicId: i.publicId || "" })),
      priceINR: Number(r.priceINR || 0),
      priceUSD: Number(r.priceUSD || 0),
      deliveryUrl: (r.deliveryUrl as string) || "",
      deliveryInstructions: (r.deliveryInstructions as string) || "",
      isActive: Boolean(r.isActive),
      salesCount: Number(r.salesCount || 0),
      createdAt: iso(r.createdAt),
    };
  });
}

export async function listOrders(search = ""): Promise<AdminOrder[]> {
  if (!isDbConfigured()) return [];
  await connectDb();
  const q = search.trim();
  const filter: Record<string, unknown> = q
    ? {
        $or: [
          { orderId: { $regex: q, $options: "i" } },
          { paymentId: { $regex: q, $options: "i" } },
          { "customer.email": { $regex: q, $options: "i" } },
          { "customer.name": { $regex: q, $options: "i" } },
        ],
      }
    : {};
  const docs = await Order.find(filter).select("_id orderId paymentId resourceTitle customer gateway currency amount paymentStatus deliveryStatus invoiceNumber createdAt").sort({ createdAt: -1 }).limit(200).lean();
  return (docs as unknown as Record<string, unknown>[]).map(mapOrder);
}

export async function listInquiries(): Promise<AdminInquiry[]> {
  if (!isDbConfigured()) return [];
  await connectDb();
  const docs = await Inquiry.find().select("_id type ticketId name email age orderId issueType message status adminNote createdAt").sort({ createdAt: -1 }).limit(300).lean();
  return (docs as unknown as Record<string, unknown>[]).map((d) => ({
    id: String(d._id),
    type: (d.type as "contact" | "support") || "contact",
    ticketId: (d.ticketId as string) || "",
    name: (d.name as string) || "",
    email: (d.email as string) || "",
    age: Number(d.age || 0),
    orderId: (d.orderId as string) || "",
    issueType: (d.issueType as string) || "",
    message: (d.message as string) || "",
    status: (d.status as string) || "new",
    adminNote: (d.adminNote as string) || "",
    createdAt: iso(d.createdAt),
  }));
}

export async function listSubscribers(search = ""): Promise<AdminSubscriber[]> {
  if (!isDbConfigured()) return [];
  await connectDb();
  const q = search.trim();
  const filter: Record<string, unknown> = q ? { email: { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } } : {};
  const docs = await Subscriber.find(filter).select("_id email sourcePage subscribedAt createdAt").sort({ subscribedAt: -1 }).limit(2000).lean();
  return (docs as unknown as Record<string, unknown>[]).map((d) => ({
    id: String(d._id),
    email: (d.email as string) || "",
    sourcePage: (d.sourcePage as string) || "/",
    subscribedAt: iso(d.subscribedAt || d.createdAt),
  }));
}

export async function listEmailLogs(limit = 15): Promise<AdminEmailLog[]> {
  if (!isDbConfigured()) return [];
  await connectDb();
  const docs = await EmailLog.find().select("_id to subject kind status error orderId resourceTitle createdAt").sort({ createdAt: -1 }).limit(limit).lean();
  return (docs as unknown as Record<string, unknown>[]).map((d) => ({
    id: String(d._id),
    to: (d.to as string) || "",
    subject: (d.subject as string) || "",
    kind: (d.kind as string) || "order",
    status: (d.status as "sent" | "failed") || "sent",
    error: (d.error as string) || "",
    orderId: (d.orderId as string) || "",
    resourceTitle: (d.resourceTitle as string) || "",
    createdAt: iso(d.createdAt),
  }));
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const empty: DashboardStats = {
    totalOrders: 0,
    paidOrders: 0,
    revenueINR: 0,
    revenueUSD: 0,
    pendingTickets: 0,
    subscriberCount: 0,
    activeResources: 0,
    recentOrders: [],
    weekTraffic: [],
  };
  if (!isDbConfigured()) return empty;
  try {
    await connectDb();
    const weekStart = new Date(Date.now() - 7 * 86400_000);
    const [totalOrders, paidOrders, revAgg, pendingTickets, subscriberCount, activeResources, recent, trafficAgg] =
      await Promise.all([
        Order.countDocuments({}),
        Order.countDocuments({ paymentStatus: "paid" }),
        Order.aggregate([
          { $match: { paymentStatus: "paid" } },
          {
            $group: {
              _id: "$currency",
              total: { $sum: "$amount" },
            },
          },
        ]),
        Inquiry.countDocuments({ type: "support", status: { $in: ["ticket_open", "open", "in_progress"] } }),
        Subscriber.countDocuments({}),
        Resource.countDocuments({ isActive: true }),
        Order.find().sort({ createdAt: -1 }).limit(6).lean(),
        Order.aggregate([
          { $match: { createdAt: { $gte: weekStart } } },
          {
            $group: {
              _id: { $dateToString: { format: "%a", date: "$createdAt", timezone: "UTC" } },
              orders: { $sum: 1 },
            },
          },
        ]),
      ]);

    let revenueINR = 0;
    let revenueUSD = 0;
    for (const row of revAgg as { _id: string; total: number }[]) {
      if (row._id === "INR") revenueINR = row.total;
      if (row._id === "USD") revenueUSD = row.total;
    }

    // Admin overview traffic: count analytics events per day when available.
    const events = await import("@/models").then((m) => m.AnalyticsEvent);
    const weekEvents = await events.aggregate([
      { $match: { createdAt: { $gte: weekStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%a", date: "$createdAt", timezone: "UTC" } },
          views: { $sum: 1 },
        },
      },
    ]);

    let weekTraffic = (weekEvents as { _id: string; views: number }[]).map((w) => ({ label: w._id, views: w.views }));
    // Combine orders + views when events are missing: orders are the activity source of truth.
    if (weekTraffic.length === 0) {
      weekTraffic = (trafficAgg as { _id: string; orders: number }[]).map((w) => ({ label: w._id, orders: w.orders })).map(
        (w) => ({ label: w.label, views: w.orders })
      );
    }

    return {
      totalOrders,
      paidOrders,
      revenueINR,
      revenueUSD,
      pendingTickets,
      subscriberCount,
      activeResources,
      recentOrders: (recent as unknown as Record<string, unknown>[]).map(mapOrder),
      weekTraffic,
    };
  } catch (err) {
    console.error("[admin-queries] getDashboardStats failed:", err);
    return empty;
  }
}

export type AdminProfileSettings = SiteSettingsView & { turnstileSecretMasked: boolean };

export async function getProfileForAdmin(): Promise<AdminProfileSettings> {
  if (!isDbConfigured()) return { ...demoSiteSettings, turnstileSecretMasked: false };
  try {
    await connectDb();
    const { SiteSettings } = await import("@/models");
    const doc = await SiteSettings.findOne().sort({ updatedAt: -1 }).lean();
    if (!doc) return { ...demoSiteSettings, turnstileSecretMasked: false };
    const { turnstileSecretEnc, ...d } = doc as unknown as Partial<SiteSettingsView> & {
      turnstileSecretEnc?: string;
    };
    return {
      ...demoSiteSettings,
      ...d,
      turnstileSecretMasked: Boolean(turnstileSecretEnc),
      socials: { ...demoSiteSettings.socials, ...(d.socials || {}) },
    };
  } catch (err) {
    console.error("[admin-queries] getProfileForAdmin failed:", err);
    return { ...demoSiteSettings, turnstileSecretMasked: false };
  }
}

export type MaskedGatewaySettings = {
  razorpay: { enabled: boolean; mode: "test" | "live"; keyId: string; keySecretMasked: boolean; webhookSecretMasked: boolean; allowInternational: boolean };
  paypal: { enabled: boolean; mode: "sandbox" | "live"; clientId: string; clientSecretMasked: boolean; webhookId: string };
  routingMode: "split" | "razorpay_all" | "dual";
};

export async function getMaskedGatewaySettings(): Promise<MaskedGatewaySettings> {
  const empty: MaskedGatewaySettings = {
    razorpay: { enabled: false, mode: "live", keyId: "", keySecretMasked: false, webhookSecretMasked: false, allowInternational: false },
    paypal: { enabled: false, mode: "live", clientId: "", clientSecretMasked: false, webhookId: "" },
    routingMode: "split",
  };
  if (!isDbConfigured()) return empty;
  const { GatewayConfig } = await import("@/models");
  await connectDb();
  const doc = await GatewayConfig.findOne().sort({ updatedAt: -1 }).lean();
  if (!doc) return empty;
  const d = doc as unknown as {
    razorpay?: { enabled?: boolean; mode?: "test" | "live"; keyId?: string; keySecretEnc?: string; webhookSecretEnc?: string; allowInternational?: boolean };
    paypal?: { enabled?: boolean; mode?: "sandbox" | "live"; clientId?: string; clientSecretEnc?: string; webhookId?: string };
    routingMode?: "split" | "razorpay_all" | "dual";
  };
  return {
    razorpay: {
      enabled: Boolean(d.razorpay?.enabled),
      mode: d.razorpay?.mode === "live" ? "live" : "test",
      keyId: d.razorpay?.keyId || "",
      keySecretMasked: Boolean(d.razorpay?.keySecretEnc),
      webhookSecretMasked: Boolean(d.razorpay?.webhookSecretEnc),
      allowInternational: Boolean(d.razorpay?.allowInternational),
    },
    paypal: {
      enabled: Boolean(d.paypal?.enabled),
      mode: d.paypal?.mode === "live" ? "live" : "sandbox",
      clientId: d.paypal?.clientId || "",
      clientSecretMasked: Boolean(d.paypal?.clientSecretEnc),
      webhookId: d.paypal?.webhookId || "",
    },
    routingMode: d.routingMode || "split",
  };
}

export type MaskedEmailSettings = {
  provider: "gmail" | "smtp";
  gmailUser: string;
  gmailAppPassMasked: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPassMasked: boolean;
  fromName: string;
  fromEmail: string;
};

export async function getMaskedEmailSettings(): Promise<MaskedEmailSettings> {
  const empty: MaskedEmailSettings = {
    provider: "gmail",
    gmailUser: "",
    gmailAppPassMasked: false,
    smtpHost: "",
    smtpPort: 587,
    smtpSecure: false,
    smtpUser: "",
    smtpPassMasked: false,
    fromName: "",
    fromEmail: "",
  };
  if (!isDbConfigured()) return empty;
  await connectDb();
  const doc = await EmailConfig.findOne().sort({ updatedAt: -1 }).lean();
  if (!doc) return empty;
  const d = doc as unknown as {
    provider?: "gmail" | "smtp";
    gmailUser?: string;
    gmailAppPassEnc?: string;
    smtpHost?: string;
    smtpPort?: number;
    smtpSecure?: boolean;
    smtpUser?: string;
    smtpPassEnc?: string;
    fromName?: string;
    fromEmail?: string;
  };
  return {
    provider: d.provider === "smtp" ? "smtp" : "gmail",
    gmailUser: d.gmailUser || "",
    gmailAppPassMasked: Boolean(d.gmailAppPassEnc),
    smtpHost: d.smtpHost || "",
    smtpPort: d.smtpPort || 587,
    smtpSecure: Boolean(d.smtpSecure),
    smtpUser: d.smtpUser || "",
    smtpPassMasked: Boolean(d.smtpPassEnc),
    fromName: d.fromName || "",
    fromEmail: d.fromEmail || "",
  };
}

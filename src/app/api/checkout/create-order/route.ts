import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validators";
import { getResourceBySlug, getSiteSettings } from "@/lib/queries";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Order } from "@/models";
import { getGatewayRuntime } from "@/lib/config";
import { createRazorpayOrder, createPayPalOrder } from "@/lib/payments";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { isSameOrigin, sanitize } from "@/lib/security";
import { hasCheckoutAccess } from "@/lib/checkout-access";

type GatewayChoice = "razorpay" | "paypal";

/** Picks the gateway using the admin routing mode (blueprint 6.1). */
function pickGateway(
  currency: "INR" | "USD",
  requested: GatewayChoice | undefined,
  rt: Awaited<ReturnType<typeof getGatewayRuntime>>
): GatewayChoice | null {
  const rzpAvailable = rt.razorpay.enabled && (currency === "INR" || rt.razorpay.allowInternational);
  const pplAvailable = rt.paypal.enabled && currency === "USD";

  if (currency === "INR") return rzpAvailable ? "razorpay" : null;

  // USD routing
  if (rt.routingMode === "razorpay_all") {
    if (rzpAvailable) return "razorpay";
    return pplAvailable ? "paypal" : null;
  }
  if (rt.routingMode === "dual") {
    if (requested === "razorpay" && rzpAvailable) return "razorpay";
    if (requested === "paypal" && pplAvailable) return "paypal";
    if (pplAvailable) return "paypal";
    if (rzpAvailable) return "razorpay";
    return null;
  }
  // split
  if (pplAvailable) return "paypal";
  if (rzpAvailable) return "razorpay";
  return null;
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`checkout:${ip}`, 15, 15);
  if (!rl.allowed) return NextResponse.json({ error: "Too many checkout attempts. Please wait a few minutes." }, { status: 429 });

  const raw = await req.json().catch(() => null);
  const parsed = checkoutSchema
    .omit({ resourceId: true })
    .extend({ resourceSlug: checkoutSchema.shape.resourceId })
    .safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) return NextResponse.json({ error: "Please check all checkout fields." }, { status: 400 });

  const { resourceSlug, honeypot, ...data } = parsed.data;
  void honeypot;
  if (!(await hasCheckoutAccess(req, resourceSlug))) {
    return NextResponse.json({ error: "Please open checkout from the resource page on this browser." }, { status: 403 });
  }

  const resource = await getResourceBySlug(resourceSlug);
  if (!resource) return NextResponse.json({ error: "Resource not found." }, { status: 404 });

  const settings = await getSiteSettings();
  const runtime = await getGatewayRuntime();
  const amount = data.currency === "INR" ? resource.priceINR : resource.priceUSD;
  const chosen = pickGateway(data.currency, data.gateway, runtime);
  if (!chosen) {
    return NextResponse.json(
      { error: "Payments are unavailable right now. Please try again later." },
      { status: 503 }
    );
  }
  const gateway: GatewayChoice = chosen;
  const orderId = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

  if (isDbConfigured()) {
    await connectDb();
    const dbResource = await import("@/models").then((m) => m.Resource).then((R) => R.findOne({ slug: resourceSlug }).lean());
    await Order.create({
      orderId,
      resourceId: dbResource ? (dbResource as { _id: unknown })._id : undefined,
      resourceTitle: resource.title,
      customer: {
        name: data.name,
        email: data.email.toLowerCase(),
        gender: data.gender,
        phone: data.phone,
        pinCode: data.pinCode,
      },
      gateway,
      currency: data.currency,
      amount,
      paymentStatus: "pending",
      deliveryStatus: "pending",
    });
  }

  const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  try {
    if (chosen === "razorpay") {
      const rzpOrder = await createRazorpayOrder(runtime.razorpay, {
        amount,
        currency: data.currency,
        receipt: orderId,
        notes: { orderId, resource: resource.slug, customerEmail: data.email.toLowerCase() },
      });
      if (isDbConfigured()) {
        await Order.updateOne({ orderId }, { $set: { gatewayOrderId: rzpOrder.id } });
      }
      return NextResponse.json({
        ok: true,
        orderId,
        gateway: "razorpay",
        amount,
        currency: data.currency,
        razorpay: {
          keyId: runtime.razorpay.keyId,
          orderId: rzpOrder.id,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          name: data.name,
          email: data.email,
          phone: data.phone,
          brandName: settings.brandName,
        },
      });
    }

    const ppOrder = await createPayPalOrder(runtime.paypal, {
      orderId,
      amount,
      currency: data.currency,
      returnUrl: `${origin}/api/checkout/capture-paypal?orderId=${encodeURIComponent(orderId)}`,
      cancelUrl: `${origin}/checkout/${resourceSlug}?cancelled=1`,
      brandName: settings.brandName,
    });
    if (isDbConfigured()) {
      await Order.updateOne({ orderId }, { $set: { gatewayOrderId: ppOrder.id } });
    }
    return NextResponse.json({
      ok: true,
      orderId,
      gateway: "paypal",
      amount,
      currency: data.currency,
      paypal: { approveUrl: ppOrder.approveUrl },
    });
  } catch (err) {
    console.error("[checkout] gateway order failed:", err);
    if (isDbConfigured()) await Order.updateOne({ orderId }, { $set: { paymentStatus: "failed" } });
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not start payment. Please try again." },
      { status: 502 }
    );
  }
}

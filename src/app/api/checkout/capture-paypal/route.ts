import { NextResponse } from "next/server";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Order } from "@/models";
import { getGatewayRuntime } from "@/lib/config";
import { capturePayPalOrder } from "@/lib/payments";
import { fulfillOrder } from "@/lib/fulfillment";

/** PayPal redirects the buyer here after approval. We capture the payment server-side. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const paypalOrderId = url.searchParams.get("token") || "";
  const orderId = url.searchParams.get("orderId") || "";
  const base = url.origin;

  const fail = (reason: string) =>
    NextResponse.redirect(`${base}/order-success?orderId=${encodeURIComponent(orderId)}&gateway=paypal&status=failed&reason=${encodeURIComponent(reason)}`);

  if (!paypalOrderId || !orderId) return fail("missing");
  if (!isDbConfigured()) return fail("database");

  const runtime = await getGatewayRuntime();
  if (!runtime.paypal.enabled) return fail("gateway");

  await connectDb();
  const doc = await Order.findOne({ orderId }).lean();
  const o = doc as unknown as { gatewayOrderId?: string; paymentId?: string; paymentStatus?: string } | null;
  if (!o) return fail("order");
  if (o.gatewayOrderId && o.gatewayOrderId !== paypalOrderId) return fail("mismatch");

  // Already captured (reload / duplicate redirect): do not capture twice.
  if (o.paymentStatus === "paid" && o.paymentId) {
    return NextResponse.redirect(
      `${base}/order-success?orderId=${encodeURIComponent(orderId)}&gateway=paypal&paymentId=${encodeURIComponent(o.paymentId)}`
    );
  }

  try {
    const capture = await capturePayPalOrder(runtime.paypal, paypalOrderId);
    await fulfillOrder(orderId, capture.captureId);
    return NextResponse.redirect(
      `${base}/order-success?orderId=${encodeURIComponent(orderId)}&gateway=paypal&paymentId=${encodeURIComponent(capture.captureId)}`
    );
  } catch (err) {
    console.error("[paypal] capture failed:", err);
    return fail("capture");
  }
}

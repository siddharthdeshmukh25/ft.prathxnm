import { NextResponse } from "next/server";
import { getGatewayRuntime } from "@/lib/config";
import { verifyRazorpayWebhookSignature } from "@/lib/payments";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Order } from "@/models";
import { fulfillOrder } from "@/lib/fulfillment";

// Razorpay webhook: HMAC-SHA256 signature check + idempotent fulfilment.
export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-razorpay-signature") || "";
  const runtime = await getGatewayRuntime();

  if (!runtime.razorpay.webhookSecret) {
    return NextResponse.json({ error: "Razorpay webhook secret is not configured." }, { status: 400 });
  }
  if (!verifyRazorpayWebhookSignature(raw, signature, runtime.razorpay.webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }
  if (!isDbConfigured()) return NextResponse.json({ ok: false }, { status: 503 });

  let event: {
    event?: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string; notes?: { orderId?: string } } };
      order?: { entity?: { id?: string; receipt?: string } };
    };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const payment = event.payload?.payment?.entity;
  const rzpOrder = event.payload?.order?.entity;
  const paidEvent = event.event === "payment.captured" || event.event === "order.paid";

  if (paidEvent) {
    await connectDb();
    const candidateIds = [payment?.notes?.orderId, rzpOrder?.receipt, payment?.order_id, rzpOrder?.id].filter(Boolean) as string[];
    let order: { orderId?: string } | null = null;
    for (const id of candidateIds) {
      order = (await Order.findOne({ $or: [{ orderId: id }, { gatewayOrderId: id }] }).lean()) as { orderId?: string } | null;
      if (order) break;
    }
    if (order?.orderId) {
      const paymentId = payment?.id || rzpOrder?.id || "";
      await fulfillOrder(order.orderId, paymentId);
    }
  }

  return NextResponse.json({ ok: true });
}

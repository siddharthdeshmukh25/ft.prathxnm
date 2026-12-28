import { NextResponse } from "next/server";
import { getGatewayRuntime } from "@/lib/config";
import { verifyPayPalWebhook } from "@/lib/payments";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Order } from "@/models";
import { fulfillOrder } from "@/lib/fulfillment";

// PayPal webhook: verified through PayPal's verify-webhook-signature API, then idempotent fulfilment.
export async function POST(req: Request) {
  const raw = await req.text();
  const runtime = await getGatewayRuntime();

  if (!runtime.paypal.enabled || !runtime.paypal.webhookId) {
    return NextResponse.json({ error: "PayPal webhook is not configured." }, { status: 400 });
  }
  if (!isDbConfigured()) return NextResponse.json({ ok: false }, { status: 503 });

  const verified = await verifyPayPalWebhook(runtime.paypal, req.headers, raw);
  if (!verified) return NextResponse.json({ error: "Webhook verification failed." }, { status: 400 });

  let event: {
    event_type?: string;
    resource?: {
      id?: string;
      supplementary_data?: { related_ids?: { order_id?: string } };
      purchase_units?: { reference_id?: string; payments?: { captures?: { id?: string }[] } }[];
    };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const resource = event.resource || {};
  const eventType = event.event_type || "";

  if (eventType === "PAYMENT.CAPTURE.COMPLETED" || eventType === "CHECKOUT.ORDER.COMPLETED") {
    await connectDb();
    const paypalOrderId =
      resource.supplementary_data?.related_ids?.order_id || resource.id || "";
    const referenceId = resource.purchase_units?.[0]?.reference_id || "";
    const paymentId = eventType === "PAYMENT.CAPTURE.COMPLETED" ? resource.id || paypalOrderId : paypalOrderId;

    if (paypalOrderId || referenceId) {
      const order = await Order.findOne({
        $or: [{ gatewayOrderId: paypalOrderId }, { orderId: referenceId }],
      }).lean();
      if (order) {
        const o = order as unknown as { orderId?: string };
        if (o.orderId) await fulfillOrder(o.orderId, paymentId || "");
      }
    }
  }

  return NextResponse.json({ ok: true });
}

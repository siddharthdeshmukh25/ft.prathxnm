import { NextResponse } from "next/server";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Order } from "@/models";
import { getGatewayRuntime } from "@/lib/config";
import { verifyRazorpayPaymentSignature } from "@/lib/payments";
import { fulfillOrder } from "@/lib/fulfillment";
import { isSameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  const body = (await req.json().catch(() => null)) as {
    orderId?: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  } | null;

  if (!body?.orderId || !body.razorpay_order_id || !body.razorpay_payment_id || !body.razorpay_signature) {
    return NextResponse.json({ error: "Missing payment verification fields." }, { status: 400 });
  }

  const runtime = await getGatewayRuntime();
  if (!runtime.razorpay.enabled) {
    return NextResponse.json({ error: "Razorpay is not enabled." }, { status: 400 });
  }

  const valid = verifyRazorpayPaymentSignature(
    {
      razorpayOrderId: body.razorpay_order_id,
      razorpayPaymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
    },
    runtime.razorpay.keySecret
  );
  if (!valid) return NextResponse.json({ error: "Payment signature check failed." }, { status: 400 });

  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Database is not connected." }, { status: 503 });
  }

  await connectDb();
  const order = await Order.findOne({ orderId: body.orderId }).lean();
  const o = order as unknown as { gatewayOrderId?: string } | null;
  if (!o || (o.gatewayOrderId && o.gatewayOrderId !== body.razorpay_order_id)) {
    return NextResponse.json({ error: "Order does not match this payment." }, { status: 400 });
  }

  const result = await fulfillOrder(body.orderId, body.razorpay_payment_id);
  if (!result.ok) {
    return NextResponse.json({ ok: true, delivered: false, warning: result.error || "Email delivery is pending" });
  }
  return NextResponse.json({ ok: true, delivered: true });
}

import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/validators";
import { getResourceBySlug } from "@/lib/queries";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Order } from "@/models";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.extend({ resourceSlug: checkoutSchema.shape.resourceId }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please check all checkout fields." }, { status: 400 });

  const { resourceSlug, ...data } = parsed.data;
  const resource = await getResourceBySlug(resourceSlug);
  if (!resource) return NextResponse.json({ error: "Resource not found." }, { status: 404 });

  const gateway = data.currency === "INR" ? "razorpay" : "paypal";
  const amount = data.currency === "INR" ? resource.priceINR : resource.priceUSD;
  const orderId = `ORD-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

  if (isDbConfigured()) {
    await connectDb();
    await Order.create({
      orderId,
      resourceTitle: resource.title,
      customer: {
        name: data.name,
        email: data.email,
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

  // Real gateway order creation will be added in Phase 4 with saved gateway keys.
  return NextResponse.json({ ok: true, orderId, gateway, amount, currency: data.currency, demo: true });
}

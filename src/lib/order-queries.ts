import "server-only";
import { connectDb, isDbConfigured } from "./db";
import { Order } from "@/models";

export type PublicOrderStatus = {
  orderId: string;
  paymentId: string;
  resourceTitle: string;
  gateway: string;
  currency: "INR" | "USD";
  amount: number;
  paymentStatus: string;
  deliveryStatus: string;
  createdAt: string;
};

/** Order lookup for the /order-success page. Returns no private links or customer data. */
export async function getPublicOrder(orderId: string): Promise<PublicOrderStatus | null> {
  if (!isDbConfigured() || !orderId) return null;
  try {
    await connectDb();
    const doc = await Order.findOne({ orderId }).lean();
    if (!doc) return null;
    const d = doc as unknown as Record<string, unknown>;
    return {
      orderId: d.orderId as string,
      paymentId: (d.paymentId as string) || "",
      resourceTitle: (d.resourceTitle as string) || "",
      gateway: d.gateway as string,
      currency: d.currency as "INR" | "USD",
      amount: Number(d.amount || 0),
      paymentStatus: (d.paymentStatus as string) || "pending",
      deliveryStatus: (d.deliveryStatus as string) || "pending",
      createdAt: d.createdAt ? new Date(d.createdAt as string).toISOString() : "",
    };
  } catch (err) {
    console.error("[order-queries] getPublicOrder failed:", err);
    return null;
  }
}

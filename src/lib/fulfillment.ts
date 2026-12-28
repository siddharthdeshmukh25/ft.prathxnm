import "server-only";
import { connectDb } from "./db";
import { Order, Resource } from "@/models";
import { getSiteSettings } from "./queries";
import { generateInvoicePdf } from "./invoice";
import { orderDeliveryEmail } from "./email-templates";
import { sendAndLog } from "./mailer";
import { formatPrice } from "./utils";

export function makeInvoiceNumber() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `INV-${y}${m}-${rand}`;
}

type OrderDoc = {
  orderId: string;
  paymentId?: string;
  resourceId?: unknown;
  resourceTitle?: string;
  customer?: { name?: string; email?: string; gender?: string; phone?: string; pinCode?: string };
  gateway: string;
  currency: "INR" | "USD";
  amount: number;
  paymentStatus: string;
  deliveryStatus: string;
  invoiceNumber?: string;
  deliveredAt?: Date | null;
  save: () => Promise<unknown>;
};

async function deliverOrder(
  order: OrderDoc,
  opts: { paymentId?: string; force?: boolean; incrementSales?: boolean }
): Promise<{ ok: boolean; error?: string }> {
  if (order.deliveryStatus === "sent" && !opts.force) return { ok: true };

  if (opts.paymentId) order.paymentId = opts.paymentId;
  if (order.paymentStatus !== "paid") order.paymentStatus = "paid";

  const resource = order.resourceId
    ? await Resource.findById(order.resourceId).lean()
    : await Resource.findOne({ title: order.resourceTitle }).lean();

  const res = resource as unknown as {
    _id: unknown;
    title: string;
    deliveryUrl: string;
    deliveryInstructions?: string;
  } | null;

  if (!res) {
    await order.save();
    return { ok: false, error: "Resource for this order is missing" };
  }

  const settings = await getSiteSettings();
  const invoiceNumber = order.invoiceNumber || makeInvoiceNumber();
  const amountLabel = formatPrice(order.amount, order.currency);
  const date = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  const pdf = await generateInvoicePdf({
    invoiceNumber,
    orderId: order.orderId,
    paymentId: order.paymentId || "",
    date,
    customerName: order.customer?.name || "",
    customerEmail: order.customer?.email || "",
    phone: order.customer?.phone || "",
    pinCode: order.customer?.pinCode || "",
    gender: order.customer?.gender || "",
    gateway: order.gateway,
    resourceTitle: res.title,
    amount: amountLabel,
    brandName: settings.brandName,
    brandAddress: settings.address,
    brandEmail: settings.supportEmail,
  });

  const html = orderDeliveryEmail({
    brand: { brandName: settings.brandName, supportEmail: settings.supportEmail },
    customerName: order.customer?.name || "there",
    resourceTitle: res.title,
    deliveryUrl: res.deliveryUrl,
    deliveryInstructions: res.deliveryInstructions,
    orderId: order.orderId,
    paymentId: order.paymentId || "",
    invoiceNumber,
    amountLabel,
  });

  const result = await sendAndLog({
    to: order.customer?.email || "",
    subject: `Your resource is ready — ${res.title} (${order.orderId})`,
    html,
    attachments: [{ filename: `${invoiceNumber}.pdf`, content: pdf }],
    kind: "order",
    orderId: order.orderId,
    resourceTitle: res.title,
  });

  order.invoiceNumber = invoiceNumber;
  if (!result.sent) {
    order.deliveryStatus = "failed";
    await order.save();
    return { ok: false, error: result.error };
  }

  order.deliveryStatus = "sent";
  order.deliveredAt = new Date();
  await order.save();
  if (opts.incrementSales !== false) {
    await Resource.updateOne({ _id: res._id }, { $inc: { salesCount: 1 } });
  }
  return { ok: true };
}

/**
 * Marks an order paid and delivers the resource + PDF invoice by email.
 * Idempotent: an order whose deliveryStatus is already "sent" is never emailed twice.
 */
export async function fulfillOrder(orderId: string, paymentId: string): Promise<{ ok: boolean; error?: string }> {
  await connectDb();
  const order = (await Order.findOne({ orderId })) as unknown as OrderDoc | null;
  if (!order) return { ok: false, error: "Order not found" };
  return deliverOrder(order, { paymentId, incrementSales: order.deliveryStatus !== "sent" });
}

/** Admin 1-click resend: emails the resource + invoice again without counting another sale. */
export async function resendOrderEmail(orderId: string): Promise<{ ok: boolean; error?: string }> {
  await connectDb();
  const order = (await Order.findOne({ orderId })) as unknown as OrderDoc | null;
  if (!order) return { ok: false, error: "Order not found" };
  return deliverOrder(order, { force: true, incrementSales: false });
}

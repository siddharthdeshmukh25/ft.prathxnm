import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { manualSendSchema } from "@/lib/validators";
import { manualSendEmail } from "@/lib/email-templates";
import { sendAndLog } from "@/lib/mailer";
import { generateInvoicePdf } from "@/lib/invoice";
import { getSiteSettings } from "@/lib/queries";
import { makeInvoiceNumber } from "@/lib/fulfillment";
import { formatPrice } from "@/lib/utils";
import { Resource, Order } from "@/models";
import { sanitize } from "@/lib/security";

export async function POST(req: Request) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const raw = await req.json().catch(() => null);
  const parsed = manualSendSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check the dispatch fields." }, { status: 400 });
  }

  const { resourceId, name, email, note, attachInvoice } = parsed.data;
  const resource = await Resource.findById(resourceId).lean();
  if (!resource) return NextResponse.json({ error: "Resource not found." }, { status: 404 });

  const r = resource as unknown as {
    _id: unknown;
    title: string;
    deliveryUrl: string;
    deliveryInstructions?: string;
    priceINR: number;
  };
  const settings = await getSiteSettings();
  const invoiceNumber = makeInvoiceNumber();

  const attachments = [];
  if (attachInvoice) {
    const pdf = await generateInvoicePdf({
      invoiceNumber,
      orderId: "MANUAL",
      paymentId: "",
      date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
      customerName: name,
      customerEmail: email,
      phone: "",
      pinCode: "",
      gateway: "manual",
      resourceTitle: r.title,
      amount: formatPrice(r.priceINR, "INR"),
      brandName: settings.brandName,
      brandAddress: settings.address,
      brandEmail: settings.supportEmail,
    });
    attachments.push({ filename: `${invoiceNumber}.pdf`, content: pdf });
  }

  const html = manualSendEmail({
    brand: { brandName: settings.brandName, supportEmail: settings.supportEmail },
    customerName: name,
    resourceTitle: r.title,
    deliveryUrl: r.deliveryUrl,
    deliveryInstructions: r.deliveryInstructions,
    note,
    invoiceNumber: attachInvoice ? invoiceNumber : undefined,
  });

  const result = await sendAndLog({
    to: email,
    subject: `Your resource — ${r.title}`,
    html,
    attachments,
    kind: "manual",
    resourceTitle: r.title,
  });

  if (!result.sent) {
    await Order.create({
      orderId: `MAN-${Date.now()}`,
      resourceId: r._id,
      resourceTitle: r.title,
      customer: { name, email, gender: "", phone: "", pinCode: "" },
      gateway: "manual",
      currency: "INR",
      amount: 0,
      paymentStatus: "paid",
      deliveryStatus: "failed",
      invoiceNumber: attachInvoice ? invoiceNumber : "",
    });
    return NextResponse.json({ error: result.error || "Email failed to send." }, { status: 400 });
  }

  await Order.create({
    orderId: `MAN-${Date.now()}`,
    resourceId: r._id,
    resourceTitle: r.title,
    customer: { name, email, gender: "", phone: "", pinCode: "" },
    gateway: "manual",
    currency: "INR",
    amount: 0,
    paymentStatus: "paid",
    deliveryStatus: "sent",
    invoiceNumber: attachInvoice ? invoiceNumber : "",
    deliveredAt: new Date(),
  });

  return NextResponse.json({ ok: true });
}

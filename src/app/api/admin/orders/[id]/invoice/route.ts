import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { connectDb } from "@/lib/db";
import { Order } from "@/models";
import { generateInvoicePdf } from "@/lib/invoice";
import { getSiteSettings } from "@/lib/queries";
import { formatPrice } from "@/lib/utils";

type Ctx = { params: Promise<{ id: string }> };

/** Download the PDF invoice for an order. */
export async function GET(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req, { requireDb: false });
  if (deny) return deny;

  const { id } = await params;
  await connectDb();
  const doc = await Order.findOne({ orderId: id }).lean();
  if (!doc) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const o = doc as unknown as {
    orderId: string;
    paymentId?: string;
    resourceTitle?: string;
    customer?: { name?: string; email?: string; gender?: string; phone?: string; pinCode?: string };
    gateway?: string;
    currency: "INR" | "USD";
    amount: number;
    invoiceNumber?: string;
    createdAt?: string;
  };

  const settings = await getSiteSettings();
  const pdf = await generateInvoicePdf({
    invoiceNumber: o.invoiceNumber || `INV-${o.orderId}`,
    orderId: o.orderId,
    paymentId: o.paymentId || "",
    date: new Date(o.createdAt || Date.now()).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    customerName: o.customer?.name || "",
    customerEmail: o.customer?.email || "",
    phone: o.customer?.phone || "",
    pinCode: o.customer?.pinCode || "",
    gender: o.customer?.gender || "",
    gateway: o.gateway || "",
    resourceTitle: o.resourceTitle || "",
    amount: formatPrice(o.amount, o.currency),
    brandName: settings.brandName,
    brandAddress: settings.address,
    brandEmail: settings.supportEmail,
  });

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${(o.invoiceNumber || o.orderId).replace(/[^a-zA-Z0-9-_]/g, "")}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}

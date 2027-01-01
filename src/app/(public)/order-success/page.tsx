import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmailInboxButton } from "@/components/storefront/email-inbox-button";
import { getPublicOrder } from "@/lib/order-queries";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Order Status", robots: { index: false, follow: false } };

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; gateway?: string; status?: string; paymentId?: string }>;
}) {
  const { orderId = "", gateway = "", status = "", paymentId = "" } = await searchParams;
  const order = orderId ? await getPublicOrder(orderId) : null;
  const failed = status === "failed";
  if (!order && !failed) notFound();
  const effectiveGateway = order?.gateway || gateway;
  const effectivePaymentId = order?.paymentId || paymentId;

  return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <div className="rounded-3xl border border-line bg-white p-8 sm:p-12">
        {failed ? (
          <XCircle className="mx-auto text-red-500" size={52} />
        ) : (
          <CheckCircle2 className="mx-auto text-brand" size={52} />
        )}
        <h1 className="mt-5 text-3xl font-extrabold">{failed ? "Payment not completed" : "Order received"}</h1>
        <p className="mt-3 text-ink/60">
          {failed
            ? "Your payment was not completed and no amount should be deducted. If money was deducted, raise a support ticket with your Order ID and we will fix it."
            : "Thank you for your purchase. Your resource link and PDF invoice are on their way to your email inbox."}
        </p>

        <div className="mx-auto mt-6 max-w-sm space-y-2 rounded-2xl bg-canvas p-4 text-left text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-ink/55">Order ID</span>
            <span className="font-mono font-semibold">{orderId || "—"}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-ink/55">Payment ID</span>
            <span className="max-w-[220px] truncate font-mono font-semibold" title={effectivePaymentId}>
              {effectivePaymentId || "—"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-ink/55">Gateway</span>
            <span className="font-semibold capitalize">{effectiveGateway || "—"}</span>
          </div>
          {order && (
            <>
              <div className="flex justify-between gap-4">
                <span className="text-ink/55">Resource</span>
                <span className="max-w-[220px] truncate text-right font-semibold">{order.resourceTitle}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink/55">Amount</span>
                <span className="font-semibold">{formatPrice(order.amount, order.currency)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-ink/55">Delivery</span>
                <span className="inline-flex items-center gap-1 font-semibold capitalize">
                  {order.deliveryStatus === "sent" ? (
                    <>
                      <CheckCircle2 size={14} className="text-brand" /> Sent to your email
                    </>
                  ) : (
                    <>
                      <Clock size={14} className="text-amber-500" /> {order.deliveryStatus}
                    </>
                  )}
                </span>
              </div>
            </>
          )}
        </div>

        {!failed && (
          <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
            <strong>Tip:</strong> If you do not see the email in 5 minutes, check your Spam or Promotions folder. Still
            missing? Raise a support ticket with your Order ID and we will resend it.
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {order?.paymentStatus === "paid" && <EmailInboxButton />}
          <Link href={`/support?orderId=${encodeURIComponent(orderId)}`}>
            <Button variant="brand">Raise Support Ticket</Button>
          </Link>
          <Link href="/resources">
            <Button variant="outline">Browse More</Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

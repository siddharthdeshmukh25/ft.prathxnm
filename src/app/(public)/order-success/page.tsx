import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Order Success" };

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string; gateway?: string; status?: string }>;
}) {
  const { orderId, gateway } = await searchParams;

  return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
      <div className="rounded-3xl border border-line bg-white p-8 sm:p-12">
        <CheckCircle2 className="mx-auto text-brand" size={52} />
        <h1 className="mt-5 text-3xl font-extrabold">Order received</h1>
        <p className="mt-3 text-ink/60">
          Thank you for your purchase. Your resource link and PDF invoice are on their way to your email inbox.
        </p>

        <div className="mx-auto mt-6 max-w-sm space-y-2 rounded-2xl bg-canvas p-4 text-left text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-ink/55">Order ID</span>
            <span className="font-mono font-semibold">{orderId || "—"}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-ink/55">Gateway</span>
            <span className="font-semibold capitalize">{gateway || "—"}</span>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-sm text-amber-900">
          <strong>Tip:</strong> If you do not see the email in 5 minutes, check your Spam or Promotions folder. Still
          missing? Raise a support ticket with your Order ID and we will resend it.
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={`/support?orderId=${orderId || ""}`}>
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

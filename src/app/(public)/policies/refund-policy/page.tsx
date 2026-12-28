import type { Metadata } from "next";

export const metadata: Metadata = { title: "Refund & Cancellation Policy" };

export default function RefundPolicyPage() {
  return (
    <div className="space-y-4 text-[15px] leading-7 text-ink/70">
      <h1 className="text-3xl font-extrabold text-ink">Refund &amp; Cancellation Policy</h1>
      <p>All products on this website are digital resources delivered by email right after payment.</p>
      <h2 className="text-xl font-bold text-ink">Non-refundable once delivered</h2>
      <p>Because digital files cannot be returned, orders are non-refundable once the resource email has been sent. Please read the resource description and preview images before buying.</p>
      <h2 className="text-xl font-bold text-ink">When we do refund</h2>
      <p>We issue a full refund if: (1) you were charged twice for the same order, (2) you paid but the resource could not be delivered and our support team could not fix it within 48 hours, or (3) the file is corrupted and cannot be replaced.</p>
      <h2 className="text-xl font-bold text-ink">How to request help</h2>
      <p>Raise a support ticket with your Order ID and payment ID. Approved refunds go back to the same payment method within 5 to 7 business days.</p>
    </div>
  );
}

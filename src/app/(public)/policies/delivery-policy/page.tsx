import type { Metadata } from "next";

export const metadata: Metadata = { title: "Digital Delivery Policy" };

export default function DeliveryPolicyPage() {
  return (
    <div className="space-y-4 text-[15px] leading-7 text-ink/70">
      <h1 className="text-3xl font-extrabold text-ink">Digital Delivery Policy</h1>
      <p>This is our shipping and delivery policy for digital resources. No physical item is shipped.</p>
      <h2 className="text-xl font-bold text-ink">How delivery works</h2>
      <p>After a successful payment, our system sends the resource download link and a PDF invoice to the email address you entered at checkout. Delivery is fully automatic and usually takes under 5 minutes.</p>
      <h2 className="text-xl font-bold text-ink">Check your spam folder</h2>
      <p>If you do not see the email, check Spam, Promotions or Updates folders. Add our sender address to your contacts to avoid future delivery issues.</p>
      <h2 className="text-xl font-bold text-ink">Support resolution</h2>
      <p>If the email has not arrived within 5 minutes, raise a support ticket with your Order ID. Our support team aims to resolve delivery issues within 24 hours.</p>
    </div>
  );
}

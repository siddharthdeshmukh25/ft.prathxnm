import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <div className="space-y-4 text-[15px] leading-7 text-ink/70">
      <h1 className="text-3xl font-extrabold text-ink">Privacy Policy</h1>
      <p>Last updated: December 2026. This policy explains what data we collect, why we collect it, and how we protect it.</p>
      <h2 className="text-xl font-bold text-ink">Data we collect at checkout</h2>
      <p>When you buy a resource, we collect your full name, email address, gender, phone number and pin code. We use this data only to create your order, deliver your resource, send your invoice and help with support requests.</p>
      <h2 className="text-xl font-bold text-ink">Analytics and cookies</h2>
      <p>With your consent, we store simple analytics events: page path, visitor country, referrer, UTM source, device type, operating system and browser. We do not store your IP address in analytics. A hashed daily visitor ID is used to count unique visitors. Essential cookies are used for admin login security and consent storage.</p>
      <h2 className="text-xl font-bold text-ink">Third-party processors</h2>
      <p>We share only the data needed with: Razorpay and PayPal (payment processing), Cloudinary (image hosting) and our email delivery provider (resource and invoice delivery). We never sell your data.</p>
      <h2 className="text-xl font-bold text-ink">Data retention and your rights</h2>
      <p>Order records are kept for accounting and tax purposes. You can ask us to access, correct or delete your personal data, or withdraw analytics consent at any time, by contacting our support email.</p>
    </div>
  );
}

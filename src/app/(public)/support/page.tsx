import type { Metadata } from "next";
import { ContactForm } from "@/components/storefront/forms";
import { getSiteSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Support & Order Help",
  description: "Raise a support ticket for missing delivery, payment help or invoice issues.",
};

export default async function SupportPage() {
  const settings = await getSiteSettings();
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark">Support mode</span>
      <h1 className="mt-3 text-4xl font-extrabold">Support &amp; Order Help</h1>
      <p className="mt-3 max-w-xl text-ink/60">
        Raise a ticket for missing delivery, payment issues or invoice problems. Add your order ID so we can help faster.
      </p>

      <div className="mt-8 rounded-3xl border border-line bg-white p-6 sm:p-8">
        <ContactForm mode="support" supportEmail={settings.supportEmail} />
      </div>
    </section>
  );
}

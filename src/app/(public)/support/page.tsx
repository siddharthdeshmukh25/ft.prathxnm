import type { Metadata } from "next";
import { ContactForm } from "@/components/storefront/forms";
import { getSiteSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Support & Order Help",
  description: "Raise a support ticket for missing delivery, payment help or invoice issues. We reply within 24 hours.",
  alternates: { canonical: "/support" },
};

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId = "" } = await searchParams;
  const settings = await getSiteSettings();
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark">Support mode</span>
      <h1 className="mt-3 text-4xl font-extrabold">Support &amp; Order Help</h1>
      <p className="mt-3 max-w-xl text-ink/60">
        Raise a ticket for missing delivery, payment issues or invoice problems. Add your order ID so we can help faster.
        Our team replies within 24 hours.
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
          <ContactForm mode="support" supportEmail={settings.supportEmail} defaultOrderId={orderId} />
        </div>
        <aside className="h-fit rounded-3xl border border-line bg-white p-6 text-sm text-ink/65">
          <h2 className="text-base font-bold text-ink">What happens next</h2>
          <ol className="mt-3 space-y-3 text-sm leading-relaxed">
            <li>
              <strong className="text-ink">1.</strong> You get a ticket ID (like SUP-2026-0042) and a confirmation email.
            </li>
            <li>
              <strong className="text-ink">2.</strong> We check your order and payment status.
            </li>
            <li>
              <strong className="text-ink">3.</strong> Your resource and invoice are re-sent to your email.
            </li>
          </ol>
          {settings.supportEmail && (
            <p className="mt-4 border-t border-line pt-4 text-xs text-ink/55">
              Direct email:{" "}
              <a className="font-medium text-brand hover:underline" href={`mailto:${settings.supportEmail}`}>
                {settings.supportEmail}
              </a>
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}

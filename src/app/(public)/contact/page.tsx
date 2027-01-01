import type { Metadata } from "next";
import { ContactForm } from "@/components/storefront/forms";
import Link from "next/link";
import { getSiteSettings } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Send a general inquiry, question or feedback to the creator.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">General inquiry</p>
      <h1 className="mt-2 text-4xl font-extrabold">Contact us</h1>
      <p className="mt-3 max-w-xl text-ink/60">
        Have a question about a resource or a general inquiry? Send a message and we will reply by email.
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
          <ContactForm mode="contact" />
        </div>
        <aside className="h-fit rounded-3xl border border-line bg-white p-6 text-sm text-ink/65">
          <h2 className="text-base font-bold text-ink">Contact details</h2>
          {settings.supportEmail && (
            <p className="mt-3">
              Email:{" "}
              <a className="font-medium text-brand hover:underline" href={`mailto:${settings.supportEmail}`}>
                {settings.supportEmail}
              </a>
            </p>
          )}
          {settings.phone && <p className="mt-2">Phone: {settings.phone}</p>}
          {settings.address && <p className="mt-2">Address: {settings.address}</p>}
          <p className="mt-4 text-xs text-ink/50">
            Looking for help with an order? Use the{" "}
            <Link href="/support" prefetch={true} className="font-medium text-brand underline">Support page</Link> to raise a ticket.
          </p>
        </aside>
      </div>
    </section>
  );
}

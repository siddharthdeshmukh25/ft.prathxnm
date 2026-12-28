import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/storefront/forms";
import { getPublicGatewayInfo, getResourceBySlug, getResources } from "@/lib/queries";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ cancelled?: string }>;
};

export const metadata: Metadata = { title: "Secure Checkout", robots: { index: false, follow: false } };

export async function generateStaticParams() {
  const resources = await getResources();
  return resources.map((r) => ({ slug: r.slug }));
}

export default async function CheckoutPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { cancelled } = await searchParams;
  const resource = await getResourceBySlug(slug);
  if (!resource) notFound();
  const gatewayInfo = await getPublicGatewayInfo();

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">Zero-login checkout</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Complete your order</h1>

      <div className="mt-8 grid gap-8 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
          <CheckoutForm
            resourceSlug={resource.slug}
            priceINR={resource.priceINR}
            priceUSD={resource.priceUSD}
            gatewayInfo={gatewayInfo}
            cancelled={cancelled === "1"}
          />
        </div>

        <aside className="h-fit rounded-3xl border border-line bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink/45">Order summary</p>
          <h2 className="mt-2 text-lg font-bold">{resource.title}</h2>
          <p className="mt-1 text-sm text-ink/55">{resource.category}</p>
          <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink/55">India price</span>
              <span className="font-semibold">₹{resource.priceINR}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/55">International price</span>
              <span className="font-semibold">${resource.priceUSD}</span>
            </div>
          </div>
          <ul className="mt-5 space-y-2 border-t border-line pt-4 text-xs leading-relaxed text-ink/55">
            <li>• Delivery by email within seconds of payment.</li>
            <li>• PDF invoice attached with your order details.</li>
            <li>• Digital product: non-refundable once emailed, except duplicate payments or failed delivery.</li>
          </ul>
        </aside>
      </div>
    </section>
  );
}

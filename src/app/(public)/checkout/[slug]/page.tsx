import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/storefront/forms";
import { CheckoutSummary } from "@/components/storefront/checkout-summary";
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
  const [{ slug }, { cancelled }] = await Promise.all([params, searchParams]);
  const [resource, gatewayInfo] = await Promise.all([getResourceBySlug(slug), getPublicGatewayInfo()]);
  if (!resource) notFound();

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <p className="text-xs font-semibold uppercase tracking-wider text-brand">Secure checkout</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Complete your order</h1>

      <CheckoutSummary
        title={resource.title}
        category={resource.category}
        image={resource.images[0]}
        priceINR={resource.priceINR}
        priceUSD={resource.priceUSD}
      />

      <div className="mt-5 rounded-2xl border border-line bg-white p-5 sm:p-7">
        <CheckoutForm
          resourceSlug={resource.slug}
          priceINR={resource.priceINR}
          priceUSD={resource.priceUSD}
          gatewayInfo={gatewayInfo}
          cancelled={cancelled === "1"}
        />
      </div>
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/storefront/forms";
import { PurchasePanel } from "@/components/storefront/purchase-panel";
import { getResourceBySlug, getResources } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  if (!resource) return { title: "Resource not found" };
  const description = resource.description.slice(0, 155);
  return {
    title: resource.title,
    description,
    alternates: { canonical: `/resources/${resource.slug}` },
    openGraph: {
      title: resource.title,
      description,
      url: `/resources/${resource.slug}`,
      type: "website",
      images: resource.images[0] ? [{ url: resource.images[0], width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: resource.title,
      description,
      images: resource.images[0] ? [resource.images[0]] : undefined,
    },
  };
}

export async function generateStaticParams() {
  const resources = await getResources();
  return resources.map((r) => ({ slug: r.slug }));
}

export default async function ResourceDetailPage({ params }: Props) {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  if (!resource) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: resource.title,
    description: resource.description,
    image: resource.images,
    brand: { "@type": "Brand", name: "Prathxnm Studio" },
    offers: [
      { "@type": "Offer", price: resource.priceINR, priceCurrency: "INR", availability: "https://schema.org/InStock" },
      { "@type": "Offer", price: resource.priceUSD, priceCurrency: "USD", availability: "https://schema.org/InStock" },
    ],
  };

  return (
    <section className="mx-auto max-w-6xl px-4 pb-28 pt-14 sm:px-6 md:pb-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-ink/50" aria-label="Breadcrumb">
        <Link href="/resources" className="hover:text-ink">
          Resources
        </Link>{" "}
        / <span className="text-ink/80">{resource.title}</span>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <Gallery images={resource.images} title={resource.title} />

        <div>
          <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark">
            {resource.category}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{resource.title}</h1>
          <p className="mt-4 leading-relaxed text-ink/65">{resource.description}</p>

          <PurchasePanel slug={resource.slug} priceINR={resource.priceINR} priceUSD={resource.priceUSD} />

          <div className="mt-6 rounded-2xl border border-line bg-white p-4 text-sm text-ink/60">
            <strong className="text-ink">Delivery assurance:</strong> If the file does not reach your inbox within 5 minutes, raise a{" "}
            <Link href="/support" className="font-medium text-brand underline">
              support ticket
            </Link>{" "}
            with your Order ID. We fix it fast.
          </div>
        </div>
      </div>
    </section>
  );
}

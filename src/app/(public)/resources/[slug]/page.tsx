import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Gallery } from "@/components/storefront/forms";
import { getResourceBySlug, getResources } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResourceBySlug(slug);
  if (!resource) return { title: "Resource not found" };
  return {
    title: resource.title,
    description: resource.description.slice(0, 155),
    openGraph: {
      title: resource.title,
      description: resource.description.slice(0, 155),
      images: resource.images[0] ? [{ url: resource.images[0] }] : undefined,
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
    offers: [
      { "@type": "Offer", price: resource.priceINR, priceCurrency: "INR", availability: "https://schema.org/InStock" },
      { "@type": "Offer", price: resource.priceUSD, priceCurrency: "USD", availability: "https://schema.org/InStock" },
    ],
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="text-sm text-ink/50">
        <Link href="/resources" className="hover:text-ink">Resources</Link> / <span className="text-ink/80">{resource.title}</span>
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <Gallery images={resource.images} title={resource.title} />

        <div>
          <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand-dark">
            {resource.category}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{resource.title}</h1>
          <p className="mt-4 leading-relaxed text-ink/65">{resource.description}</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold">₹{resource.priceINR}</span>
            <span className="text-lg font-semibold text-ink/40">/</span>
            <span className="text-xl font-bold text-ink/60">${resource.priceUSD}</span>
          </div>

          <Link href={`/checkout/${resource.slug}`} className="mt-6 block">
            <Button variant="brand" size="lg" className="w-full sm:w-auto">
              Buy Now <ArrowRight size={18} />
            </Button>
          </Link>

          <ul className="mt-6 space-y-2.5 text-sm text-ink/65">
            <li className="flex items-center gap-2"><Mail size={16} className="text-brand" /> Instant email delivery after payment</li>
            <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-brand" /> PDF invoice included</li>
            <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-brand" /> No account or password needed</li>
          </ul>

          <div className="mt-6 rounded-2xl border border-line bg-white p-4 text-sm text-ink/60">
            <strong className="text-ink">Delivery assurance:</strong> If the file does not reach your inbox within 5 minutes, raise a{" "}
            <Link href="/support" className="font-medium text-brand underline">support ticket</Link> with your Order ID. We fix it fast.
          </div>
        </div>
      </div>
    </section>
  );
}

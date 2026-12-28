import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResourceCard } from "@/components/storefront/resource-card";
import { NewsletterForm } from "@/components/storefront/forms";
import { getResources, getSiteSettings } from "@/lib/queries";
import { formatPrice } from "@/lib/utils";
import { detectCurrencyFromIp } from "@/lib/geo";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  return {
    title: { absolute: `${s.brandName} — Digital Resources for Creators` },
    description:
      (s.heroSubtext || "").replace(/\s*No account, no password, no waiting\.?\s*$/i, "") ||
      "Pick digital resources, pay once, and get your files plus invoice in your inbox.",
    alternates: { canonical: "/" },
    openGraph: {
      title: `${s.brandName} — Digital Resources for Creators`,
      description: s.heroSubtext,
      url: "/",
      images: s.ogImageUrl ? [{ url: s.ogImageUrl, width: 1200, height: 630 }] : undefined,
    },
  };
}

const howItWorksItems = [
  {
    n: "01",
    t: "Choose your resource",
    d: "Browse the catalog and open the resource you want. Check the preview images and the description.",
  },
  {
    n: "02",
    t: "Pay securely",
    d: "Enter your name, email, gender, phone and pin code. Pay with UPI, card or PayPal. You do not need an account.",
  },
  {
    n: "03",
    t: "Get it in your inbox",
    d: "Your file link and a PDF invoice arrive in your email within seconds. Check Spam or Promotions if you do not see it.",
  },
];

export default async function HomePage() {
  const [settings, resources, currency] = await Promise.all([
    getSiteSettings(),
    getResources(),
    detectCurrencyFromIp(),
  ]);
  const aboutParagraphs = settings.aboutContent.split(/\n\s*\n/).filter(Boolean);
  const socials = Object.entries(settings.socials).filter(([, v]) => Boolean(v));

  const spotlight =
    resources.find((r) => r.salesCount > 0) || resources[0] || null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brandName,
    description: settings.tagline,
    email: settings.supportEmail || undefined,
    sameAs: socials.map(([, url]) => url),
    makesOffer: resources.slice(0, 8).map((r) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Product", name: r.title },
      price: r.priceINR,
      priceCurrency: "INR",
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-400">
                Curated digital studio
              </p>
              <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-neutral-900 sm:text-5xl md:text-6xl">
                Crafted digital resources,{" "}
                <span className="font-serif font-normal italic text-neutral-500">built for real work.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-500 md:text-lg">
                Handpicked guides, templates, and practical tools designed to save you hours—delivered straight to
                your email.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/resources" className="w-full sm:w-auto">
                  <Button variant="brand" size="lg" className="w-full sm:w-auto">
                    Browse Resources <ArrowRight size={18} />
                  </Button>
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-8 text-base font-medium text-ink transition hover:bg-neutral-50"
                >
                  How It Works
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <SpotlightCard resource={spotlight} currency={currency} />
            </div>
          </div>
        </div>
      </section>

      {/* Featured resources */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Resources</p>
            <h2 className="mt-2 text-3xl font-extrabold">Made to be used, not just downloaded</h2>
          </div>
          <Link href="/resources" className="hidden shrink-0 text-sm font-semibold text-brand hover:underline sm:block">
            View all →
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {resources.slice(0, 4).map((r) => (
            <ResourceCard key={r.id} resource={r} />
          ))}
        </div>
        <div className="mt-6 sm:hidden">
          <Link href="/resources" className="text-sm font-semibold text-brand hover:underline">
            View all resources →
          </Link>
        </div>
      </section>

      {/* About the Creator */}
      <section id="about" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 rounded-3xl border border-neutral-200 bg-white p-8 sm:p-12 md:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">About</p>
            <h2 className="mt-2 text-3xl font-extrabold">{settings.aboutTitle}</h2>

            {settings.aboutImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.aboutImageUrl}
                alt={settings.aboutTitle}
                className="mt-6 aspect-[4/5] w-full max-w-[260px] rounded-3xl border border-neutral-200 object-cover"
              />
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand-dark">
                Independent creator
              </span>
              <span className="rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand-dark">
                Practical resources
              </span>
              <span className="rounded-full bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand-dark">
                Free updates
              </span>
            </div>
            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium text-neutral-500">
                {socials.map(([name, url]) => (
                  <a key={name} href={url} target="_blank" rel="noreferrer noopener" className="capitalize hover:text-brand">
                    {name}
                  </a>
                ))}
              </div>
            )}
          </div>
          <article className="space-y-4 text-[15px] leading-7 text-neutral-600">
            {aboutParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </article>
        </div>
      </section>

      {/* How it works — plain text steps */}
      <section id="how-it-works" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">How it works</p>
        <h2 className="mt-2 max-w-xl text-3xl font-extrabold">
          No login to buy. Just a few details and a secure payment.
        </h2>

        <div className="mt-10 max-w-3xl">
          {howItWorksItems.map((step) => (
            <div
              key={step.n}
              className="grid gap-1 border-t border-neutral-200 py-6 sm:grid-cols-[4rem_1fr] sm:gap-6 sm:py-7 last:border-b last:border-neutral-200"
            >
              <span className="font-display text-3xl font-extrabold leading-none text-neutral-300 sm:text-4xl">
                {step.n}
              </span>
              <div>
                <h3 className="text-lg font-bold sm:text-xl">{step.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600 sm:text-[15px]">{step.d}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 max-w-3xl space-y-3 rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
          <h3 className="text-lg font-bold sm:text-xl">No account, no password</h3>
          <p className="text-sm leading-relaxed text-neutral-700 sm:text-[15px]">
            To get a resource we only use your details for two things: sending you the file, and making your
            invoice. We never sell or use your data for anything else, and our policies say exactly how we
            handle it. If your resource does not arrive, just open support and raise a ticket with your Order
            ID. We will fix it, usually the same day.
          </p>
        </div>
      </section>

      {/* Newsletter */}
      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl bg-ink px-8 py-12 text-white sm:px-12">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold">Get new resource drops first</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              One short email when a new template, guide or tool is released. No spam, unsubscribe anytime.
            </p>
            <div className="mt-6">
              <NewsletterForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

type ResourceView = Awaited<ReturnType<typeof getResources>>[0];

function SpotlightCard({ resource, currency }: { resource: ResourceView | null; currency: "INR" | "USD" | null }) {
  if (!resource) {
    return (
      <div className="rounded-3xl border border-dashed border-neutral-200 bg-white/60 p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Featured resource</p>
        <p className="mt-2 text-sm leading-relaxed text-neutral-500">
          Nothing featured yet. Add a resource and it will appear here.
        </p>
        <Link href="/resources" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">
          Browse the catalog <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  const showCurrency = currency ?? "INR";
  const price = showCurrency === "INR" ? resource.priceINR : resource.priceUSD;
  const cover = resource.images[0];

  return (
    <div className="rounded-3xl border border-neutral-200/80 bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Featured resource</p>
      <Link href={`/resources/${resource.slug}`} className="group block">
        <div className="mt-3 aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-100">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={resource.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-neutral-100 font-display text-2xl font-extrabold text-neutral-300">
              {resource.title.charAt(0)}
            </div>
          )}
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
              {resource.category}
            </span>
            <h3 className="mt-2 line-clamp-2 font-display text-base font-bold leading-snug tracking-tight text-neutral-900">
              {resource.title}
            </h3>
          </div>
          <p className="shrink-0 whitespace-nowrap font-display text-base font-extrabold text-neutral-900">
            {formatPrice(price, showCurrency)}
          </p>
        </div>
        <p className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-neutral-700">
          View Resource <ArrowRight size={15} className="transition group-hover:translate-x-0.5 group-hover:text-ink" />
        </p>
      </Link>
    </div>
  );
}
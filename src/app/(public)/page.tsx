import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResourceCard } from "@/components/storefront/resource-card";
import { NewsletterForm } from "@/components/storefront/forms";
import { getResources, getSiteSettings } from "@/lib/queries";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings();
  return {
    title: { absolute: `${s.brandName} — Digital Resources for Creators` },
    description:
      s.heroSubtext || "Ready-to-use digital resources for creators. Zero-login checkout. Pay securely and get your file and PDF invoice in your inbox.",
    alternates: { canonical: "/" },
    openGraph: {
      title: `${s.brandName} — Digital Resources for Creators`,
      description: s.heroSubtext,
      url: "/",
      images: s.ogImageUrl ? [{ url: s.ogImageUrl, width: 1200, height: 630 }] : undefined,
    },
  };
}

export default async function HomePage() {
  const [settings, resources] = await Promise.all([getSiteSettings(), getResources()]);
  const aboutParagraphs = settings.aboutContent.split(/\n\s*\n/).filter(Boolean);
  const socials = Object.entries(settings.socials).filter(([, v]) => Boolean(v));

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

      {/* 1. Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand/5 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 text-xs font-semibold text-ink/70">
              <Sparkles size={14} className="text-brand" /> Zero-login instant delivery
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">
              {settings.heroHeadline}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/60">{settings.heroSubtext}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/resources">
                <Button variant="brand" size="lg">
                  Explore Resources <ArrowRight size={18} />
                </Button>
              </Link>
              <Link href="/support">
                <Button variant="outline" size="lg">
                  Need Help?
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ink/60">
              <span className="inline-flex items-center gap-2">
                <Mail size={16} className="text-brand" /> Instant Email Delivery
              </span>
              <span className="inline-flex items-center gap-2">
                <BadgeCheck size={16} className="text-brand" /> No Account Needed
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck size={16} className="text-brand" /> Verified Invoices
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured resources */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">Resources</p>
            <h2 className="mt-2 text-3xl font-extrabold">Made to be used, not just downloaded</h2>
          </div>
          <Link href="/resources" className="hidden shrink-0 text-sm font-semibold text-brand hover:underline sm:block">
            View all →
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* 2. About the Creator — asymmetric editorial split */}
      <section id="about" className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 rounded-3xl border border-line bg-white p-8 sm:p-12 md:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand">About</p>
            <h2 className="mt-2 text-3xl font-extrabold">{settings.aboutTitle}</h2>

            {settings.aboutImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.aboutImageUrl}
                alt={settings.aboutTitle}
                className="mt-6 aspect-[4/5] w-full max-w-[260px] rounded-3xl border border-line object-cover"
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
              <div className="mt-6 flex flex-wrap gap-3 text-sm font-medium text-ink/60">
                {socials.map(([name, url]) => (
                  <a key={name} href={url} target="_blank" rel="noreferrer noopener" className="capitalize hover:text-brand">
                    {name}
                  </a>
                ))}
              </div>
            )}
          </div>
          <article className="space-y-4 text-[15px] leading-7 text-ink/70">
            {aboutParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </article>
        </div>
      </section>

      {/* 3. How We Deliver — Zero-Login Info */}
      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">How we deliver</p>
        <h2 className="mt-2 max-w-xl text-3xl font-extrabold">Zero-login delivery in three simple steps</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { n: "01", t: "Choose your resource", d: "Browse the catalog and open the resource you want. Check the preview images and the description." },
            { n: "02", t: "Pay securely", d: "Enter your name, email, gender, phone and pin code. Pay with UPI, card or PayPal. No login or password needed." },
            { n: "03", t: "Get it in your inbox", d: "Your file link and a PDF invoice arrive in your email within seconds. Check Spam or Promotions if you do not see it." },
          ].map((step) => (
            <div key={step.n} className="rounded-2xl border border-line bg-white p-7 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5">
              <span className="font-display text-4xl font-extrabold text-brand/20">{step.n}</span>
              <h3 className="mt-3 text-lg font-bold">{step.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{step.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-brand/20 bg-brand/5 p-6 sm:p-8">
          <h3 className="text-lg font-bold text-brand-dark">No login hassle and full support assurance</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink/70">
            We do not store passwords for buyers because there are no buyer accounts. Your email is used only to
            deliver your file and invoice. If the email does not arrive within five minutes, raise a support ticket
            with your Order ID. Most delivery issues are fixed the same day. Duplicate payments and failed
            deliveries are always resolved, as described in our Refund Policy.
          </p>
        </div>
      </section>

      {/* 4. Newsletter */}
      <section className="mx-auto mt-24 max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-8 py-12 text-white sm:px-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand/30 blur-3xl" aria-hidden="true" />
          <div className="relative max-w-xl">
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

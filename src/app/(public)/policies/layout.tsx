import Link from "next/link";

const links = [
  { href: "/policies/privacy-policy", label: "Privacy Policy" },
  { href: "/policies/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/policies/refund-policy", label: "Refund & Cancellation Policy" },
  { href: "/policies/delivery-policy", label: "Digital Delivery Policy" },
  { href: "/policies/cookie-policy", label: "Cookie Policy" },
  { href: "/policies/disclaimer", label: "Disclaimer" },
];

export default function PoliciesLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[240px_1fr]">
      <aside className="h-fit rounded-2xl border border-line bg-white p-4">
        <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-ink/45">Legal &amp; Policies</p>
        <nav className="space-y-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="block rounded-xl px-3 py-2 text-sm text-ink/70 transition hover:bg-canvas hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </aside>
      <article className="prose-policy rounded-3xl border border-line bg-white p-7 sm:p-10">{children}</article>
    </section>
  );
}

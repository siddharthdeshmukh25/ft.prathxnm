import Link from "next/link";
import { demoSiteSettings } from "@/lib/demo-data";

const policyLinks = [
  { href: "/policies/privacy-policy", label: "Privacy Policy" },
  { href: "/policies/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/policies/refund-policy", label: "Refund Policy" },
  { href: "/policies/delivery-policy", label: "Digital Delivery Policy" },
  { href: "/policies/cookie-policy", label: "Cookie Policy" },
  { href: "/policies/disclaimer", label: "Disclaimer" },
];

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
  { href: "/support", label: "Support" },
];

export function Footer() {
  const s = demoSiteSettings;
  const socialEntries = Object.entries(s.socials).filter(([, url]) => Boolean(url));

  return (
    <footer className="mt-24 border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-xl font-extrabold">{s.brandName}</p>
          <p className="mt-2 max-w-sm text-sm text-ink/60">{s.tagline}</p>
          {s.supportEmail && (
            <p className="mt-4 text-sm text-ink/70">
              Email:{" "}
              <a className="font-medium text-brand hover:underline" href={`mailto:${s.supportEmail}`}>
                {s.supportEmail}
              </a>
            </p>
          )}
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/45">Quick Links</p>
          <ul className="space-y-2 text-sm text-ink/70">
            {quickLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/45">Policies</p>
          <ul className="space-y-2 text-sm text-ink/70">
            {policyLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-ink">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-ink/50 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} {s.brandName}. All rights reserved.</p>
          {socialEntries.length > 0 && (
            <div className="flex gap-4">
              {socialEntries.map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer" className="capitalize hover:text-ink">
                  {name}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

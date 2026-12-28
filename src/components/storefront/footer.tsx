import Link from "next/link";
import { Github, Globe, Instagram, Linkedin, Send, Youtube } from "lucide-react";
import type { SiteSettingsView } from "@/lib/queries";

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

const socialIcons = {
  instagram: Instagram,
  youtube: Youtube,
  twitter: Globe,
  linkedin: Linkedin,
  github: Github,
  telegram: Send,
} as const;

export function Footer({ settings }: { settings: SiteSettingsView }) {
  const s = settings;
  const socialEntries = (Object.entries(s.socials) as [keyof typeof s.socials, string][]).filter(([, url]) => Boolean(url));

  return (
    <footer className="mt-24 border-t border-neutral-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-2.5">
              {s.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={s.logoUrl} alt={s.brandName} className="h-9 w-9 rounded-lg object-cover" />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-sm font-extrabold text-white">
                  {s.brandName.charAt(0)}
                </span>
              )}
              <p className="font-display text-xl font-extrabold">{s.brandName}</p>
            </div>
            {s.tagline && <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/60">{s.tagline}</p>}

            {/* Blank contact fields are fully omitted from the DOM (blueprint 4.1) */}
            {(s.supportEmail || s.phone || s.address) && (
              <ul className="mt-4 space-y-1.5 text-sm text-ink/70">
                {s.supportEmail && (
                  <li>
                    Email:{" "}
                    <a className="font-medium text-brand hover:underline" href={`mailto:${s.supportEmail}`}>
                      {s.supportEmail}
                    </a>
                  </li>
                )}
                {s.phone && <li>Phone: {s.phone}</li>}
                {s.address && <li>Address: {s.address}</li>}
              </ul>
            )}
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/45">Quick Links</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink/70 lg:flex-col lg:gap-2">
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
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink/70 lg:flex-col lg:gap-2">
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
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-ink/50 sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} {s.brandName}. All rights reserved.</p>
          {socialEntries.length > 0 && (
            <div className="flex items-center gap-3">
              {socialEntries.map(([name, url]) => {
                const Icon = socialIcons[name];
                return (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={name}
                    className="rounded-full border border-line p-2 text-ink/60 transition hover:border-ink/30 hover:text-ink"
                  >
                    <Icon size={15} />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

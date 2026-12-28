import { CurrencyProvider } from "@/components/storefront/currency-provider";
import { Header } from "@/components/storefront/header";
import { Footer } from "@/components/storefront/footer";
import { AnalyticsTracker, CookieBanner } from "@/components/storefront/consent";
import { getSiteSettings } from "@/lib/queries";
import { detectCurrencyFromIp } from "@/lib/geo";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, detectedCurrency] = await Promise.all([getSiteSettings(), detectCurrencyFromIp()]);
  return (
    <CurrencyProvider detected={detectedCurrency}>
      <div className="flex min-h-screen flex-col">
        <Header brandName={settings.brandName} logoUrl={settings.logoUrl} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
      </div>
      <CookieBanner />
      <AnalyticsTracker />
    </CurrencyProvider>
  );
}

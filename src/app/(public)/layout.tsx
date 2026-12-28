import { CurrencyProvider } from "@/components/storefront/currency-provider";
import { Header } from "@/components/storefront/header";
import { Footer } from "@/components/storefront/footer";
import { AnalyticsTracker, CookieBanner } from "@/components/storefront/consent";
import { getSiteSettings } from "@/lib/queries";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <CurrencyProvider>
      <div className="flex min-h-screen flex-col">
        <Header brandName={settings.brandName} />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <CookieBanner />
      <AnalyticsTracker />
    </CurrencyProvider>
  );
}

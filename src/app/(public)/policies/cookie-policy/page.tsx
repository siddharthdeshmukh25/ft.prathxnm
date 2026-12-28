import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cookie Policy" };

export default function CookiePolicyPage() {
  return (
    <div className="space-y-4 text-[15px] leading-7 text-ink/70">
      <h1 className="text-3xl font-extrabold text-ink">Cookie Policy</h1>
      <p>This website uses a small number of cookies and local storage entries.</p>
      <h2 className="text-xl font-bold text-ink">Essential cookies and storage</h2>
      <p>We store your admin session in a secure, HttpOnly cookie for logged-in administrators only. We also store your cookie consent choice and currency preference in your browser.</p>
      <h2 className="text-xl font-bold text-ink">Analytics cookies</h2>
      <p>With your consent, we send lightweight analytics events to our own server. Analytics tracking does not start until you click "Accept Analytics" on the cookie banner.</p>
      <h2 className="text-xl font-bold text-ink">Managing your choice</h2>
      <p>To change your choice, clear this site's storage in your browser settings and reload the page. The consent banner will appear again.</p>
    </div>
  );
}

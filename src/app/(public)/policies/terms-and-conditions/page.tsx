import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <div className="space-y-4 text-[15px] leading-7 text-ink/70">
      <h1 className="text-3xl font-extrabold text-ink">Terms &amp; Conditions</h1>
      <p>By using this website and buying a resource, you agree to these terms.</p>
      <h2 className="text-xl font-bold text-ink">Digital product license</h2>
      <p>All resources are sold for personal use only. You may not resell, share publicly, redistribute, or upload the files to any public platform. You may not claim authorship of the resources.</p>
      <h2 className="text-xl font-bold text-ink">Intellectual property</h2>
      <p>All content on this website, including text, design, logos and resource files, belongs to the store owner unless stated otherwise. Unauthorized use is not allowed.</p>
      <h2 className="text-xl font-bold text-ink">Acceptable website usage</h2>
      <p>You agree not to misuse the website, send spam through contact forms, attempt to break security, or access admin areas without permission.</p>
      <h2 className="text-xl font-bold text-ink">Changes to terms</h2>
      <p>We may update these terms from time to time. Continued use of the website means you accept the updated terms.</p>
    </div>
  );
}

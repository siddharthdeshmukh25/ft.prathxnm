import type { Metadata } from "next";

export const metadata: Metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div className="space-y-4 text-[15px] leading-7 text-ink/70">
      <h1 className="text-3xl font-extrabold text-ink">Disclaimer</h1>
      <h2 className="text-xl font-bold text-ink">Educational and informational purpose</h2>
      <p>All resources on this website are provided for educational and informational purposes only. They do not guarantee any specific income, traffic, results or business outcome.</p>
      <h2 className="text-xl font-bold text-ink">Limitation of liability</h2>
      <p>We are not responsible for decisions you make based on the resources, or for results of third-party tools, platforms or external links mentioned in them. Your use of any resource is at your own risk.</p>
      <h2 className="text-xl font-bold text-ink">External links</h2>
      <p>Some resources may link to third-party websites. We do not control and are not responsible for their content, terms or privacy practices.</p>
    </div>
  );
}

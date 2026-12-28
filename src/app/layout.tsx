import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Prathxnm Studio — Digital Resources for Creators",
    template: "%s | Prathxnm Studio",
  },
  description:
    "Buy ready-to-use digital resources. No login needed. Pay securely and get your file and PDF invoice in your inbox right away.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

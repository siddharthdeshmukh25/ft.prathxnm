import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/sidebar";
import Link from "next/link";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  return (
    <div className="flex min-h-screen flex-col bg-canvas md:flex-row">
      <AdminSidebar />
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4 lg:px-8">
          <p className="text-sm text-zinc-500">Signed in as <span className="font-semibold text-zinc-900">{session.email}</span></p>
          <Link href="/" target="_blank" prefetch={true} className="text-sm font-semibold text-zinc-900 hover:underline">
            View Storefront ↗
          </Link>
        </header>
        <main className="admin-dashboard mx-auto w-full max-w-[1280px] px-6 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

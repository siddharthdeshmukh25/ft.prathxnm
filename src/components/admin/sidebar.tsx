"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Send,
  Settings,
  UserRound,
  Users,
} from "lucide-react";

const nav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/resources", label: "Resources", icon: Package },
  { href: "/admin/orders", label: "Orders & Invoices", icon: BookOpen },
  { href: "/admin/manual-send", label: "Manual Send", icon: Send },
  { href: "/admin/inbox", label: "Contacts & Support", icon: Inbox },
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/profile", label: "Self Info & Branding", icon: UserRound },
  { href: "/admin/settings/payments", label: "Payment Settings", icon: Settings },
  { href: "/admin/settings/email", label: "Email / SMTP", icon: Mail },
  { href: "/admin/analytics", label: "Analytics Hub", icon: BarChart3 },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <aside className="flex w-full flex-col border-b border-line bg-white md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div className="px-6 py-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand">Admin</p>
        <p className="font-display text-lg font-extrabold">Control Center</p>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                active ? "bg-ink text-white" : "text-ink/65 hover:bg-canvas hover:text-ink"
              }`}
            >
              <Icon size={16} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <button
        onClick={logout}
        className="m-3 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
      >
        <LogOut size={16} /> Logout
      </button>
    </aside>
  );
}

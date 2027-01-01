import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrafficChart } from "@/components/admin/traffic-chart";
import { getDashboardStats, isDemoMode } from "@/lib/admin-queries";
import { formatPrice } from "@/lib/utils";
import { Suspense } from "react";
import AdminLoading from "./loading";

export const dynamic = "force-dynamic";

export default function AdminOverviewPage() {
  return <Suspense fallback={<AdminLoading />}><OverviewContent /></Suspense>;
}

async function OverviewContent() {
  const [stats, demo] = await Promise.all([getDashboardStats(), Promise.resolve(isDemoMode())]);

  const cards = [
    { label: "Total Buyers / Orders", value: stats.totalOrders.toLocaleString() },
    { label: "Paid Orders", value: stats.paidOrders.toLocaleString() },
    { label: "Domestic Revenue (₹ INR)", value: formatPrice(stats.revenueINR, "INR") },
    { label: "International Revenue ($ USD)", value: formatPrice(stats.revenueUSD, "USD") },
    { label: "Pending Support Tickets", value: stats.pendingTickets.toLocaleString() },
    { label: "Subscribers", value: stats.subscriberCount.toLocaleString() },
    { label: "Active Resources", value: stats.activeResources.toLocaleString() },
  ];

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Overview</h1>
      <p className="mt-1 text-sm text-ink/55">Live store metrics from MongoDB.</p>

      {demo && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Demo mode: MongoDB is not connected. Add <code>MONGODB_URI</code> in <code>.env</code> to see real orders and traffic.
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.slice(0, 4).map((c) => (
          <Card key={c.label}>
            <CardHeader><CardTitle className="text-sm text-ink/55">{c.label}</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-extrabold">{c.value}</p></CardContent>
          </Card>
        ))}
        {cards.slice(4).map((c) => (
          <Card key={c.label}>
            <CardHeader><CardTitle className="text-sm text-ink/55">{c.label}</CardTitle></CardHeader>
            <CardContent><p className="text-3xl font-extrabold">{c.value}</p></CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader><CardTitle className="text-base">7-day traffic</CardTitle></CardHeader>
          <CardContent><TrafficChart data={stats.weekTraffic} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Recent orders</CardTitle></CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <p className="text-sm text-ink/50">No orders yet.</p>
            ) : (
              <div className="divide-y divide-line">
                {stats.recentOrders.map((o) => (
                  <div key={o.id} className="flex items-start justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-semibold">{o.customer.name || "Customer"}</p>
                      <p className="text-xs text-ink/50">{o.resourceTitle}</p>
                      <p className="mt-1 font-mono text-[11px] text-ink/40">{o.orderId}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold">{formatPrice(o.amount, o.currency)}</p>
                      <Badge
                        className={`mt-1 ${
                          o.deliveryStatus === "sent"
                            ? "border-brand/20 bg-brand/10 text-brand-dark"
                            : o.deliveryStatus === "failed"
                              ? "border-red-200 bg-red-50 text-red-700"
                              : "border-amber-200 bg-amber-50 text-amber-800"
                        }`}
                      >
                        {o.deliveryStatus}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

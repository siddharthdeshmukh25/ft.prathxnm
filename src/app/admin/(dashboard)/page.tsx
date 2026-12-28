import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrafficChart } from "@/components/admin/traffic-chart";
import { demoResources } from "@/lib/demo-data";

const week = [
  { day: "Mon", views: 120 },
  { day: "Tue", views: 180 },
  { day: "Wed", views: 150 },
  { day: "Thu", views: 240 },
  { day: "Fri", views: 310 },
  { day: "Sat", views: 280 },
  { day: "Sun", views: 360 },
];

const recentOrders = [
  { id: "ORD-20261228-1042", customer: "Aarav Sharma", resource: "Creator Launch Playbook", amount: "₹499", currency: "INR", status: "Delivered" },
  { id: "ORD-20261228-1041", customer: "Emily Carter", resource: "Notion Content OS Template", amount: "$15", currency: "USD", status: "Delivered" },
  { id: "ORD-20261227-1039", customer: "Rohan Mehta", resource: "Reels Hook Vault", amount: "₹299", currency: "INR", status: "Delivered" },
];

export default function AdminOverviewPage() {
  const totalSales = demoResources.reduce((sum, r) => sum + r.salesCount, 0);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Overview</h1>
      <p className="mt-1 text-sm text-ink/55">Demo data is shown until MongoDB is connected.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader><CardTitle className="text-sm text-ink/55">Total Buyers / Orders</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-extrabold">{totalSales}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-ink/55">Domestic Revenue (₹ INR)</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-extrabold">₹94,250</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-ink/55">International Revenue ($ USD)</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-extrabold">$2,310</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-ink/55">Pending Support Tickets</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-extrabold">2</p></CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader><CardTitle>7-day traffic</CardTitle></CardHeader>
          <CardContent><TrafficChart data={week} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Recent orders</CardTitle></CardHeader>
          <CardContent>
            <div className="divide-y divide-line">
              {recentOrders.map((o) => (
                <div key={o.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold">{o.customer}</p>
                    <p className="text-xs text-ink/50">{o.resource}</p>
                    <p className="mt-1 font-mono text-[11px] text-ink/40">{o.id}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{o.amount}</p>
                    <Badge className="mt-1 border-brand/20 bg-brand/10 text-brand-dark">{o.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

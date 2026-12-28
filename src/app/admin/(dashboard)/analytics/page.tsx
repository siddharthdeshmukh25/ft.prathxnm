import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrafficChart } from "@/components/admin/traffic-chart";

const data = [
  { day: "Dec 22", views: 320 },
  { day: "Dec 23", views: 410 },
  { day: "Dec 24", views: 380 },
  { day: "Dec 25", views: 520 },
  { day: "Dec 26", views: 610 },
  { day: "Dec 27", views: 570 },
  { day: "Dec 28", views: 730 },
];

const countries = [
  { name: "India", views: "1,240" },
  { name: "United States", views: "410" },
  { name: "United Kingdom", views: "160" },
  { name: "UAE", views: "120" },
];

const pages = [
  { path: "/", views: "980" },
  { path: "/resources", views: "540" },
  { path: "/resources/creator-launch-playbook", views: "310" },
  { path: "/support", views: "95" },
];

export default function AdminAnalyticsPage() {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Analytics Hub</h1>
          <p className="mt-1 text-sm text-ink/55">Privacy-first traffic metrics. No personal data stored.</p>
        </div>
        <div className="flex gap-2">
          {["24h", "7D", "1M", "1Y"].map((p) => (
            <Badge key={p} className={p === "7D" ? "border-ink bg-ink text-white" : ""}>{p}</Badge>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader><CardTitle className="text-base">Traffic (last 7 days)</CardTitle></CardHeader>
          <CardContent><TrafficChart data={data} height={260} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Top Countries</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {countries.map((c) => (
              <div key={c.name} className="flex items-center justify-between text-sm">
                <span className="text-ink/65">{c.name}</span>
                <span className="font-semibold">{c.views}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle className="text-base">Top Pages</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {pages.map((p) => (
            <div key={p.path} className="flex items-center justify-between text-sm">
              <span className="font-mono text-xs text-ink/65">{p.path}</span>
              <span className="font-semibold">{p.views}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <p className="mt-4 text-xs text-ink/45">Calendar single-day picker, device/source breakdowns and live aggregation are planned in Phase 5.</p>
    </div>
  );
}

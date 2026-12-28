"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrafficChart } from "./traffic-chart";

type Row = { name: string; views: number };

export type AnalyticsView = {
  range: string;
  day: string;
  totalViews: number;
  uniqueVisitors: number;
  series: { label: string; views: number }[];
  countries: Row[];
  sources: Row[];
  devices: Row[];
  pages: { path: string; views: number }[];
  isDemo: boolean;
};

const PIE_COLORS = ["#0f766e", "#111827", "#64748b", "#94a3b8", "#cbd5e1"];

function BreakdownCard({ title, rows, mono }: { title: string; rows: Row[]; mono?: boolean }) {
  const max = Math.max(...rows.map((r) => r.views), 1);
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent className="space-y-3">
        {rows.length === 0 && <p className="text-sm text-ink/50">No data yet.</p>}
        {rows.map((r) => (
          <div key={r.name}>
            <div className="flex items-center justify-between text-sm">
              <span className={mono ? "font-mono text-xs text-ink/65" : "text-ink/65"}>{r.name}</span>
              <span className="font-semibold">{r.views.toLocaleString()}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-canvas">
              <div className="h-full rounded-full bg-brand" style={{ width: `${Math.round((r.views / max) * 100)}%` }} />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function AnalyticsCharts({ data }: { data: AnalyticsView }) {
  const devices = data.devices.length ? data.devices : [{ name: "Unknown", views: 1 }];

  return (
    <div className="mt-6 space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader><CardTitle className="text-sm text-ink/55">Total Views</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-extrabold">{data.totalViews.toLocaleString()}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-ink/55">Unique Visitors</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-extrabold">{data.uniqueVisitors.toLocaleString()}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-ink/55">Top Country</CardTitle></CardHeader>
          <CardContent><p className="text-xl font-extrabold">{data.countries[0]?.name || "—"}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-ink/55">Top Source</CardTitle></CardHeader>
          <CardContent><p className="text-xl font-extrabold">{data.sources[0]?.name || "—"}</p></CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Traffic ({data.range === "day" ? data.day : data.range === "24h" ? "last 24 hours" : data.range === "7d" ? "last 7 days" : data.range === "1m" ? "last 30 days" : "last 12 months"})
            </CardTitle>
          </CardHeader>
          <CardContent><TrafficChart data={data.series} height={260} /></CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Devices</CardTitle></CardHeader>
          <CardContent>
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={devices} dataKey="views" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                    {devices.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <BreakdownCard title="Top Countries" rows={data.countries} />
        <BreakdownCard title="Traffic Sources" rows={data.sources} />
        <BreakdownCard title="Top Pages" rows={data.pages.map((p) => ({ name: p.path, views: p.views }))} mono />
      </div>
    </div>
  );
}

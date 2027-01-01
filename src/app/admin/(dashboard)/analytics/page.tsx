import Link from "next/link";
import { AnalyticsCharts } from "@/components/admin/analytics-charts";
import { getAnalytics, parseRange } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const presets = [
  { value: "24h", label: "24H" },
  { value: "7d", label: "7D" },
  { value: "1m", label: "1M" },
  { value: "1y", label: "1Y" },
] as const;

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; day?: string }>;
}) {
  const sp = await searchParams;
  const range = parseRange(sp.range);
  const day = sp.day || "";
  const data = await getAnalytics(range, day);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Analytics Hub</h1>
          <p className="mt-1 text-sm text-ink/55">Privacy-first traffic metrics. No personal data stored.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {presets.map((p) => {
            const active = range === p.value;
            return (
              <Link
                key={p.value}
                href={`/admin/analytics?range=${p.value}`}
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                  active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/65 hover:bg-canvas"
                }`}
              >
                {p.label}
              </Link>
            );
          })}
          <form method="GET" action="/admin/analytics" className="flex items-center gap-2">
            <input type="hidden" name="range" value="day" />
            <input
              type="date"
              name="day"
              defaultValue={data.day}
              className="h-9 rounded-lg border border-zinc-300 bg-white px-3 text-xs text-zinc-900 outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
              aria-label="Pick a single day"
            />
            <button
              type="submit"
              className={`h-9 rounded-lg border px-3.5 text-xs font-medium transition ${
                range === "day" ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/65 hover:bg-canvas"
              }`}
            >
              Day
            </button>
          </form>
        </div>
      </div>

      {data.isDemo && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          {range === "day" ? "No events recorded for this day. Showing sample data." : "Demo data is shown until traffic events are recorded in MongoDB."}
        </p>
      )}

      <AnalyticsCharts data={data} />
    </div>
  );
}

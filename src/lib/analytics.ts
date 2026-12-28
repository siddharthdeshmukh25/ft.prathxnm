import "server-only";
import { connectDb, isDbConfigured } from "./db";
import { AnalyticsEvent } from "@/models";

export type AnalyticsRange = "24h" | "7d" | "1m" | "1y" | "day";

export type AnalyticsResult = {
  range: AnalyticsRange;
  day: string;
  totalViews: number;
  uniqueVisitors: number;
  series: { label: string; views: number }[];
  countries: { name: string; views: number }[];
  sources: { name: string; views: number }[];
  devices: { name: string; views: number }[];
  pages: { path: string; views: number }[];
  isDemo: boolean;
};

const COUNTRY_NAMES: Record<string, string> = {
  IN: "India",
  US: "United States",
  GB: "United Kingdom",
  AE: "United Arab Emirates",
  CA: "Canada",
  AU: "Australia",
  DE: "Germany",
  SG: "Singapore",
  Unknown: "Unknown",
};

function countryLabel(code: string) {
  return COUNTRY_NAMES[code] || code || "Unknown";
}

function demoAnalytics(range: AnalyticsRange, day: string): AnalyticsResult {
  const base = range === "24h" || range === "day" ? 60 : range === "7d" ? 320 : range === "1m" ? 410 : 520;
  const labels: string[] = [];
  const series: { label: string; views: number }[] = [];

  if (range === "24h" || range === "day") {
    for (let h = 0; h < 24; h += 2) labels.push(`${String(h).padStart(2, "0")}:00`);
  } else if (range === "7d") {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      labels.push(d.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
    }
  } else if (range === "1m") {
    for (let i = 29; i >= 0; i -= 2) {
      const d = new Date(Date.now() - i * 86400000);
      labels.push(d.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
    }
  } else {
    for (let i = 11; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      labels.push(d.toLocaleDateString("en-US", { month: "short", year: "2-digit" }));
    }
  }

  let viewsTotal = 0;
  labels.forEach((label, i) => {
    const wave = Math.round(base * (0.7 + ((Math.sin(i + 1) + 1) / 2) * 0.6));
    series.push({ label, views: wave });
    viewsTotal += wave;
  });

  const countries = [
    { name: "India", views: Math.round(viewsTotal * 0.58) },
    { name: "United States", views: Math.round(viewsTotal * 0.19) },
    { name: "United Kingdom", views: Math.round(viewsTotal * 0.08) },
    { name: "United Arab Emirates", views: Math.round(viewsTotal * 0.06) },
    { name: "Canada", views: Math.round(viewsTotal * 0.04) },
  ];
  const sources = [
    { name: "Direct", views: Math.round(viewsTotal * 0.42) },
    { name: "Instagram", views: Math.round(viewsTotal * 0.26) },
    { name: "Google", views: Math.round(viewsTotal * 0.2) },
    { name: "YouTube", views: Math.round(viewsTotal * 0.12) },
  ];
  const devices = [
    { name: "Mobile", views: Math.round(viewsTotal * 0.66) },
    { name: "Desktop", views: Math.round(viewsTotal * 0.29) },
    { name: "Tablet", views: Math.round(viewsTotal * 0.05) },
  ];
  const pages = [
    { path: "/", views: Math.round(viewsTotal * 0.39) },
    { path: "/resources", views: Math.round(viewsTotal * 0.22) },
    { path: "/resources/creator-launch-playbook", views: Math.round(viewsTotal * 0.14) },
    { path: "/support", views: Math.round(viewsTotal * 0.05) },
  ];

  return {
    range,
    day,
    totalViews: viewsTotal,
    uniqueVisitors: Math.round(viewsTotal * 0.71),
    series,
    countries,
    sources,
    devices,
    pages,
    isDemo: true,
  };
}

function startOfDayUTC(dateStr: string) {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

/** Aggregated traffic metrics for the admin Analytics Hub. */
export async function getAnalytics(range: AnalyticsRange = "7d", day = ""): Promise<AnalyticsResult> {
  const today = new Date().toISOString().slice(0, 10);
  const selectedDay = /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : today;

  if (!isDbConfigured()) return demoAnalytics(range, selectedDay);

  try {
    await connectDb();
    const now = new Date();
    let start: Date;
    let end: Date = now;
    let groupFormat = "%b %d";

    if (range === "day") {
      start = startOfDayUTC(selectedDay);
      end = new Date(start.getTime() + 86400000);
      groupFormat = "%H:00";
    } else if (range === "24h") {
      start = new Date(now.getTime() - 24 * 3600_000);
      groupFormat = "%H:00";
    } else if (range === "7d") {
      start = new Date(now.getTime() - 7 * 86400_000);
    } else if (range === "1m") {
      start = new Date(now.getTime() - 30 * 86400_000);
    } else {
      start = new Date(now.getTime() - 365 * 86400_000);
      groupFormat = "%Y-%m";
    }

    const match = { $match: { createdAt: { $gte: start, $lt: end } } };

    const [seriesAgg, totalAgg, uniqueAgg, countryAgg, sourceAgg, deviceAgg, pageAgg] = await Promise.all([
      AnalyticsEvent.aggregate([
        match,
        { $group: { _id: { $dateToString: { format: groupFormat, date: "$createdAt", timezone: "UTC" } }, views: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      AnalyticsEvent.aggregate([match, { $count: "total" }]),
      AnalyticsEvent.aggregate([match, { $group: { _id: "$sessionHash" } }, { $count: "unique" }]),
      AnalyticsEvent.aggregate([match, { $group: { _id: "$country", views: { $sum: 1 } } }, { $sort: { views: -1 } }, { $limit: 8 }]),
      AnalyticsEvent.aggregate([match, { $group: { _id: "$referrer", views: { $sum: 1 } } }, { $sort: { views: -1 } }, { $limit: 8 }]),
      AnalyticsEvent.aggregate([match, { $group: { _id: "$deviceType", views: { $sum: 1 } } }, { $sort: { views: -1 } }]),
      AnalyticsEvent.aggregate([match, { $group: { _id: "$path", views: { $sum: 1 } } }, { $sort: { views: -1 } }, { $limit: 10 }]),
    ]);

    const totalViews = Number(totalAgg[0]?.total || 0);

    const result: AnalyticsResult = {
      range,
      day: selectedDay,
      totalViews,
      uniqueVisitors: Number(uniqueAgg[0]?.unique || 0),
      series: (seriesAgg as { _id: string; views: number }[]).map((s) => ({ label: s._id, views: s.views })),
      countries: (countryAgg as { _id: string; views: number }[]).map((c) => ({ name: countryLabel(c._id), views: c.views })),
      sources: (sourceAgg as { _id: string; views: number }[]).map((s) => ({ name: s._id || "Direct", views: s.views })),
      devices: (deviceAgg as { _id: string; views: number }[]).map((d) => ({ name: d._id || "Unknown", views: d.views })),
      pages: (pageAgg as { _id: string; views: number }[]).map((p) => ({ path: p._id || "/", views: p.views })),
      isDemo: false,
    };

    // If the database has no events yet, show demo charts so the dashboard is not empty.
    if (totalViews === 0) return { ...demoAnalytics(range, selectedDay), isDemo: true };
    return result;
  } catch (err) {
    console.error("[analytics] aggregation failed, using demo data:", err);
    return demoAnalytics(range, selectedDay);
  }
}

export function parseRange(value: string | undefined): AnalyticsRange {
  return value === "24h" || value === "7d" || value === "1m" || value === "1y" || value === "day" ? value : "7d";
}

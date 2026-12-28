import { NextResponse } from "next/server";
import { UAParser } from "ua-parser-js";
import { connectDb, isDbConfigured } from "@/lib/db";
import { AnalyticsEvent } from "@/models";
import { hashIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.path !== "string") return NextResponse.json({ ok: false }, { status: 400 });

  if (isDbConfigured()) {
    await connectDb();
    const ua = new UAParser(req.headers.get("user-agent") || "").getResult();
    const country =
      req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || "Unknown";
    let referrerHost = "";
    try {
      if (body.referrer) referrerHost = new URL(body.referrer).hostname;
    } catch {}
    await AnalyticsEvent.create({
      sessionHash: hashIp(req.headers.get("x-forwarded-for") || "127.0.0.1"),
      path: body.path.slice(0, 300),
      country,
      referrer: referrerHost,
      utmSource: typeof body.utmSource === "string" ? body.utmSource.slice(0, 100) : "",
      deviceType: ua.device.type || "desktop",
      os: ua.os.name || "Unknown",
      browser: ua.browser.name || "Unknown",
    });
  }
  return NextResponse.json({ ok: true });
}

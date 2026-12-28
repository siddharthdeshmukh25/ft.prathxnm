import { NextResponse } from "next/server";
import { UAParser } from "ua-parser-js";
import { connectDb, isDbConfigured } from "@/lib/db";
import { AnalyticsEvent } from "@/models";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/rate-limit";
import { sanitize } from "@/lib/security";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit(`track:${ip}`, 80, 1);
  if (!rl.allowed) return NextResponse.json({ ok: false }, { status: 429 });

  const raw = await req.json().catch(() => null);
  const body = raw ? (sanitize(raw) as Record<string, unknown>) : null;
  if (!body || typeof body.path !== "string" || !body.path.startsWith("/")) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (isDbConfigured()) {
    try {
      await connectDb();
      const userAgent = req.headers.get("user-agent") || "";
      const ua = new UAParser(userAgent).getResult();
      const country = req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || "Unknown";
      let referrerHost = "";
      try {
        if (typeof body.referrer === "string" && body.referrer) referrerHost = new URL(body.referrer).hostname;
      } catch {
        referrerHost = "";
      }
      const deviceType = ua.device.type === "tablet" ? "Tablet" : ua.device.type === "mobile" ? "Mobile" : "Desktop";
      await AnalyticsEvent.create({
        sessionHash: hashIp(`${ip}:${userAgent}`),
        path: body.path.slice(0, 300),
        country,
        referrer: referrerHost,
        utmSource: typeof body.utmSource === "string" ? body.utmSource.slice(0, 100) : "",
        utmCampaign: typeof body.utmCampaign === "string" ? body.utmCampaign.slice(0, 100) : "",
        deviceType,
        os: ua.os.name || "Unknown",
        browser: ua.browser.name || "Unknown",
      });
    } catch (err) {
      console.error("[analytics] track failed:", err);
    }
  }
  return NextResponse.json({ ok: true });
}

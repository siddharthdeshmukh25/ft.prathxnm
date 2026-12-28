import { NextResponse } from "next/server";
import { subscribeSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Subscriber } from "@/models";
import { isSameOrigin, sanitize, verifyTurnstile } from "@/lib/security";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`subscribe:${ip}`, 3, 15);
  if (!rl.allowed) return NextResponse.json({ error: "Too many requests. Try again in 15 minutes." }, { status: 429 });

  const raw = await req.json().catch(() => null);
  const parsed = subscribeSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });

  const turnstileOk = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!turnstileOk) return NextResponse.json({ error: "Bot verification failed. Please try again." }, { status: 400 });

  if (isDbConfigured()) {
    await connectDb();
    await Subscriber.updateOne(
      { email: parsed.data.email.toLowerCase() },
      { $setOnInsert: { email: parsed.data.email.toLowerCase(), sourcePage: parsed.data.sourcePage || "/" } },
      { upsert: true }
    );
  }
  return NextResponse.json({ ok: true });
}

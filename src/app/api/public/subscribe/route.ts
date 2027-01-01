import { NextResponse } from "next/server";
import { subscribeSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp, hashSubscriberIp } from "@/lib/rate-limit";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Subscriber } from "@/models";
import { isSameOrigin, sanitize, verifyTurnstile } from "@/lib/security";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  const ip = getClientIp(req);
  const requestLimit = await checkRateLimit(`subscribe-attempt:${ip}`, 3, 15);
  if (!requestLimit.allowed) {
    return NextResponse.json({ error: "Too many requests. Try again in 15 minutes." }, { status: 429 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = subscribeSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });

  const turnstileOk = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!turnstileOk) return NextResponse.json({ error: "Bot verification failed. Please try again." }, { status: 400 });

  if (!isDbConfigured()) {
    return NextResponse.json({ error: "Subscriptions are temporarily unavailable. Please try again later." }, { status: 503 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const ipHash = hashSubscriberIp(ip);
  try {
    await connectDb();
    const existing = await Subscriber.findOne({ email }).collation({ locale: "en", strength: 2 }).select("_id").lean();
    if (existing) {
      return NextResponse.json({ error: "This email is already subscribed." }, { status: 409 });
    }

    const ipSubscriberCount = await Subscriber.countDocuments({ ipHash });
    if (ipSubscriberCount >= 2) {
      return NextResponse.json(
        { error: "Only two email addresses can subscribe from this network." },
        { status: 429 }
      );
    }

    await Subscriber.create({ email, sourcePage: parsed.data.sourcePage || "/", ipHash });
  } catch (error) {
    if ((error as { code?: number })?.code === 11000) {
      return NextResponse.json({ error: "This email is already subscribed." }, { status: 409 });
    }
    console.error("[subscribe] request failed:", error instanceof Error ? error.name : "unknown error");
    return NextResponse.json({ error: "Could not subscribe right now. Please try again later." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, message: "You are subscribed. Watch your inbox for new drops." });
}

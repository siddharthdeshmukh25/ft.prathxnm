import { NextResponse } from "next/server";
import { subscribeSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Subscriber } from "@/models";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit(`subscribe:${ip}`, 3, 15);
  if (!rl.allowed) return NextResponse.json({ error: "Too many requests. Try later." }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });

  if (isDbConfigured()) {
    await connectDb();
    await Subscriber.updateOne(
      { email: parsed.data.email.toLowerCase() },
      { $setOnInsert: { email: parsed.data.email.toLowerCase(), sourcePage: parsed.data.sourcePage } },
      { upsert: true }
    );
  }
  return NextResponse.json({ ok: true });
}

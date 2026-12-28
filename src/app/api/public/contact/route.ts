import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/rate-limit";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Inquiry } from "@/models";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit(`contact:${ip}`, 3, 15);
  if (!rl.allowed) return NextResponse.json({ error: "Too many submissions. Try again later." }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Please check the form fields." }, { status: 400 });

  const { type = "contact", ...data } = parsed.data;
  const ticketId = type === "support" ? `SUP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}` : undefined;

  if (isDbConfigured()) {
    await connectDb();
    await Inquiry.create({
      ...data,
      type,
      ticketId,
      status: type === "support" ? "ticket_open" : "new",
      ipHash: hashIp(ip),
    });
  }
  return NextResponse.json({ ok: true, ticketId });
}

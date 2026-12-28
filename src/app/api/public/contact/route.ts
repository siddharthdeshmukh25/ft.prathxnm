import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validators";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/rate-limit";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Inquiry } from "@/models";
import { isSameOrigin, sanitize, verifyTurnstile } from "@/lib/security";
import { getSiteSettings } from "@/lib/queries";
import { sendAndLog } from "@/lib/mailer";
import { contactAckEmail, supportTicketEmail } from "@/lib/email-templates";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  const ip = getClientIp(req);
  const rl = await checkRateLimit(`contact:${ip}`, 3, 15);
  if (!rl.allowed) return NextResponse.json({ error: "Too many submissions. Try again in 15 minutes." }, { status: 429 });

  const raw = await req.json().catch(() => null);
  const parsed = contactSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) return NextResponse.json({ error: "Please check the form fields." }, { status: 400 });

  const turnstileOk = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!turnstileOk) return NextResponse.json({ error: "Bot verification failed. Please try again." }, { status: 400 });

  const { type = "contact", turnstileToken, honeypot, ...data } = parsed.data;
  void turnstileToken;
  void honeypot;

  const year = new Date().getFullYear();
  let ticketId: string | undefined;

  if (isDbConfigured()) {
    await connectDb();
    if (type === "support") {
      const count = await Inquiry.countDocuments({ type: "support" });
      ticketId = `SUP-${year}-${String(count + 1).padStart(4, "0")}`;
    }
    await Inquiry.create({
      ...data,
      type,
      ticketId,
      priority: type === "support" ? "high" : "normal",
      status: type === "support" ? "ticket_open" : "new",
      ipHash: hashIp(ip),
    });
  } else if (type === "support") {
    ticketId = `SUP-${year}-${String(Math.floor(1000 + Math.random() * 9000))}`;
  }

  // Confirmation email to the visitor (support tickets and contact messages).
  try {
    const settings = await getSiteSettings();
    const brand = { brandName: settings.brandName, supportEmail: settings.supportEmail };
    const html =
      type === "support" && ticketId
        ? supportTicketEmail({ brand, name: data.name, ticketId, message: data.message, orderId: data.orderId })
        : contactAckEmail({ brand, name: data.name, message: data.message });
    await sendAndLog({
      to: data.email,
      subject: type === "support" && ticketId ? `Support ticket ${ticketId} received` : `We received your message — ${settings.brandName}`,
      html,
      kind: "support",
    });
  } catch (err) {
    console.error("[contact] confirmation email failed:", err);
  }

  return NextResponse.json({ ok: true, ticketId });
}

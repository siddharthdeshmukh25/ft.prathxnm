import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-guard";
import { sendAndLog } from "@/lib/mailer";
import { testEmail } from "@/lib/email-templates";
import { getSiteSettings } from "@/lib/queries";

const schema = z.object({ to: z.string().trim().email() });

export async function POST(req: Request) {
  const deny = await requireAdmin(req, { mutating: true, requireDb: false });
  if (deny) return deny;

  const raw = await req.json().catch(() => null);
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid recipient email." }, { status: 400 });

  const settings = await getSiteSettings();
  const result = await sendAndLog({
    to: parsed.data.to,
    subject: `Test email — ${settings.brandName}`,
    html: testEmail({ brandName: settings.brandName, supportEmail: settings.supportEmail }),
    kind: "test",
  });

  if (!result.sent) return NextResponse.json({ error: result.error || "Test email failed." }, { status: 400 });
  return NextResponse.json({ ok: true });
}

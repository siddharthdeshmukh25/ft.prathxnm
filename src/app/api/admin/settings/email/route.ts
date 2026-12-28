import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { emailSettingsSchema } from "@/lib/validators";
import { EmailConfig } from "@/models";
import { sanitize } from "@/lib/security";
import { encryptSecret } from "@/lib/crypto";

export async function PUT(req: Request) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const raw = await req.json().catch(() => null);
  const parsed = emailSettingsSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check email settings." }, { status: 400 });
  }

  const existing = (await EmailConfig.findOne().sort({ updatedAt: -1 }).lean()) as unknown as {
    gmailAppPassEnc?: string;
    smtpPassEnc?: string;
  } | null;

  try {
    const d = parsed.data;
    const gmailAppPassEnc = d.gmailAppPass ? encryptSecret(d.gmailAppPass) : existing?.gmailAppPassEnc || "";
    const smtpPassEnc = d.smtpPass ? encryptSecret(d.smtpPass) : existing?.smtpPassEnc || "";

    await EmailConfig.findOneAndUpdate(
      {},
      {
        $set: {
          provider: d.provider,
          gmailUser: d.gmailUser,
          gmailAppPassEnc,
          smtpHost: d.smtpHost,
          smtpPort: d.smtpPort,
          smtpSecure: d.smtpSecure,
          smtpUser: d.smtpUser,
          smtpPassEnc,
          fromName: d.fromName,
          fromEmail: d.fromEmail,
        },
      },
      { upsert: true, new: true, sort: { updatedAt: -1 } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not encrypt and save secrets. Check ENCRYPTION_KEY in .env." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}

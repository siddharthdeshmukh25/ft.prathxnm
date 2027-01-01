import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { profileSchema } from "@/lib/validators";
import { SiteSettings } from "@/models";
import { sanitize } from "@/lib/security";
import { encryptSecret } from "@/lib/crypto";
import { revalidateTag } from "next/cache";

export async function PUT(req: Request) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const raw = await req.json().catch(() => null);
  const parsed = profileSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check the profile fields." }, { status: 400 });
  }

  const { turnstileSecret, ...data } = parsed.data;

  const existing = (await SiteSettings.findOne().sort({ updatedAt: -1 }).lean()) as unknown as {
    turnstileSecretEnc?: string;
  } | null;

  let turnstileSecretEnc = existing?.turnstileSecretEnc || "";
  try {
    if (turnstileSecret) turnstileSecretEnc = encryptSecret(turnstileSecret);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not encrypt the Turnstile secret. Check .env." },
      { status: 500 }
    );
  }

  await SiteSettings.findOneAndUpdate(
    {},
    { $set: { ...data, turnstileSecretEnc } },
    { upsert: true, new: true, sort: { updatedAt: -1 } }
  );
  revalidateTag("site-settings");
  return NextResponse.json({ ok: true });
}

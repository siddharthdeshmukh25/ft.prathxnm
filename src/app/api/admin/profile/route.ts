import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { profileSchema } from "@/lib/validators";
import { SiteSettings } from "@/models";
import { sanitize } from "@/lib/security";

export async function PUT(req: Request) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const raw = await req.json().catch(() => null);
  const parsed = profileSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check the profile fields." }, { status: 400 });
  }

  await SiteSettings.findOneAndUpdate(
    {},
    { $set: parsed.data },
    { upsert: true, new: true, sort: { updatedAt: -1 } }
  );
  return NextResponse.json({ ok: true });
}

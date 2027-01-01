import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { resourceSchema } from "@/lib/validators";
import { Resource } from "@/models";
import { sanitize } from "@/lib/security";
import { revalidateTag } from "next/cache";

export async function POST(req: Request) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const raw = await req.json().catch(() => null);
  const parsed = resourceSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check the resource fields." }, { status: 400 });
  }

  const existing = await Resource.findOne({ slug: parsed.data.slug }).lean();
  if (existing) return NextResponse.json({ error: "This slug already exists. Choose a unique slug." }, { status: 409 });

  const doc = await Resource.create(parsed.data);
  revalidateTag("resources");
  return NextResponse.json({ ok: true, id: String(doc._id) });
}

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { resourceSchema } from "@/lib/validators";
import { Resource } from "@/models";
import { sanitize } from "@/lib/security";
import { revalidateTag } from "next/cache";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const { id } = await params;
  const raw = await req.json().catch(() => null);
  const parsed = resourceSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check the resource fields." }, { status: 400 });
  }

  const clash = await Resource.findOne({ slug: parsed.data.slug, _id: { $ne: id } }).lean();
  if (clash) return NextResponse.json({ error: "This slug is already used by another resource." }, { status: 409 });

  const updated = await Resource.findByIdAndUpdate(id, { $set: parsed.data }, { new: true }).lean();
  if (!updated) return NextResponse.json({ error: "Resource not found." }, { status: 404 });
  revalidateTag("resources");
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const { id } = await params;
  const deleted = await Resource.findByIdAndDelete(id).lean();
  if (!deleted) return NextResponse.json({ error: "Resource not found." }, { status: 404 });
  revalidateTag("resources");
  return NextResponse.json({ ok: true });
}

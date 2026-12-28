import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { inquiryUpdateSchema } from "@/lib/validators";
import { Inquiry } from "@/models";
import { sanitize } from "@/lib/security";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const { id } = await params;
  const raw = await req.json().catch(() => null);
  const parsed = inquiryUpdateSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) return NextResponse.json({ error: "Invalid update." }, { status: 400 });

  const update: Record<string, unknown> = {};
  if (parsed.data.status) update.status = parsed.data.status;
  if (parsed.data.adminNote !== undefined) update.adminNote = parsed.data.adminNote;

  const updated = await Inquiry.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
  if (!updated) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

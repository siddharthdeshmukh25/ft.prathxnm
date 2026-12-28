import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { Subscriber } from "@/models";

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const { id } = await params;
  const deleted = await Subscriber.findByIdAndDelete(id).lean();
  if (!deleted) return NextResponse.json({ error: "Subscriber not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

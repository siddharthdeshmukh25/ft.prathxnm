import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { resendOrderEmail } from "@/lib/fulfillment";

type Ctx = { params: Promise<{ id: string }> };

/** 1-click resend for an order (id = our internal orderId like ORD-20261228-1042). */
export async function POST(req: Request, { params }: Ctx) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const { id } = await params;
  const result = await resendOrderEmail(id);
  if (!result.ok) return NextResponse.json({ error: result.error || "Resend failed." }, { status: 400 });
  return NextResponse.json({ ok: true });
}

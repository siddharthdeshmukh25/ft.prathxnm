import { NextResponse } from "next/server";

// PayPal webhook receiver. Verification + capture handler added in Phase 4.
export async function POST() {
  return NextResponse.json({ ok: true, note: "PayPal webhook placeholder" });
}

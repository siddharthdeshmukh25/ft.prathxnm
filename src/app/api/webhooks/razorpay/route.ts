import { NextResponse } from "next/server";

// Razorpay webhook receiver. Signature check + order delivery added in Phase 4.
export async function POST() {
  return NextResponse.json({ ok: true, note: "Razorpay webhook placeholder" });
}

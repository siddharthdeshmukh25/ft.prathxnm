import "server-only";
import { NextResponse } from "next/server";
import { getSession } from "./auth";
import { isSameOrigin } from "./security";
import { isDbConfigured } from "./db";

/**
 * Guard for /api/admin/* handlers.
 * Returns a NextResponse when the request must be rejected, otherwise null.
 */
export async function requireAdmin(req: Request, opts: { mutating?: boolean; requireDb?: boolean } = {}) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized. Please sign in again." }, { status: 401 });
  if (opts.mutating && !isSameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  if (opts.requireDb !== false && !isDbConfigured()) {
    return NextResponse.json(
      { error: "MongoDB is not connected. Add MONGODB_URI in .env to save data." },
      { status: 503 }
    );
  }
  return null;
}

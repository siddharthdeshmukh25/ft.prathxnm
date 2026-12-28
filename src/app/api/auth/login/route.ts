import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/validators";
import { createSessionToken, setSessionCookie, lockoutForStage } from "@/lib/auth";
import { getClientIp } from "@/lib/rate-limit";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Admin } from "@/models";
import { demoAdmin } from "@/lib/demo-data";
import { isSameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter valid email and password." }, { status: 400 });

  const { email, password } = parsed.data;
  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") || "";

  if (!isDbConfigured()) {
    if (email.toLowerCase() === demoAdmin.email.toLowerCase() && password === demoAdmin.password) {
      const token = await createSessionToken({ sub: "demo-admin", email: demoAdmin.email }, ua);
      await setSessionCookie(token);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
  }

  await connectDb();
  const admin = await Admin.findOne({ email: email.toLowerCase() });
  if (!admin) {
    void ip;
    return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
  }

  const now = Date.now();
  if (admin.lockedUntil && admin.lockedUntil.getTime() > now) {
    const retryAfterSec = Math.ceil((admin.lockedUntil.getTime() - now) / 1000);
    return NextResponse.json(
      {
        error: `Account locked. Try again in ${Math.ceil(retryAfterSec / 60)} minute(s).`,
        retryAfterSec,
        locked: true,
      },
      { status: 423 }
    );
  }

  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) {
    admin.failedAttempts = (admin.failedAttempts || 0) + 1;

    // 5 wrong tries per stage: stage 0 -> 10 min, stage 1 -> 20 min, stage 2+ -> 2 hours.
    if (admin.failedAttempts >= 5) {
      const minutes = lockoutForStage(admin.lockoutStage || 0);
      admin.lockedUntil = new Date(now + minutes * 60_000);
      admin.lockoutStage = Math.min((admin.lockoutStage || 0) + 1, 3);
      admin.failedAttempts = 0;
      await admin.save();
      return NextResponse.json(
        {
          error: `Too many failed attempts. Login locked for ${minutes} minutes.`,
          retryAfterSec: minutes * 60,
          locked: true,
        },
        { status: 423 }
      );
    }

    const left = 5 - admin.failedAttempts;
    await admin.save();
    return NextResponse.json(
      { error: `Wrong email or password. ${left} attempt(s) left before lockout.`, attemptsLeft: left },
      { status: 401 }
    );
  }

  admin.failedAttempts = 0;
  admin.lockoutStage = 0;
  admin.lockedUntil = null;
  admin.lastLoginAt = new Date();
  await admin.save();

  const token = await createSessionToken({ sub: String(admin._id), email: admin.email }, ua);
  await setSessionCookie(token);
  return NextResponse.json({ ok: true });
}

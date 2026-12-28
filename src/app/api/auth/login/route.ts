import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/validators";
import { createSessionToken, setSessionCookie, nextLockoutDuration } from "@/lib/auth";
import { getClientIp } from "@/lib/rate-limit";
import { connectDb, isDbConfigured } from "@/lib/db";
import { Admin } from "@/models";
import { demoAdmin } from "@/lib/demo-data";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter valid email and password." }, { status: 400 });

  const { email, password } = parsed.data;
  const ip = getClientIp(req);

  if (!isDbConfigured()) {
    if (email.toLowerCase() === demoAdmin.email.toLowerCase() && password === demoAdmin.password) {
      const token = await createSessionToken({ sub: "demo-admin", email: demoAdmin.email });
      await setSessionCookie(token);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });
  }

  await connectDb();
  const admin = await Admin.findOne({ email: email.toLowerCase() });
  if (!admin) return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });

  if (admin.lockedUntil && admin.lockedUntil > new Date()) {
    const mins = Math.ceil((admin.lockedUntil.getTime() - Date.now()) / 60000);
    return NextResponse.json({ error: `Account locked. Try again in ${mins} minutes.` }, { status: 423 });
  }

  const ok = await bcrypt.compare(password, admin.passwordHash);
  if (!ok) {
    admin.failedAttempts += 1;
    const lockMinutes = nextLockoutDuration(admin.failedAttempts);
    if (lockMinutes > 0) {
      admin.lockedUntil = new Date(Date.now() + lockMinutes * 60_000);
      admin.lockoutStage = admin.lockoutStage + 1;
    }
    await admin.save();
    if (lockMinutes > 0) {
      return NextResponse.json(
        { error: `Too many failed attempts. Locked for ${lockMinutes} minutes.` },
        { status: 423 }
      );
    }
    return NextResponse.json(
      { error: `Wrong email or password. ${5 - (admin.failedAttempts % 5)} attempts left.` },
      { status: 401 }
    );
  }

  admin.failedAttempts = 0;
  admin.lockoutStage = 0;
  admin.lockedUntil = null;
  admin.lastLoginAt = new Date();
  await admin.save();

  const token = await createSessionToken({ sub: String(admin._id), email: admin.email });
  await setSessionCookie(token);
  void ip;
  return NextResponse.json({ ok: true });
}

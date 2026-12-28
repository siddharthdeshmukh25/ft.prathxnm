import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "admin_session";
const SESSION_HOURS = 8;

function getSecret() {
  const secret = process.env.JWT_SECRET || "dev-only-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: { sub: string; email: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as { sub: string; email: string };
  } catch {
    return null;
  }
}

export async function getSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function setSessionCookie(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

// Progressive lockout spec:
// 5 wrong attempts -> 10 min, next 5 -> 20 min, next 5 -> 2 hours
export const LOCKOUT_TIERS = [10, 20, 120];

export function nextLockoutDuration(failedAttempts: number) {
  if (failedAttempts < 5) return 0;
  if (failedAttempts < 10) return LOCKOUT_TIERS[0];
  if (failedAttempts < 15) return LOCKOUT_TIERS[1];
  return LOCKOUT_TIERS[2];
}

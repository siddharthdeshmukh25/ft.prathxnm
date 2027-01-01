import { SignJWT, jwtVerify } from "jose";

export const CHECKOUT_ACCESS_COOKIE = "checkout_access";
const ACCESS_TTL_SECONDS = 2 * 60 * 60;

function secret() {
  return new TextEncoder().encode(process.env.JWT_SECRET || "dev-only-secret-change-me");
}

async function hash(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value.slice(0, 300)));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function createCheckoutAccessToken(slug: string, userAgent: string) {
  return new SignJWT({ slug, uaHash: await hash(userAgent) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_SECONDS}s`)
    .sign(secret());
}

export async function verifyCheckoutAccessToken(token: string, userAgent: string, slug?: string) {
  try {
    const { payload } = await jwtVerify(token, secret());
    return typeof payload.slug === "string" &&
      (!slug || payload.slug === slug) &&
      payload.uaHash === await hash(userAgent);
  } catch {
    return false;
  }
}

export async function hasCheckoutAccess(req: Request, slug?: string) {
  const cookieHeader = req.headers.get("cookie") || "";
  const token = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CHECKOUT_ACCESS_COOKIE}=`))
    ?.slice(CHECKOUT_ACCESS_COOKIE.length + 1);
  return Boolean(token && await verifyCheckoutAccessToken(token, req.headers.get("user-agent") || "", slug));
}

export const CHECKOUT_ACCESS_MAX_AGE = ACCESS_TTL_SECONDS;

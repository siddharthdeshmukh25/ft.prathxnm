import "server-only";
import crypto from "crypto";

/** Same-origin check for browser mutating requests (CSRF guard). */
export function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // server-to-server / curl callers have no browser origin
  try {
    const originHost = new URL(origin).host;
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return Boolean(host) && originHost === host;
  } catch {
    return false;
  }
}

/** Remove MongoDB operator keys ($foo) and dotted keys to block NoSQL injection. */
export function sanitize<T>(input: T): T {
  if (Array.isArray(input)) return input.map((v) => sanitize(v)) as unknown as T;
  if (input && typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      if (key.startsWith("$") || key.includes(".")) continue;
      out[key] = sanitize(value);
    }
    return out as T;
  }
  return input;
}

/** Escape user text before putting it in HTML emails. */
export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Cloudflare Turnstile verification. Keys come from the admin panel; when no secret is set the check is skipped. */
export async function verifyTurnstile(token: string | undefined, ip: string) {
  const { getTurnstileConfig } = await import("./config");
  const { secret } = await getTurnstileConfig();
  if (!secret) return true;
  if (!token) return false;
  try {
    const form = new URLSearchParams({ secret, response: token, remoteip: ip });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      cache: "no-store",
    });
    const data = (await res.json()) as { success?: boolean };
    return Boolean(data.success);
  } catch {
    return false;
  }
}

export function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

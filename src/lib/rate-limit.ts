import "server-only";
import crypto from "crypto";
import { connectDb, isDbConfigured } from "./db";
import { RateLimit } from "@/models";

export function getClientIp(req: Request) {
  const h = req.headers;
  return (
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("cf-connecting-ip") ||
    "127.0.0.1"
  );
}

export function hashIp(ip: string) {
  return crypto.createHash("sha256").update(`${ip}:${new Date().toISOString().slice(0, 10)}`).digest("hex");
}

/** Stable, non-reversible address hash for long-lived per-IP subscriber caps. */
export function hashSubscriberIp(ip: string) {
  const secret = process.env.JWT_SECRET || "dev-only-secret-change-me";
  return crypto.createHmac("sha256", secret).update(`newsletter:${ip}`).digest("hex");
}

const memory = new Map<string, { count: number; expiresAt: number }>();

export async function checkRateLimit(key: string, limit: number, windowMinutes: number) {
  const expiresAt = new Date(Date.now() + windowMinutes * 60_000);
  if (!isDbConfigured()) {
    const now = Date.now();
    const entry = memory.get(key);
    if (!entry || entry.expiresAt < now) {
      memory.set(key, { count: 1, expiresAt: expiresAt.getTime() });
      return { allowed: true, remaining: limit - 1 };
    }
    entry.count += 1;
    return { allowed: entry.count <= limit, remaining: Math.max(0, limit - entry.count) };
  }
  await connectDb();
  const doc = await RateLimit.findOneAndUpdate(
    { key },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
    { upsert: true, new: true }
  );
  return { allowed: doc.count <= limit, remaining: Math.max(0, limit - doc.count) };
}

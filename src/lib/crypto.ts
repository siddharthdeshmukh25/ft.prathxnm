import "server-only";
import crypto from "crypto";

/**
 * AES key. ENCRYPTION_KEY wins. When it is missing we derive a stable 32-byte key
 * from JWT_SECRET, so the app needs only MongoDB + admin + JWT in .env.
 * Set ENCRYPTION_KEY in production if you ever rotate JWT_SECRET.
 */
function getKey() {
  const hex = process.env.ENCRYPTION_KEY;
  if (hex) {
    const key = Buffer.from(hex, "hex");
    if (key.length !== 32) throw new Error("ENCRYPTION_KEY must be 32 bytes in hex");
    return key;
  }
  const fallback = process.env.JWT_SECRET;
  if (!fallback) throw new Error("Set JWT_SECRET (or ENCRYPTION_KEY) in .env to store secrets");
  return crypto.createHash("sha256").update(`ft-secrets:${fallback}`).digest();
}

export function encryptSecret(plain: string) {
  const key = getKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(payload: string) {
  const key = getKey();
  const [ivHex, tagHex, dataHex] = payload.split(":");
  if (!ivHex || !tagHex || !dataHex) throw new Error("Invalid encrypted payload");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivHex, "hex"));
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));
  return Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
}

export function maskSecret(value: string) {
  if (value.length <= 4) return "••••••";
  return `••••••${value.slice(-4)}`;
}

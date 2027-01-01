import "server-only";
import { headers } from "next/headers";

export type DetectedCurrency = "INR" | "USD";

const COUNTRY_HEADERS = [
  "x-vercel-ip-country",
  "cf-ipcountry",
  "x-country-code",
  "x-geo-country",
  "fastly-geo-country",
  "x-appengine-country",
];

type CacheEntry = { country: string | null; expiresAt: number };
const cache = new Map<string, CacheEntry>();
const HIT_TTL = 24 * 60 * 60 * 1000;
const MISS_TTL = 5 * 60 * 1000;
const MAX_CACHE = 500;

function cacheGet(key: string): string | null | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt < Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return entry.country;
}

function cacheSet(key: string, country: string | null) {
  if (cache.size >= MAX_CACHE) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { country, expiresAt: Date.now() + (country ? HIT_TTL : MISS_TTL) });
}

function normalizeIp(raw: string | null): string | null {
  if (!raw) return null;
  let ip = raw.trim();
  if (!ip) return null;
  // [ipv6]:port
  const bracket = ip.match(/^\[([^\]]+)\](?::\d+)?$/);
  if (bracket) ip = bracket[1];
  // ipv4:port
  const v4Port = ip.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);
  if (v4Port) ip = v4Port[1];
  if (ip.toLowerCase().startsWith("::ffff:")) ip = ip.slice(7);
  return ip || null;
}

function isPrivateIp(ip: string) {
  return (
    ip === "::1" ||
    ip === "localhost" ||
    ip.startsWith("127.") ||
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    ip.startsWith("169.254.") ||
    ip.startsWith("fc") ||
    ip.startsWith("fd") ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip)
  );
}

async function fetchJson(url: string) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(3500), cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function twoLetter(value: unknown): string | null {
  return typeof value === "string" && /^[a-z]{2}$/i.test(value) ? value.toUpperCase() : null;
}

/** Free IP geolocation (no API key). `ip = null` looks up the server's own public IP. */
async function lookupCountry(ip: string | null): Promise<string | null> {
  const key = ip ?? "__self__";
  const cached = cacheGet(key);
  if (cached !== undefined) return cached;

  const target = ip ? encodeURIComponent(ip) : "";
  const providers = [
    // ip-api.com first, ipwho.is as a second try when the first one fails or is rate limited.
    async () => {
      const data = await fetchJson(`http://ip-api.com/json/${target}?fields=countryCode,status`);
      if (!data || data.status !== "success") return null;
      return twoLetter(data.countryCode);
    },
    async () => {
      const data = await fetchJson(`https://ipwho.is/${target}?fields=country_code,success`);
      if (!data || data.success === false) return null;
      return twoLetter(data.country_code);
    },
  ];

  for (const provider of providers) {
    const code = await provider();
    if (code) {
      cacheSet(key, code);
      return code;
    }
  }
  cacheSet(key, null);
  return null;
}

/**
 * Detects the visitor's currency from their IP:
 * India -> INR, every other country -> USD.
 * Returns null when the country cannot be detected (the client then falls back to browser locale).
 */
export async function detectCurrencyFromIp(): Promise<DetectedCurrency | null> {
  const h = await headers();

  let country: string | null = null;
  for (const name of COUNTRY_HEADERS) {
    const value = h.get(name)?.trim();
    if (value && /^[a-z]{2}$/i.test(value)) {
      country = value.toUpperCase();
      break;
    }
  }

  if (!country) {
    const rawIp =
      h.get("x-vercel-forwarded-for")?.split(",")[0] ??
      h.get("x-forwarded-for")?.split(",")[0] ??
      h.get("cf-connecting-ip") ??
      h.get("x-real-ip");
    const ip = normalizeIp(rawIp);
    if (ip && !isPrivateIp(ip)) {
      country = await lookupCountry(ip);
    }
    // Localhost / private network (dev): geolocate the server's own public IP.
    if (!country) country = await lookupCountry(null);
  }

  if (!country) return null;
  return country === "IN" ? "INR" : "USD";
}

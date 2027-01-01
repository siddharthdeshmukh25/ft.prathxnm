import "server-only";
import { connectDb, isDbConfigured } from "./db";
import { EmailConfig, GatewayConfig, SiteSettings } from "@/models";
import { decryptSecret } from "./crypto";

export type EmailRuntimeConfig = {
  provider: "gmail" | "smtp";
  gmailUser: string;
  gmailAppPass: string;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPass: string;
  fromName: string;
  fromEmail: string;
} | null;

/** Reads email settings from MongoDB (encrypted secrets decrypted). Falls back to env SMTP. */
export async function getEmailRuntimeConfig(): Promise<EmailRuntimeConfig> {
  if (isDbConfigured()) {
    try {
      await connectDb();
      const doc = await EmailConfig.findOne().sort({ updatedAt: -1 }).lean();
      if (doc) {
        const d = doc as unknown as {
          provider?: "gmail" | "smtp";
          gmailUser?: string;
          gmailAppPassEnc?: string;
          smtpHost?: string;
          smtpPort?: number;
          smtpSecure?: boolean;
          smtpUser?: string;
          smtpPassEnc?: string;
          fromName?: string;
          fromEmail?: string;
        };
        const safeDecrypt = (v?: string) => {
          if (!v) return "";
          try {
            return decryptSecret(v);
          } catch {
            return "";
          }
        };
        return {
          provider: d.provider === "smtp" ? "smtp" : "gmail",
          gmailUser: d.gmailUser || "",
          gmailAppPass: safeDecrypt(d.gmailAppPassEnc),
          smtpHost: d.smtpHost || "",
          smtpPort: d.smtpPort || 587,
          smtpSecure: Boolean(d.smtpSecure),
          smtpUser: d.smtpUser || "",
          smtpPass: safeDecrypt(d.smtpPassEnc),
          fromName: d.fromName || "",
          fromEmail: d.fromEmail || "",
        };
      }
    } catch (err) {
      console.error("[config] getEmailRuntimeConfig failed:", err);
    }
  }

  // Env fallback (useful before admin settings are saved)
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return {
    provider: "smtp",
    gmailUser: "",
    gmailAppPass: "",
    smtpHost: host,
    smtpPort: Number(process.env.SMTP_PORT || 587),
    smtpSecure: process.env.SMTP_SECURE === "true",
    smtpUser: user,
    smtpPass: pass,
    fromName: process.env.SMTP_FROM_NAME || "",
    fromEmail: process.env.SMTP_FROM || user,
  };
}

/** Cloudflare Turnstile keys saved from Admin > Self Info & Branding (env is only a fallback). */
export async function getTurnstileConfig(): Promise<{ siteKey: string; secret: string }> {
  if (isDbConfigured()) {
    try {
      await connectDb();
      const doc = await SiteSettings.findOne().sort({ updatedAt: -1 }).lean();
      const d = doc as unknown as { turnstileSiteKey?: string; turnstileSecretEnc?: string } | null;
      if (d?.turnstileSiteKey) {
        let secret = "";
        if (d.turnstileSecretEnc) {
          try {
            secret = decryptSecret(d.turnstileSecretEnc);
          } catch {
            secret = "";
          }
        }
        return { siteKey: d.turnstileSiteKey, secret };
      }
    } catch (err) {
      console.error("[config] getTurnstileConfig failed:", err);
    }
  }
  return {
    siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "",
    secret: process.env.TURNSTILE_SECRET_KEY || "",
  };
}

export type GatewayRuntime = {
  razorpay: {
    enabled: boolean;
    mode: "test" | "live";
    keyId: string;
    keySecret: string;
    webhookSecret: string;
    allowInternational: boolean;
  };
  paypal: {
    enabled: boolean;
    mode: "sandbox" | "live";
    clientId: string;
    clientSecret: string;
    webhookId: string;
  };
  routingMode: "split" | "razorpay_all" | "dual";
};

/** Reads payment gateway settings from MongoDB with decrypted secrets. */
export async function getGatewayRuntime(): Promise<GatewayRuntime> {
  const empty: GatewayRuntime = {
    razorpay: { enabled: false, mode: "live", keyId: "", keySecret: "", webhookSecret: "", allowInternational: false },
    paypal: { enabled: false, mode: "live", clientId: "", clientSecret: "", webhookId: "" },
    routingMode: "split",
  };
  if (!isDbConfigured()) return empty;
  try {
    await connectDb();
    const doc = await GatewayConfig.findOne().sort({ updatedAt: -1 }).lean();
    if (!doc) return empty;
    const d = doc as unknown as {
      razorpay?: {
        enabled?: boolean;
        mode?: "test" | "live";
        keyId?: string;
        keySecretEnc?: string;
        webhookSecretEnc?: string;
        allowInternational?: boolean;
      };
      paypal?: { enabled?: boolean; mode?: "sandbox" | "live"; clientId?: string; clientSecretEnc?: string; webhookId?: string };
      routingMode?: "split" | "razorpay_all" | "dual";
    };
    const safeDecrypt = (v?: string) => {
      if (!v) return "";
      try {
        return decryptSecret(v);
      } catch {
        return "";
      }
    };
    return {
      razorpay: {
        enabled: Boolean(d.razorpay?.enabled && d.razorpay?.keyId && safeDecrypt(d.razorpay?.keySecretEnc)),
        mode: d.razorpay?.mode === "live" ? "live" : "test",
        keyId: d.razorpay?.keyId || "",
        keySecret: safeDecrypt(d.razorpay?.keySecretEnc),
        webhookSecret: safeDecrypt(d.razorpay?.webhookSecretEnc),
        allowInternational: Boolean(d.razorpay?.allowInternational),
      },
      paypal: {
        enabled: Boolean(d.paypal?.enabled && d.paypal?.clientId && safeDecrypt(d.paypal?.clientSecretEnc)),
        mode: d.paypal?.mode === "live" ? "live" : "sandbox",
        clientId: d.paypal?.clientId || "",
        clientSecret: safeDecrypt(d.paypal?.clientSecretEnc),
        webhookId: d.paypal?.webhookId || "",
      },
      routingMode: d.routingMode || "split",
    };
  } catch (err) {
    console.error("[config] getGatewayRuntime failed:", err);
    return empty;
  }
}

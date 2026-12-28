import "server-only";
import crypto from "crypto";
import { safeEqual } from "./security";
import type { GatewayRuntime } from "./config";

/* ------------------------------- Razorpay ------------------------------- */

export async function createRazorpayOrder(
  cfg: GatewayRuntime["razorpay"],
  input: { amount: number; currency: "INR" | "USD"; receipt: string; notes?: Record<string, string> }
) {
  const auth = Buffer.from(`${cfg.keyId}:${cfg.keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Basic ${auth}` },
    body: JSON.stringify({
      amount: Math.round(input.amount * 100),
      currency: input.currency,
      receipt: input.receipt,
      notes: input.notes || {},
    }),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    error?: { description?: string };
  };
  if (!res.ok || !data.id) throw new Error(data.error?.description || "Could not create Razorpay order");
  return data as { id: string; amount: number; currency: string };
}

export function verifyRazorpayPaymentSignature(
  input: { razorpayOrderId: string; razorpayPaymentId: string; signature: string },
  keySecret: string
) {
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest("hex");
  return safeEqual(expected, input.signature);
}

export function verifyRazorpayWebhookSignature(rawBody: string, signature: string, webhookSecret: string) {
  if (!signature || !webhookSecret) return false;
  const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}

/* -------------------------------- PayPal -------------------------------- */

function paypalBase(mode: "sandbox" | "live") {
  return mode === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
}

async function paypalAccessToken(cfg: GatewayRuntime["paypal"]) {
  const auth = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString("base64");
  const res = await fetch(`${paypalBase(cfg.mode)}/v1/oauth2/token`, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as { access_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) throw new Error(data.error_description || "PayPal authentication failed");
  return data.access_token;
}

export async function createPayPalOrder(
  cfg: GatewayRuntime["paypal"],
  input: { orderId: string; amount: number; currency: "USD" | "INR"; returnUrl: string; cancelUrl: string; brandName: string }
) {
  const token = await paypalAccessToken(cfg);
  const res = await fetch(`${paypalBase(cfg.mode)}/v2/checkout/orders`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: input.orderId,
          description: input.brandName.slice(0, 120),
          amount: { currency_code: input.currency, value: input.amount.toFixed(2) },
        },
      ],
      application_context: {
        brand_name: input.brandName.slice(0, 120),
        user_action: "PAY_NOW",
        shipping_preference: "NO_SHIPPING",
        return_url: input.returnUrl,
        cancel_url: input.cancelUrl,
      },
    }),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    links?: { rel?: string; href?: string }[];
    details?: { description?: string }[];
    message?: string;
  };
  if (!res.ok || !data.id) {
    throw new Error(data.details?.[0]?.description || data.message || "Could not create PayPal order");
  }
  const approveUrl = data.links?.find((l) => l.rel === "approve")?.href;
  if (!approveUrl) throw new Error("PayPal approval link missing");
  return { id: data.id, approveUrl };
}

export async function capturePayPalOrder(cfg: GatewayRuntime["paypal"], paypalOrderId: string) {
  const token = await paypalAccessToken(cfg);
  const res = await fetch(`${paypalBase(cfg.mode)}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as {
    id?: string;
    status?: string;
    purchase_units?: {
      payments?: { captures?: { id?: string; status?: string; amount?: { value?: string; currency_code?: string } }[] };
      reference_id?: string;
    }[];
    details?: { description?: string }[];
    message?: string;
  };
  if (!res.ok || data.status !== "COMPLETED") {
    throw new Error(data.details?.[0]?.description || data.message || "PayPal capture failed");
  }
  const capture = data.purchase_units?.[0]?.payments?.captures?.[0];
  return {
    paypalOrderId: data.id || paypalOrderId,
    captureId: capture?.id || data.id || paypalOrderId,
    referenceId: data.purchase_units?.[0]?.reference_id || "",
  };
}

export async function verifyPayPalWebhook(cfg: GatewayRuntime["paypal"], headers: Headers, rawBody: string) {
  if (!cfg.clientId || !cfg.clientSecret || !cfg.webhookId) return false;
  const token = await paypalAccessToken(cfg);
  let event: unknown;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return false;
  }
  const res = await fetch(`${paypalBase(cfg.mode)}/v1/notifications/verify-webhook-signature`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      auth_algo: headers.get("paypal-auth-algo") || "",
      cert_url: headers.get("paypal-cert-url") || "",
      transmission_id: headers.get("paypal-transmission-id") || "",
      transmission_sig: headers.get("paypal-transmission-sig") || "",
      transmission_time: headers.get("paypal-transmission-time") || "",
      webhook_id: cfg.webhookId,
      webhook_event: event,
    }),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as { verification_status?: string };
  return res.ok && data.verification_status === "SUCCESS";
}

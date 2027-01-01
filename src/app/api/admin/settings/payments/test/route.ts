import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { sanitize } from "@/lib/security";
import { decryptSecret } from "@/lib/crypto";
import { GatewayConfig } from "@/models";

export async function POST(req: Request) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const raw = await req.json().catch(() => null);
  const body = raw ? sanitize(raw) as { provider?: string; credentials?: Record<string, unknown> } : {};
  const credentials = body.credentials || {};
  try {
    const saved = await GatewayConfig.findOne().sort({ updatedAt: -1 }).lean() as unknown as {
      razorpay?: { keySecretEnc?: string };
      paypal?: { clientSecretEnc?: string };
    } | null;
    let response: Response;
    if (body.provider === "razorpay") {
      const mode = credentials.mode;
      const keyId = credentials.keyId;
      const keySecret = typeof credentials.keySecret === "string" && credentials.keySecret ? credentials.keySecret : saved?.razorpay?.keySecretEnc ? decryptSecret(saved.razorpay.keySecretEnc) : "";
      if ((mode !== "test" && mode !== "live") || typeof keyId !== "string" || !keyId || typeof keySecret !== "string" || !keySecret) {
        return NextResponse.json({ error: "Enter the Razorpay Key ID and Key Secret to test." }, { status: 400 });
      }
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      response = await fetch("https://api.razorpay.com/v1/payments?count=1", { headers: { Authorization: `Basic ${auth}` }, cache: "no-store", signal: AbortSignal.timeout(10000) });
    } else if (body.provider === "paypal") {
      const mode = credentials.mode;
      const clientId = credentials.clientId;
      const clientSecret = typeof credentials.clientSecret === "string" && credentials.clientSecret ? credentials.clientSecret : saved?.paypal?.clientSecretEnc ? decryptSecret(saved.paypal.clientSecretEnc) : "";
      if ((mode !== "sandbox" && mode !== "live") || typeof clientId !== "string" || !clientId || typeof clientSecret !== "string" || !clientSecret) {
        return NextResponse.json({ error: "Enter the PayPal Client ID and Client Secret to test." }, { status: 400 });
      }
      const host = mode === "live" ? "api-m.paypal.com" : "api-m.sandbox.paypal.com";
      const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
      response = await fetch(`https://${host}/v1/oauth2/token`, { method: "POST", headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=client_credentials", cache: "no-store", signal: AbortSignal.timeout(10000) });
    } else {
      return NextResponse.json({ error: "Choose a supported payment gateway." }, { status: 400 });
    }
    if (!response.ok) return NextResponse.json({ error: "Connection failed. Check the credentials and selected mode." }, { status: 400 });
    return NextResponse.json({ ok: true, message: "Credentials verified successfully." });
  } catch {
    return NextResponse.json({ error: "Could not reach the payment provider. Try again." }, { status: 502 });
  }
}

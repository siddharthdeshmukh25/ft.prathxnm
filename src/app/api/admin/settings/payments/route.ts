import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { paymentSettingsSchema } from "@/lib/validators";
import { GatewayConfig } from "@/models";
import { sanitize } from "@/lib/security";
import { encryptSecret } from "@/lib/crypto";
import { revalidateTag } from "next/cache";

export async function PUT(req: Request) {
  const deny = await requireAdmin(req, { mutating: true });
  if (deny) return deny;

  const raw = await req.json().catch(() => null);
  const parsed = paymentSettingsSchema.safeParse(raw ? sanitize(raw) : null);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Please check payment settings." }, { status: 400 });
  }

  const existing = (await GatewayConfig.findOne().sort({ updatedAt: -1 }).lean()) as unknown as {
    razorpay?: { keySecretEnc?: string; webhookSecretEnc?: string };
    paypal?: { clientSecretEnc?: string };
  } | null;

  try {
    const d = parsed.data;
    const keySecretEnc = d.razorpay.keySecret
      ? encryptSecret(d.razorpay.keySecret)
      : existing?.razorpay?.keySecretEnc || "";
    const webhookSecretEnc = d.razorpay.webhookSecret
      ? encryptSecret(d.razorpay.webhookSecret)
      : existing?.razorpay?.webhookSecretEnc || "";
    const clientSecretEnc = d.paypal.clientSecret
      ? encryptSecret(d.paypal.clientSecret)
      : existing?.paypal?.clientSecretEnc || "";

    await GatewayConfig.findOneAndUpdate(
      {},
      {
        $set: {
          "razorpay.enabled": d.razorpay.enabled,
          "razorpay.mode": d.razorpay.mode,
          "razorpay.keyId": d.razorpay.keyId,
          "razorpay.keySecretEnc": keySecretEnc,
          "razorpay.webhookSecretEnc": webhookSecretEnc,
          "razorpay.allowInternational": d.razorpay.allowInternational,
          "paypal.enabled": d.paypal.enabled,
          "paypal.mode": d.paypal.mode,
          "paypal.clientId": d.paypal.clientId,
          "paypal.clientSecretEnc": clientSecretEnc,
          "paypal.webhookId": d.paypal.webhookId,
          routingMode: d.routingMode,
        },
      },
      { upsert: true, new: true, sort: { updatedAt: -1 } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not encrypt and save secrets. Check ENCRYPTION_KEY in .env." },
      { status: 500 }
    );
  }

  revalidateTag("gateway-settings");
  return NextResponse.json({ ok: true });
}

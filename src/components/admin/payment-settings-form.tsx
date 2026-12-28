"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

type Initial = {
  razorpay: {
    enabled: boolean;
    mode: "test" | "live";
    keyId: string;
    keySecretMasked: boolean;
    webhookSecretMasked: boolean;
    allowInternational: boolean;
  };
  paypal: {
    enabled: boolean;
    mode: "sandbox" | "live";
    clientId: string;
    clientSecretMasked: boolean;
    webhookId: string;
  };
  routingMode: "split" | "razorpay_all" | "dual";
};

const routingOptions: { value: Initial["routingMode"]; title: string; desc: string }[] = [
  { value: "split", title: "Region-Split (Recommended)", desc: "India → Razorpay (INR). International → PayPal (USD)." },
  { value: "razorpay_all", title: "Razorpay Unified International", desc: "All payments flow through Razorpay." },
  { value: "dual", title: "Dual Choice for Global Buyers", desc: "International buyers pick PayPal or card." },
];

export function PaymentSettingsForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [rpSecret, setRpSecret] = useState("");
  const [rpWebhook, setRpWebhook] = useState("");
  const [ppSecret, setPpSecret] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = {
      razorpay: {
        ...form.razorpay,
        keySecret: rpSecret || undefined,
        webhookSecret: rpWebhook || undefined,
      },
      paypal: {
        ...form.paypal,
        clientSecret: ppSecret || undefined,
      },
      routingMode: form.routingMode,
    };
    const res = await fetch("/api/admin/settings/payments", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Could not save payment settings.");
      return;
    }
    setRpSecret("");
    setRpWebhook("");
    setPpSecret("");
    setNotice("Payment settings saved. Secrets are stored encrypted.");
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Payment Settings</h1>
      <p className="mt-1 text-sm text-ink/55">Secrets are encrypted with AES-256-GCM before saving.</p>

      <form onSubmit={save}>
        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Razorpay (INR)</CardTitle>
              <label className="flex items-center gap-2 text-xs font-medium text-ink/65">
                <input
                  type="checkbox"
                  checked={form.razorpay.enabled}
                  onChange={(e) => setForm((f) => ({ ...f, razorpay: { ...f.razorpay, enabled: e.target.checked } }))}
                />
                Enabled
              </label>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Mode</Label>
                <select
                  value={form.razorpay.mode}
                  onChange={(e) => setForm((f) => ({ ...f, razorpay: { ...f.razorpay, mode: e.target.value as "test" | "live" } }))}
                  className="h-11 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand"
                >
                  <option value="test">Test</option>
                  <option value="live">Live</option>
                </select>
              </div>
              <div>
                <Label>Key ID</Label>
                <Input
                  value={form.razorpay.keyId}
                  onChange={(e) => setForm((f) => ({ ...f, razorpay: { ...f.razorpay, keyId: e.target.value } }))}
                  placeholder="rzp_test_xxxxx"
                />
              </div>
              <div>
                <Label>Key Secret {form.razorpay.keySecretMasked && <span className="font-normal text-brand">(saved — leave blank to keep)</span>}</Label>
                <Input type="password" value={rpSecret} onChange={(e) => setRpSecret(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
              </div>
              <div>
                <Label>Webhook Secret {form.razorpay.webhookSecretMasked && <span className="font-normal text-brand">(saved — leave blank to keep)</span>}</Label>
                <Input type="password" value={rpWebhook} onChange={(e) => setRpWebhook(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
              </div>
              <label className="flex items-center gap-2 text-sm text-ink/65">
                <input
                  type="checkbox"
                  checked={form.razorpay.allowInternational}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, razorpay: { ...f.razorpay, allowInternational: e.target.checked } }))
                  }
                />
                Allow international card payments via Razorpay
              </label>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">PayPal (USD)</CardTitle>
              <label className="flex items-center gap-2 text-xs font-medium text-ink/65">
                <input
                  type="checkbox"
                  checked={form.paypal.enabled}
                  onChange={(e) => setForm((f) => ({ ...f, paypal: { ...f.paypal, enabled: e.target.checked } }))}
                />
                Enabled
              </label>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Mode</Label>
                <select
                  value={form.paypal.mode}
                  onChange={(e) => setForm((f) => ({ ...f, paypal: { ...f.paypal, mode: e.target.value as "sandbox" | "live" } }))}
                  className="h-11 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand"
                >
                  <option value="sandbox">Sandbox</option>
                  <option value="live">Live</option>
                </select>
              </div>
              <div>
                <Label>Client ID</Label>
                <Input
                  value={form.paypal.clientId}
                  onChange={(e) => setForm((f) => ({ ...f, paypal: { ...f.paypal, clientId: e.target.value } }))}
                  placeholder="AeA1..."
                />
              </div>
              <div>
                <Label>Client Secret {form.paypal.clientSecretMasked && <span className="font-normal text-brand">(saved — leave blank to keep)</span>}</Label>
                <Input type="password" value={ppSecret} onChange={(e) => setPpSecret(e.target.value)} placeholder="••••••••" autoComplete="new-password" />
              </div>
              <div>
                <Label>Webhook ID</Label>
                <Input
                  value={form.paypal.webhookId}
                  onChange={(e) => setForm((f) => ({ ...f, paypal: { ...f.paypal, webhookId: e.target.value } }))}
                  placeholder="WH-..."
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6 max-w-2xl">
          <CardHeader><CardTitle className="text-base">Routing Mode</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-ink/70">
            {routingOptions.map((opt) => (
              <label key={opt.value} className="flex cursor-pointer gap-3 rounded-xl border border-line p-3 has-[:checked]:border-brand">
                <input
                  type="radio"
                  name="routing"
                  checked={form.routingMode === opt.value}
                  onChange={() => setForm((f) => ({ ...f, routingMode: opt.value }))}
                />
                <span>
                  <strong className="block text-ink">{opt.title}</strong>
                  {opt.desc}
                </span>
              </label>
            ))}
          </CardContent>
        </Card>

        {notice && <p className="mt-4 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3 text-xs text-brand-dark">{notice}</p>}
        {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}

        <Button type="submit" variant="brand" className="mt-6" disabled={saving}>
          {saving ? "Saving..." : "Save Payment Settings"}
        </Button>
      </form>
    </div>
  );
}

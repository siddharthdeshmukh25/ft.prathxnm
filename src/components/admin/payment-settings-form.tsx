"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Eye, EyeOff, LockKeyhole, LoaderCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

type Initial = {
  razorpay: { enabled: boolean; mode: "test" | "live"; keyId: string; keySecretMasked: boolean; webhookSecretMasked: boolean; allowInternational: boolean };
  paypal: { enabled: boolean; mode: "sandbox" | "live"; clientId: string; clientSecretMasked: boolean; webhookId: string };
  routingMode: "split" | "razorpay_all" | "dual";
};

const routingOptions: { value: Initial["routingMode"]; title: string; desc: string; recommended?: boolean }[] = [
  { value: "split", title: "Region split", desc: "India uses Razorpay (INR). International buyers use PayPal (USD).", recommended: true },
  { value: "razorpay_all", title: "Razorpay unified", desc: "Route all eligible payments through Razorpay." },
  { value: "dual", title: "Buyer chooses", desc: "International buyers can choose PayPal or card." },
];

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${checked ? "bg-slate-950" : "bg-slate-300"}`}><span className={`my-auto h-[18px] w-[18px] rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[22px]" : "translate-x-[3px]"}`} /></button>;
}

function SecretInput({ value, onChange, placeholder, saved, id }: { value: string; onChange: (v: string) => void; placeholder: string; saved: boolean; id: string }) {
  const [shown, setShown] = useState(false);
  return <div className="relative"><Input id={id} type={shown ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} placeholder={saved && !value ? "Saved — leave blank to keep" : placeholder} autoComplete="new-password" className="border-zinc-300 pr-11 focus:border-zinc-900 focus:ring-zinc-900/15" /><button type="button" onClick={() => setShown((v) => !v)} aria-label={shown ? "Hide secret" : "Show secret"} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-zinc-600 hover:text-zinc-950">{shown ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>;
}

function ModeSwitch<T extends string>({ value, choices, onChange, label }: { value: T; choices: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return <div role="group" aria-label={label} className="inline-flex rounded-lg border border-zinc-300 bg-zinc-100 p-1">{choices.map((choice) => <button key={choice.value} type="button" aria-pressed={value === choice.value} onClick={() => onChange(choice.value)} className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${value === choice.value ? "bg-zinc-950 text-white shadow-sm" : "text-zinc-700 hover:bg-white"}`}>{choice.label}</button>)}</div>;
}

export function PaymentSettingsForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [rpSecret, setRpSecret] = useState("");
  const [rpWebhook, setRpWebhook] = useState("");
  const [ppSecret, setPpSecret] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [testing, setTesting] = useState<"razorpay" | "paypal" | null>(null);
  const [testResults, setTestResults] = useState<Record<string, string>>({});

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setSaving(true); setError(""); setNotice("");
    const res = await fetch("/api/admin/settings/payments", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ razorpay: { ...form.razorpay, keySecret: rpSecret || undefined, webhookSecret: rpWebhook || undefined }, paypal: { ...form.paypal, clientSecret: ppSecret || undefined }, routingMode: form.routingMode }) });
    const data = await res.json().catch(() => ({})); setSaving(false);
    if (!res.ok) { setError(data.error || "Could not save payment settings."); return; }
    setRpSecret(""); setRpWebhook(""); setPpSecret(""); setNotice("Payment settings saved. Secrets are stored encrypted."); router.refresh();
  }

  async function testConnection(provider: "razorpay" | "paypal") {
    setTesting(provider); setTestResults((r) => ({ ...r, [provider]: "" }));
    const credentials = provider === "razorpay" ? { mode: form.razorpay.mode, keyId: form.razorpay.keyId, keySecret: rpSecret } : { mode: form.paypal.mode, clientId: form.paypal.clientId, clientSecret: ppSecret };
    const res = await fetch("/api/admin/settings/payments/test", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ provider, credentials }) });
    const data = await res.json().catch(() => ({})); setTesting(null); setTestResults((r) => ({ ...r, [provider]: data.message || data.error || (res.ok ? "Connection successful." : "Connection failed.") }));
  }

  const fieldClass = "border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900/15";
  const status = (active: boolean) => <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${active ? "bg-zinc-950 text-white" : "bg-zinc-100 text-zinc-600"}`}>{active ? "Active" : "Inactive"}</span>;

  return <div className="w-full max-w-6xl">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="text-2xl font-extrabold tracking-tight text-zinc-950">Payment Settings</h1><p className="mt-1 inline-flex items-center gap-1.5 text-sm text-zinc-600"><LockKeyhole className="h-3.5 w-3.5" />Secrets are encrypted with AES-256-GCM before saving.</p></div>
      <Button type="submit" form="payment-settings-form" variant="brand" disabled={saving}>{saving ? "Saving..." : "Save Payment Settings"}</Button>
    </header>

    <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" /><p><strong>Live mode charges real customers.</strong> Verify your live credentials and gateway configuration before enabling payments.</p></div>

    <form id="payment-settings-form" onSubmit={save}>
      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <Card className="border-zinc-200 shadow-sm"><CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4"><div className="flex items-center gap-3"><CardTitle className="text-base">Razorpay <span className="text-zinc-500">· INR</span></CardTitle>{status(form.razorpay.enabled)}</div><ModeSwitch label="Razorpay mode" value={form.razorpay.mode} choices={[{ value: "test", label: "Test" }, { value: "live", label: "Live" }]} onChange={(mode) => setForm((f) => ({ ...f, razorpay: { ...f.razorpay, mode } }))} /></CardHeader>
          <CardContent className="pt-4"><div className="mb-4 flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5"><span className="text-sm font-medium text-zinc-800">Razorpay gateway</span><Toggle label="Enable Razorpay" checked={form.razorpay.enabled} onChange={(enabled) => setForm((f) => ({ ...f, razorpay: { ...f.razorpay, enabled } }))} /></div>
            <div className={`grid gap-x-4 gap-y-3 sm:grid-cols-2 ${form.razorpay.enabled ? "" : "opacity-55"}`}><div><Label htmlFor="rp-key-id">Key ID</Label><Input id="rp-key-id" disabled={!form.razorpay.enabled} className={fieldClass} value={form.razorpay.keyId} onChange={(e) => setForm((f) => ({ ...f, razorpay: { ...f.razorpay, keyId: e.target.value } }))} placeholder={form.razorpay.mode === "live" ? "rzp_live_..." : "rzp_test_..."} /></div>
              <div><Label htmlFor="rp-secret">Key Secret</Label><SecretInput id="rp-secret" value={rpSecret} onChange={setRpSecret} saved={form.razorpay.keySecretMasked} placeholder="Enter key secret" /></div>
              <div className="sm:col-span-2"><Label htmlFor="rp-webhook">Webhook Secret</Label><SecretInput id="rp-webhook" value={rpWebhook} onChange={setRpWebhook} saved={form.razorpay.webhookSecretMasked} placeholder="Enter webhook secret" /></div></div>
            <div className="mt-4 flex items-center justify-between gap-4 border-t border-zinc-200 pt-3"><div><p className="text-sm font-medium text-zinc-900">International card payments</p><p className="text-xs text-zinc-600">Allow eligible cards through Razorpay.</p></div><Toggle label="Allow international card payments via Razorpay" checked={form.razorpay.allowInternational} onChange={(allowInternational) => setForm((f) => ({ ...f, razorpay: { ...f.razorpay, allowInternational } }))} /></div>
            <div className="mt-4 flex flex-wrap items-center gap-3"><Button type="button" variant="outline" size="sm" disabled={testing === "razorpay" || !form.razorpay.keyId || (!rpSecret && !form.razorpay.keySecretMasked)} onClick={() => void testConnection("razorpay")}>{testing === "razorpay" ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Testing...</> : "Test Connection"}</Button>{testResults.razorpay && <span className="text-xs text-zinc-700">{testResults.razorpay}</span>}</div>
          </CardContent></Card>

        <Card className="border-zinc-200 shadow-sm"><CardHeader className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4"><div className="flex items-center gap-3"><CardTitle className="text-base">PayPal <span className="text-zinc-500">· USD</span></CardTitle>{status(form.paypal.enabled)}</div><ModeSwitch label="PayPal mode" value={form.paypal.mode} choices={[{ value: "sandbox", label: "Sandbox" }, { value: "live", label: "Live" }]} onChange={(mode) => setForm((f) => ({ ...f, paypal: { ...f.paypal, mode } }))} /></CardHeader>
          <CardContent className="pt-4"><div className="mb-4 flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5"><span className="text-sm font-medium text-zinc-800">PayPal gateway</span><Toggle label="Enable PayPal" checked={form.paypal.enabled} onChange={(enabled) => setForm((f) => ({ ...f, paypal: { ...f.paypal, enabled } }))} /></div>
            <div className={`grid gap-x-4 gap-y-3 sm:grid-cols-2 ${form.paypal.enabled ? "" : "opacity-55"}`}><div><Label htmlFor="pp-client-id">Client ID</Label><Input id="pp-client-id" disabled={!form.paypal.enabled} className={fieldClass} value={form.paypal.clientId} onChange={(e) => setForm((f) => ({ ...f, paypal: { ...f.paypal, clientId: e.target.value } }))} placeholder="PayPal client ID" /></div>
              <div><Label htmlFor="pp-secret">Client Secret</Label><SecretInput id="pp-secret" value={ppSecret} onChange={setPpSecret} saved={form.paypal.clientSecretMasked} placeholder="Enter client secret" /></div>
              <div className="sm:col-span-2"><Label htmlFor="pp-webhook">Webhook ID</Label><Input id="pp-webhook" disabled={!form.paypal.enabled} className={fieldClass} value={form.paypal.webhookId} onChange={(e) => setForm((f) => ({ ...f, paypal: { ...f.paypal, webhookId: e.target.value } }))} placeholder="WH-..." /></div></div>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-zinc-200 pt-3"><Button type="button" variant="outline" size="sm" disabled={testing === "paypal" || !form.paypal.clientId || (!ppSecret && !form.paypal.clientSecretMasked)} onClick={() => void testConnection("paypal")}>{testing === "paypal" ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Testing...</> : "Test Connection"}</Button>{testResults.paypal && <span className="text-xs text-zinc-700">{testResults.paypal}</span>}</div>
          </CardContent></Card>
      </div>

      <Card className="mt-5 border-zinc-200 shadow-sm"><CardHeader><CardTitle className="text-base">Routing mode</CardTitle><p className="mt-1 text-sm text-zinc-600">Choose how buyers are directed to a payment gateway.</p></CardHeader><CardContent className="grid gap-3 pt-1 lg:grid-cols-3">{routingOptions.map((opt) => { const selected = form.routingMode === opt.value; return <label key={opt.value} className={`relative flex min-h-32 cursor-pointer flex-col rounded-xl border p-4 transition ${selected ? "border-zinc-950 ring-1 ring-zinc-950" : "border-zinc-300 hover:border-zinc-500"}`}><input className="sr-only" type="radio" name="routing" checked={selected} onChange={() => setForm((f) => ({ ...f, routingMode: opt.value }))} /><span className="flex items-start justify-between gap-2"><strong className="text-sm text-zinc-950">{opt.title}</strong>{opt.recommended && <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-700">Recommended</span>}</span><span className="mt-2 text-xs leading-relaxed text-zinc-600">{opt.desc}</span></label>; })}</CardContent></Card>
      {notice && <p className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{notice}</p>}{error && <p className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
    </form>
  </div>;
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

type Initial = {
  provider: "gmail" | "smtp";
  gmailUser: string;
  gmailAppPassMasked: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpSecure: boolean;
  smtpUser: string;
  smtpPassMasked: boolean;
  fromName: string;
  fromEmail: string;
};

export function EmailSettingsForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [gmailPass, setGmailPass] = useState("");
  const [smtpPass, setSmtpPass] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [testTo, setTestTo] = useState("");
  const [testing, setTesting] = useState(false);
  const [testMsg, setTestMsg] = useState("");

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const res = await fetch("/api/admin/settings/email", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        gmailAppPass: gmailPass || undefined,
        smtpPass: smtpPass || undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Could not save email settings.");
      return;
    }
    setGmailPass("");
    setSmtpPass("");
    setNotice("Email settings saved.");
    router.refresh();
  }

  async function sendTest() {
    setTestMsg("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testTo.trim())) {
      setTestMsg("Enter a valid recipient email first.");
      return;
    }
    setTesting(true);
    const res = await fetch("/api/admin/email/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: testTo.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    setTesting(false);
    setTestMsg(res.ok ? "Test email sent. Check the inbox." : data.error || "Test email failed.");
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Email / SMTP Settings</h1>
      <p className="mt-1 text-sm text-ink/55">Choose Gmail App Password mode or Custom SMTP mode.</p>

      <form onSubmit={save}>
        <Card className="mt-6 max-w-xl">
          <CardHeader><CardTitle className="text-base">Active Provider</CardTitle></CardHeader>
          <CardContent>
            <select
              value={form.provider}
              onChange={(e) => setForm((f) => ({ ...f, provider: e.target.value as "gmail" | "smtp" }))}
              className="h-11 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand"
            >
              <option value="gmail">Gmail App Password</option>
              <option value="smtp">Custom SMTP</option>
            </select>
          </CardContent>
        </Card>

        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <Card className={form.provider === "gmail" ? "ring-1 ring-brand/30" : ""}>
            <CardHeader><CardTitle className="text-base">Gmail App Password Mode</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Gmail Address</Label>
                <Input
                  type="email"
                  value={form.gmailUser}
                  onChange={(e) => setForm((f) => ({ ...f, gmailUser: e.target.value }))}
                  placeholder="you@gmail.com"
                />
              </div>
              <div>
                <Label>
                  16-character App Password{" "}
                  {form.gmailAppPassMasked && <span className="font-normal text-brand">(saved — leave blank to keep)</span>}
                </Label>
                <Input
                  type="password"
                  value={gmailPass}
                  onChange={(e) => setGmailPass(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </div>
            </CardContent>
          </Card>

          <Card className={form.provider === "smtp" ? "ring-1 ring-brand/30" : ""}>
            <CardHeader><CardTitle className="text-base">Custom SMTP Mode</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>SMTP Host</Label>
                <Input
                  value={form.smtpHost}
                  onChange={(e) => setForm((f) => ({ ...f, smtpHost: e.target.value }))}
                  placeholder="smtp.brevo.com"
                />
              </div>
              <div>
                <Label>Port</Label>
                <Input
                  type="number"
                  value={form.smtpPort}
                  onChange={(e) => setForm((f) => ({ ...f, smtpPort: Number(e.target.value) || 587 }))}
                  placeholder="587 or 465"
                />
              </div>
              <div>
                <Label>SSL / TLS</Label>
                <select
                  value={form.smtpSecure ? "ssl" : "tls"}
                  onChange={(e) => setForm((f) => ({ ...f, smtpSecure: e.target.value === "ssl" }))}
                  className="h-11 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand"
                >
                  <option value="tls">TLS (587)</option>
                  <option value="ssl">SSL (465)</option>
                </select>
              </div>
              <div>
                <Label>Username</Label>
                <Input value={form.smtpUser} onChange={(e) => setForm((f) => ({ ...f, smtpUser: e.target.value }))} />
              </div>
              <div>
                <Label>
                  Password {form.smtpPassMasked && <span className="font-normal text-brand">(saved)</span>}
                </Label>
                <Input type="password" value={smtpPass} onChange={(e) => setSmtpPass(e.target.value)} autoComplete="new-password" />
              </div>
              <div>
                <Label>From Name</Label>
                <Input value={form.fromName} onChange={(e) => setForm((f) => ({ ...f, fromName: e.target.value }))} placeholder="Prathxnm Studio" />
              </div>
              <div>
                <Label>From Email</Label>
                <Input type="email" value={form.fromEmail} onChange={(e) => setForm((f) => ({ ...f, fromEmail: e.target.value }))} />
              </div>
            </CardContent>
          </Card>
        </div>

        {notice && <p className="mt-4 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3 text-xs text-brand-dark">{notice}</p>}
        {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}

        <Button type="submit" variant="brand" className="mt-6" disabled={saving}>
          {saving ? "Saving..." : "Save Email Settings"}
        </Button>
      </form>

      <Card className="mt-6 max-w-xl">
        <CardHeader><CardTitle className="text-base">Send Test Email</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Input
              type="email"
              value={testTo}
              onChange={(e) => setTestTo(e.target.value)}
              placeholder="you@example.com"
              className="flex-1"
            />
            <Button type="button" variant="outline" onClick={() => void sendTest()} disabled={testing}>
              {testing ? "Sending..." : "Send Test Email"}
            </Button>
          </div>
          {testMsg && <p className="mt-2 text-xs text-ink/65">{testMsg}</p>}
        </CardContent>
      </Card>
    </div>
  );
}

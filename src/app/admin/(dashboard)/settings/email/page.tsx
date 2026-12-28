import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function AdminEmailSettingsPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Email / SMTP Settings</h1>
      <p className="mt-1 text-sm text-ink/55">Choose Gmail App Password mode or Custom SMTP mode.</p>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Gmail App Password Mode</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Gmail Address</Label><Input type="email" placeholder="you@gmail.com" /></div>
            <div><Label>16-character App Password</Label><Input type="password" placeholder="••••••••" /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Custom SMTP Mode</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Label>SMTP Host</Label><Input placeholder="smtp.brevo.com" /></div>
            <div><Label>Port</Label><Input placeholder="587 or 465" /></div>
            <div><Label>SSL / TLS</Label>
              <select className="h-11 w-full rounded-xl border border-line bg-white px-4 text-sm">
                <option>TLS (587)</option>
                <option>SSL (465)</option>
              </select>
            </div>
            <div><Label>Username</Label><Input /></div>
            <div><Label>Password</Label><Input type="password" /></div>
            <div><Label>From Name</Label><Input placeholder="Prathxnm Studio" /></div>
            <div><Label>From Email</Label><Input type="email" /></div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex gap-3">
        <Button variant="brand">Save Email Settings</Button>
        <Button variant="outline">Send Test Email</Button>
      </div>
      <p className="mt-4 text-xs text-ink/45">Dynamic Nodemailer builder and test email are completed in Phase 4.</p>
    </div>
  );
}

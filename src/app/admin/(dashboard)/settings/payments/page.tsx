import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default function AdminPaymentSettingsPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Payment Settings</h1>
      <p className="mt-1 text-sm text-ink/55">Secrets are encrypted with AES-256-GCM before saving.</p>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Razorpay (INR)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Key ID</Label><Input placeholder="rzp_test_xxxxx" /></div>
            <div><Label>Key Secret</Label><Input type="password" placeholder="••••••••" /></div>
            <div><Label>Webhook Secret</Label><Input type="password" placeholder="••••••••" /></div>
            <label className="flex items-center gap-2 text-sm text-ink/65">
              <input type="checkbox" /> Allow international card payments via Razorpay
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">PayPal (USD)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Client ID</Label><Input placeholder="AeA1..." /></div>
            <div><Label>Client Secret</Label><Input type="password" placeholder="••••••••" /></div>
            <div><Label>Webhook ID</Label><Input placeholder="WH-..." /></div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6 max-w-xl">
        <CardHeader><CardTitle className="text-base">Routing Mode</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm text-ink/70">
          {[
            ["Region-Split (Recommended)", "India → Razorpay (INR). International → PayPal (USD)."],
            ["Razorpay Unified International", "All payments flow through Razorpay."],
            ["Dual Choice for Global Buyers", "International buyers pick PayPal or card."],
          ].map(([title, desc], i) => (
            <label key={title} className="flex gap-3 rounded-xl border border-line p-3">
              <input type="radio" name="routing" defaultChecked={i === 0} />
              <span><strong className="block text-ink">{title}</strong>{desc}</span>
            </label>
          ))}
        </CardContent>
      </Card>

      <Button variant="brand" className="mt-6">Save Payment Settings</Button>
      <p className="mt-4 text-xs text-ink/45">Saving to the encrypted gateway_configs collection is wired in Phase 4.</p>
    </div>
  );
}

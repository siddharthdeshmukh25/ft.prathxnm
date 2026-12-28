import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export default function ManualSendPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Manual Send</h1>
      <p className="mt-1 text-sm text-ink/55">Send any resource directly to a buyer email. Every dispatch is logged.</p>

      <Card className="mt-6 max-w-xl">
        <CardHeader><CardTitle className="text-base">Dispatch resource</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Resource</Label>
            <select className="h-11 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand">
              <option>Creator Launch Playbook</option>
              <option>Notion Content OS Template</option>
              <option>Reels Hook Vault</option>
              <option>Freelance Rate Calculator</option>
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label>Recipient Name</Label>
              <Input placeholder="Buyer name" />
            </div>
            <div>
              <Label>Recipient Email</Label>
              <Input type="email" placeholder="buyer@example.com" />
            </div>
          </div>
          <div>
            <Label>Custom Note (optional)</Label>
            <Textarea rows={3} placeholder="Add a note to the email" />
          </div>
          <label className="flex items-center gap-2 text-sm text-ink/65">
            <input type="checkbox" defaultChecked /> Attach PDF invoice
          </label>
          <Button variant="brand">Send Resource</Button>
        </CardContent>
      </Card>
    </div>
  );
}

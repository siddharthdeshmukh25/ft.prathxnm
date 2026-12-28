"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export function ManualSendForm({ resources }: { resources: { id: string; title: string }[] }) {
  const router = useRouter();
  const [resourceId, setResourceId] = useState(resources[0]?.id || "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [attachInvoice, setAttachInvoice] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");
    setNotice("");
    const res = await fetch("/api/admin/manual-send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resourceId, name, email, note, attachInvoice }),
    });
    const data = await res.json().catch(() => ({}));
    setSending(false);
    if (!res.ok) {
      setError(data.error || "Dispatch failed.");
      return;
    }
    setNotice(`Resource sent to ${email}.`);
    setName("");
    setEmail("");
    setNote("");
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Manual Send</h1>
      <p className="mt-1 text-sm text-ink/55">Send any resource directly to a buyer email. Every dispatch is logged.</p>

      <Card className="mt-6 max-w-xl">
        <CardHeader><CardTitle className="text-base">Dispatch resource</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label>Resource</Label>
              <select
                required
                value={resourceId}
                onChange={(e) => setResourceId(e.target.value)}
                className="h-11 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand"
              >
                {resources.length === 0 && <option value="">No resources found</option>}
                {resources.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Recipient Name</Label>
                <Input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Buyer name" />
              </div>
              <div>
                <Label>Recipient Email</Label>
                <Input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="buyer@example.com" />
              </div>
            </div>
            <div>
              <Label>Custom Note (optional)</Label>
              <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note to the email" />
            </div>
            <label className="flex items-center gap-2 text-sm text-ink/65">
              <input type="checkbox" checked={attachInvoice} onChange={(e) => setAttachInvoice(e.target.checked)} /> Attach PDF invoice
            </label>
            {error && <p className="text-sm text-red-600">{error}</p>}
            {notice && <p className="text-sm text-brand-dark">{notice}</p>}
            <Button type="submit" variant="brand" disabled={sending || !resourceId}>
              {sending ? "Sending..." : "Send Resource"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

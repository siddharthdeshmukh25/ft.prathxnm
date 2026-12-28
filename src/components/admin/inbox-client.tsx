"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

export type InquiryRow = {
  id: string;
  type: "contact" | "support";
  ticketId: string;
  name: string;
  email: string;
  age: number;
  orderId: string;
  issueType: string;
  message: string;
  status: string;
  adminNote: string;
  createdAt: string;
};

const statusOptions = [
  { value: "new", label: "New" },
  { value: "open", label: "Open" },
  { value: "ticket_open", label: "Ticket Open" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
];

function statusClass(status: string) {
  if (status === "resolved") return "border-brand/20 bg-brand/10 text-brand-dark";
  if (status === "new") return "border-amber-200 bg-amber-50 text-amber-800";
  return "";
}

export function InboxClient({ inquiries, demo }: { inquiries: InquiryRow[]; demo: boolean }) {
  const router = useRouter();
  const [tab, setTab] = useState<"contact" | "support">("support");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const list = inquiries.filter((i) => i.type === tab);

  async function save(item: InquiryRow) {
    setBusyId(item.id);
    setMsg(null);
    const res = await fetch(`/api/admin/inquiries/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: statuses[item.id] ?? item.status,
        adminNote: notes[item.id] ?? item.adminNote,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId("");
    if (!res.ok) {
      setMsg({ type: "err", text: data.error || "Could not update the inquiry." });
      return;
    }
    setMsg({ type: "ok", text: "Inquiry updated." });
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Contacts &amp; Support</h1>
      <p className="mt-1 text-sm text-ink/55">Two tabs: general contacts and support tickets.</p>

      <div className="mt-5 inline-flex rounded-full border border-line bg-white p-1">
        {(["support", "contact"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === t ? "bg-ink text-white" : "text-ink/60 hover:text-ink"
            }`}
          >
            {t === "support" ? "Support Tickets" : "General Contacts"}
          </button>
        ))}
      </div>

      {demo && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Demo mode: MongoDB is not connected. New contacts and tickets will appear here after the database is connected.
        </p>
      )}
      {msg && (
        <p
          className={`mt-4 rounded-xl border px-4 py-3 text-xs ${
            msg.type === "ok" ? "border-brand/20 bg-brand/5 text-brand-dark" : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {msg.text}
        </p>
      )}

      <Card className="mt-5">
        <CardHeader>
          <CardTitle className="text-base">{tab === "support" ? "Support Tickets" : "General Contacts"} ({list.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {list.length === 0 && <p className="text-sm text-ink/50">Nothing here yet.</p>}
          {list.map((item) => (
            <div key={item.id} className="rounded-xl border border-line p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {item.name} <span className="text-xs font-normal text-ink/45">· {item.email}</span>
                  </p>
                  <p className="mt-1 text-xs text-ink/45">
                    {item.ticketId && <span className="font-mono font-semibold">{item.ticketId} · </span>}
                    {item.orderId && <span className="font-mono">{item.orderId} · </span>}
                    {item.issueType && `${item.issueType} · `}
                    {item.age ? `Age ${item.age} · ` : ""}
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                <Badge className={statusClass(item.status)}>{item.status.replace("_", " ")}</Badge>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-ink/70">{item.message}</p>

              <div className="mt-4 grid gap-3 sm:grid-cols-[160px_1fr_auto] sm:items-end">
                <label className="block text-xs font-medium text-ink/60">
                  Status
                  <select
                    value={statuses[item.id] ?? item.status}
                    onChange={(e) => setStatuses((s) => ({ ...s, [item.id]: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-xl border border-line bg-white px-3 text-sm"
                  >
                    {statusOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-medium text-ink/60">
                  Admin note
                  <Textarea
                    rows={2}
                    value={notes[item.id] ?? item.adminNote}
                    onChange={(e) => setNotes((n) => ({ ...n, [item.id]: e.target.value }))}
                    placeholder="Internal note (not visible to the customer)"
                    className="mt-1"
                  />
                </label>
                <Button size="sm" variant="brand" disabled={busyId === item.id} onClick={() => void save(item)}>
                  {busyId === item.id ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

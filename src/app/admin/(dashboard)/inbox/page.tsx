import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const contacts = [
  { name: "Priya Nair", email: "priya@example.com", age: 24, message: "Do you plan to add a Notion finance tracker?", status: "new" },
  { name: "Daniel Lee", email: "daniel@example.com", age: 31, message: "Can I use the templates for client work?", status: "new" },
];

const tickets = [
  { ticketId: "SUP-2026-0042", orderId: "ORD-20261226-1010", email: "rohan@example.com", issue: "Missing delivery", status: "ticket_open" },
  { ticketId: "SUP-2026-0041", orderId: "ORD-20261225-1003", email: "emily@example.com", issue: "Invoice issue", status: "resolved" },
];

export default function AdminInboxPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Contacts &amp; Support</h1>
      <p className="mt-1 text-sm text-ink/55">Two tabs: general contacts and support tickets.</p>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">General Contacts</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {contacts.map((c) => (
              <div key={c.email} className="rounded-xl border border-line p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{c.name}</p>
                  <Badge>{c.status}</Badge>
                </div>
                <p className="text-xs text-ink/45">{c.email} · Age {c.age}</p>
                <p className="mt-2 text-sm text-ink/65">{c.message}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Support Tickets</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {tickets.map((t) => (
              <div key={t.ticketId} className="rounded-xl border border-line p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-xs font-semibold">{t.ticketId}</p>
                  <Badge className={t.status === "resolved" ? "border-brand/20 bg-brand/10 text-brand-dark" : "border-amber-200 bg-amber-50 text-amber-800"}>
                    {t.status === "resolved" ? "Resolved" : "Open"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-ink/45">{t.orderId} · {t.email}</p>
                <p className="mt-2 text-sm text-ink/65">{t.issue}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

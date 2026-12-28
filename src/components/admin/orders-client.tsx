"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, RefreshCw, Search } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/utils";

export type OrderRow = {
  id: string;
  orderId: string;
  paymentId: string;
  resourceTitle: string;
  customer: { name: string; email: string; phone: string };
  gateway: string;
  currency: "INR" | "USD";
  amount: number;
  paymentStatus: string;
  deliveryStatus: string;
  invoiceNumber: string;
  createdAt: string;
};

export type EmailLogRow = {
  id: string;
  to: string;
  subject: string;
  kind: string;
  status: "sent" | "failed";
  error: string;
  orderId: string;
  resourceTitle: string;
  createdAt: string;
};

function payBadge(status: string) {
  if (status === "paid") return "border-brand/20 bg-brand/10 text-brand-dark";
  if (status === "failed") return "border-red-200 bg-red-50 text-red-700";
  return "border-amber-200 bg-amber-50 text-amber-800";
}

export function OrdersClient({
  orders,
  emailLogs,
  initialQuery,
  demo,
}: {
  orders: OrderRow[];
  emailLogs: EmailLogRow[];
  initialQuery: string;
  demo: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [busyId, setBusyId] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    router.push(`/admin/orders${params.toString() ? `?${params.toString()}` : ""}`);
  }

  async function resend(orderId: string) {
    setBusyId(orderId);
    setMsg(null);
    const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/resend`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusyId("");
    if (!res.ok) {
      setMsg({ type: "err", text: data.error || "Resend failed." });
      return;
    }
    setMsg({ type: "ok", text: `Delivery email resent for ${orderId}.` });
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Orders &amp; Invoices</h1>
      <p className="mt-1 text-sm text-ink/55">Search orders, download invoices and resend delivery emails.</p>

      <form onSubmit={search} className="mt-5 flex max-w-md gap-2">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search order ID, email, name or payment ID"
        />
        <Button type="submit" variant="outline">
          <Search size={15} /> Search
        </Button>
      </form>

      {demo && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Demo mode: MongoDB is not connected. Orders appear here after the database is connected.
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

      <Card className="mt-5 overflow-x-auto">
        <CardHeader><CardTitle className="text-base">All orders ({orders.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {orders.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-ink/50">
              {initialQuery ? "No orders match this search." : "No orders yet."}
            </p>
          ) : (
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-ink/45">
                <tr>
                  <th className="px-5 py-3">Order ID</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Resource</th>
                  <th className="px-5 py-3">Gateway</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3">Delivery</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs font-semibold">{o.orderId}</p>
                      <p className="text-xs text-ink/45">{o.paymentId || "—"}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold">{o.customer.name}</p>
                      <p className="text-xs text-ink/45">{o.customer.email}</p>
                      {o.customer.phone && <p className="text-xs text-ink/40">{o.customer.phone}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-ink/65">{o.resourceTitle}</td>
                    <td className="px-5 py-3.5 capitalize text-ink/65">{o.gateway}</td>
                    <td className="px-5 py-3.5 font-semibold">{formatPrice(o.amount, o.currency)}</td>
                    <td className="px-5 py-3.5">
                      <Badge className={payBadge(o.paymentStatus)}>{o.paymentStatus}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        className={
                          o.deliveryStatus === "sent"
                            ? "border-brand/20 bg-brand/10 text-brand-dark"
                            : o.deliveryStatus === "failed"
                              ? "border-red-200 bg-red-50 text-red-700"
                              : ""
                        }
                      >
                        {o.deliveryStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={`/api/admin/orders/${encodeURIComponent(o.orderId)}/invoice`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-xs font-semibold hover:bg-canvas"
                        >
                          <Download size={13} /> Invoice
                        </a>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busyId === o.orderId}
                          onClick={() => void resend(o.orderId)}
                        >
                          <RefreshCw size={13} /> {busyId === o.orderId ? "..." : "Resend"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader><CardTitle className="text-base">Recent email dispatch log</CardTitle></CardHeader>
        <CardContent>
          {emailLogs.length === 0 ? (
            <p className="text-sm text-ink/50">No emails logged yet.</p>
          ) : (
            <div className="divide-y divide-line">
              {emailLogs.map((log) => (
                <div key={log.id} className="flex flex-wrap items-start justify-between gap-2 py-2.5 text-sm">
                  <div>
                    <p className="font-medium">{log.subject || "(no subject)"}</p>
                    <p className="text-xs text-ink/45">
                      {log.to} · {log.kind}
                      {log.orderId ? ` · ${log.orderId}` : ""}
                      {log.error ? ` · ${log.error}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      className={
                        log.status === "sent"
                          ? "border-brand/20 bg-brand/10 text-brand-dark"
                          : "border-red-200 bg-red-50 text-red-700"
                      }
                    >
                      {log.status}
                    </Badge>
                    <p className="mt-1 text-[11px] text-ink/40">{new Date(log.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

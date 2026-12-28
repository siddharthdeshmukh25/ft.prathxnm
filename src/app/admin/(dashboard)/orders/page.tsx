import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const orders = [
  { id: "ORD-20261228-1042", payment: "pay_QF2x8ab12", name: "Aarav Sharma", email: "aarav@example.com", gateway: "Razorpay", amount: "₹499", status: "sent" },
  { id: "ORD-20261228-1041", payment: "5TY82910KK", name: "Emily Carter", email: "emily@example.com", gateway: "PayPal", amount: "$15", status: "sent" },
  { id: "ORD-20261227-1039", payment: "pay_QF1m22zz9", name: "Rohan Mehta", email: "rohan@example.com", gateway: "Razorpay", amount: "₹299", status: "failed" },
];

export default function AdminOrdersPage() {
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Orders &amp; Invoices</h1>
      <p className="mt-1 text-sm text-ink/55">Search orders, view invoices and resend delivery emails.</p>

      <div className="mt-5 max-w-sm">
        <Input placeholder="Search order ID, email or payment ID" />
      </div>

      <Card className="mt-5 overflow-x-auto">
        <CardHeader><CardTitle className="text-base">All orders</CardTitle></CardHeader>
        <CardContent className="p-0">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-ink/45">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Gateway</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-mono text-xs font-semibold">{o.id}</p>
                    <p className="text-xs text-ink/45">{o.payment}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{o.name}</p>
                    <p className="text-xs text-ink/45">{o.email}</p>
                  </td>
                  <td className="px-5 py-3.5">{o.gateway}</td>
                  <td className="px-5 py-3.5 font-semibold">{o.amount}</td>
                  <td className="px-5 py-3.5">
                    <Badge className={o.status === "sent" ? "border-brand/20 bg-brand/10 text-brand-dark" : "border-red-200 bg-red-50 text-red-700"}>
                      {o.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">Invoice</Button>
                      <Button size="sm">Resend</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const subscribers = [
  { email: "priya@example.com", source: "/", date: "2026-12-28 10:12" },
  { email: "daniel@example.com", source: "/resources", date: "2026-12-27 18:40" },
  { email: "sara@example.com", source: "/", date: "2026-12-26 09:05" },
];

export default function AdminSubscribersPage() {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Subscribers</h1>
          <p className="mt-1 text-sm text-ink/55">Emails collected from the homepage subscribe box.</p>
        </div>
        <Button variant="outline">Export CSV</Button>
      </div>

      <div className="mt-5 max-w-sm">
        <Input placeholder="Search subscribers" />
      </div>

      <Card className="mt-5">
        <CardHeader><CardTitle className="text-base">All subscribers</CardTitle></CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-ink/45">
              <tr>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Subscribed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subscribers.map((s) => (
                <tr key={s.email}>
                  <td className="px-5 py-3.5 font-medium">{s.email}</td>
                  <td className="px-5 py-3.5 text-ink/60">{s.source}</td>
                  <td className="px-5 py-3.5 text-ink/50">{s.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

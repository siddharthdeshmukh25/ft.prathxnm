"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Search, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type SubscriberRow = { id: string; email: string; sourcePage: string; subscribedAt: string };

export function SubscribersClient({
  subscribers,
  initialQuery,
  demo,
}: {
  subscribers: SubscriberRow[];
  initialQuery: string;
  demo: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    router.push(`/admin/subscribers${params.toString() ? `?${params.toString()}` : ""}`);
  }

  async function remove(s: SubscriberRow) {
    if (!window.confirm(`Remove ${s.email} from subscribers?`)) return;
    setBusyId(s.id);
    setError("");
    const res = await fetch(`/api/admin/subscribers/${s.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setBusyId("");
    if (!res.ok) {
      setError(data.error || "Could not delete subscriber.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Subscribers</h1>
          <p className="mt-1 text-sm text-ink/55">Emails collected from the newsletter box.</p>
        </div>
        <a
          href="/api/admin/subscribers/export"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
        >
          <Download size={15} /> Export CSV
        </a>
      </div>

      <form onSubmit={search} className="mt-5 flex max-w-md gap-2">
        <Input type="search" name="subscribers-search" autoComplete="off" data-lpignore="true" data-1p-ignore="true" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search subscribers by email" />
        <Button type="submit" variant="outline">
          <Search size={15} /> Search
        </Button>
      </form>

      {demo && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Demo mode: MongoDB is not connected. New subscribers will appear here after the database is connected.
        </p>
      )}
      {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}

      <Card className="mt-5">
        <CardHeader><CardTitle className="text-base">All subscribers ({subscribers.length})</CardTitle></CardHeader>
        <CardContent className="p-0">
          {subscribers.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-ink/50">
              {initialQuery ? "No subscribers match this search." : "No subscribers yet."}
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-ink/45">
                <tr>
                  <th className="px-5 py-3">Email</th>
                  <th className="px-5 py-3">Source</th>
                  <th className="px-5 py-3">Subscribed</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {subscribers.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3.5 font-medium">{s.email}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-ink/60">{s.sourcePage}</td>
                    <td className="px-5 py-3.5 text-ink/50">{s.subscribedAt ? new Date(s.subscribedAt).toLocaleString() : "—"}</td>
                    <td className="px-5 py-3.5">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600"
                        disabled={busyId === s.id}
                        onClick={() => void remove(s)}
                      >
                        <Trash2 size={13} /> {busyId === s.id ? "..." : "Delete"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

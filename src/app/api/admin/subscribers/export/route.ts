import { requireAdmin } from "@/lib/admin-guard";
import { listSubscribers } from "@/lib/admin-queries";

/** CSV export of all newsletter subscribers. */
export async function GET(req: Request) {
  const deny = await requireAdmin(req, { requireDb: false });
  if (deny) return deny;

  const subs = await listSubscribers();
  const csvEscape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = ["email,source_page,subscribed_at"];
  for (const s of subs) {
    lines.push([csvEscape(s.email), csvEscape(s.sourcePage), csvEscape(s.subscribedAt)].join(","));
  }
  const csv = lines.join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

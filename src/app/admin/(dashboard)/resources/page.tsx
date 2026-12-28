import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { demoResources } from "@/lib/demo-data";

export default function AdminResourcesPage() {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Resources</h1>
          <p className="mt-1 text-sm text-ink/55">Add, edit, publish or remove digital resources.</p>
        </div>
        <Button variant="brand">+ New Resource</Button>
      </div>

      <Card className="mt-6 overflow-x-auto">
        <CardContent className="p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wider text-ink/45">
              <tr>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">INR</th>
                <th className="px-5 py-3">USD</th>
                <th className="px-5 py-3">Sales</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {demoResources.map((r) => (
                <tr key={r._id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{r.title}</p>
                    <p className="text-xs text-ink/45">/{r.slug}</p>
                  </td>
                  <td className="px-5 py-3.5">₹{r.priceINR}</td>
                  <td className="px-5 py-3.5">${r.priceUSD}</td>
                  <td className="px-5 py-3.5">{r.salesCount}</td>
                  <td className="px-5 py-3.5">
                    <Badge className="border-brand/20 bg-brand/10 text-brand-dark">
                      {r.isActive ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Button size="sm" variant="outline">Edit</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
      <p className="mt-4 text-xs text-ink/45">CRUD forms with 5-image Cloudinary uploader are planned in Phase 2.</p>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { ImageUploader, type UploadedImage } from "./image-uploader";

export type ResourceRow = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  images: UploadedImage[];
  priceINR: number;
  priceUSD: number;
  deliveryUrl: string;
  deliveryInstructions: string;
  isActive: boolean;
  salesCount: number;
  createdAt: string;
};

type FormState = {
  title: string;
  slug: string;
  category: string;
  description: string;
  images: UploadedImage[];
  priceINR: string;
  priceUSD: string;
  deliveryUrl: string;
  deliveryInstructions: string;
  isActive: boolean;
};

const emptyForm: FormState = {
  title: "",
  slug: "",
  category: "Resource",
  description: "",
  images: [],
  priceINR: "",
  priceUSD: "",
  deliveryUrl: "",
  deliveryInstructions: "",
  isActive: true,
};

function slugify(v: string) {
  return v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function ResourceManager({ resources, demo }: { resources: ResourceRow[]; demo: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function startCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
    setNotice("");
    setOpen(true);
  }

  function startEdit(r: ResourceRow) {
    setForm({
      title: r.title,
      slug: r.slug,
      category: r.category || "Resource",
      description: r.description,
      images: r.images || [],
      priceINR: String(r.priceINR),
      priceUSD: String(r.priceUSD),
      deliveryUrl: r.deliveryUrl,
      deliveryInstructions: r.deliveryInstructions || "",
      isActive: r.isActive,
    });
    setEditingId(r.id);
    setError("");
    setNotice("");
    setOpen(true);
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      category: form.category || "Resource",
      description: form.description,
      images: form.images,
      priceINR: Number(form.priceINR),
      priceUSD: Number(form.priceUSD),
      deliveryUrl: form.deliveryUrl,
      deliveryInstructions: form.deliveryInstructions,
      isActive: form.isActive,
    };
    const res = await fetch(editingId ? `/api/admin/resources/${editingId}` : "/api/admin/resources", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Could not save the resource.");
      return;
    }
    setOpen(false);
    setNotice(editingId ? "Resource updated." : "Resource created.");
    router.refresh();
  }

  async function remove(r: ResourceRow) {
    if (!window.confirm(`Delete "${r.title}"? This cannot be undone.`)) return;
    setDeletingId(r.id);
    setError("");
    const res = await fetch(`/api/admin/resources/${r.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    setDeletingId(null);
    if (!res.ok) {
      setError(data.error || "Could not delete the resource.");
      return;
    }
    setNotice("Resource deleted.");
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Resources</h1>
          <p className="mt-1 text-sm text-ink/55">Add, edit, publish or remove digital resources.</p>
        </div>
        <Button variant="brand" onClick={startCreate}>
          <Plus size={16} /> New Resource
        </Button>
      </div>

      {demo && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Demo mode: MongoDB is not connected. Add <code>MONGODB_URI</code> in <code>.env</code> to save resources.
        </p>
      )}
      {notice && <p className="mt-4 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3 text-xs text-brand-dark">{notice}</p>}
      {error && !open && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}

      {open && (
        <Card className="mt-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">{editingId ? "Edit resource" : "New resource"}</CardTitle>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-canvas" aria-label="Close">
              <X size={16} />
            </button>
          </CardHeader>
          <CardContent>
            <form onSubmit={save} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Title</Label>
                  <Input
                    required
                    value={form.title}
                    onChange={(e) => {
                      const v = e.target.value;
                      setForm((f) => ({
                        ...f,
                        title: v,
                        slug: editingId ? f.slug : slugify(v),
                      }));
                    }}
                    placeholder="Creator Launch Playbook"
                  />
                </div>
                <div>
                  <Label>Slug</Label>
                  <Input
                    required
                    value={form.slug}
                    onChange={(e) => set("slug", slugify(e.target.value))}
                    placeholder="creator-launch-playbook"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="Ebook" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Price INR (₹)</Label>
                    <Input required type="number" min={0} value={form.priceINR} onChange={(e) => set("priceINR", e.target.value)} />
                  </div>
                  <div>
                    <Label>Price USD ($)</Label>
                    <Input required type="number" min={0} value={form.priceUSD} onChange={(e) => set("priceUSD", e.target.value)} />
                  </div>
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  required
                  rows={4}
                  maxLength={1000}
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="What is inside this resource?"
                />
                <p className={`mt-1 text-xs ${form.description.length > 1000 ? "text-red-600" : "text-ink/45"}`}>
                  {form.description.length} / 1000 characters
                </p>
              </div>

              <div>
                <Label>Images (max 5)</Label>
                <ImageUploader value={form.images} onChange={(imgs) => set("images", imgs)} max={5} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Delivery URL</Label>
                  <Input
                    required
                    type="url"
                    value={form.deliveryUrl}
                    onChange={(e) => set("deliveryUrl", e.target.value)}
                    placeholder="https://drive.google.com/..."
                  />
                </div>
                <div>
                  <Label>Delivery Instructions (optional)</Label>
                  <Input
                    value={form.deliveryInstructions}
                    onChange={(e) => set("deliveryInstructions", e.target.value)}
                    placeholder="Open the PDF and start with page 1."
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-ink/70">
                <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive", e.target.checked)} />
                Published (visible on the storefront)
              </label>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex gap-2">
                <Button type="submit" variant="brand" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Resource"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="mt-5 overflow-x-auto">
        <CardContent className="p-0">
          {resources.length === 0 ? (
            <p className="p-6 text-sm text-ink/50">
              {demo ? "No database resources yet. Connect MongoDB, then add your first resource." : "No resources yet. Click New Resource to add one."}
            </p>
          ) : (
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-ink/45">
                <tr>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">INR</th>
                  <th className="px-5 py-3">USD</th>
                  <th className="px-5 py-3">Sales</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {resources.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {r.images[0]?.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={r.images[0].url} alt="" className="h-10 w-10 rounded-lg object-cover" />
                        ) : null}
                        <div>
                          <p className="font-semibold">{r.title}</p>
                          <p className="text-xs text-ink/45">/{r.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-ink/60">{r.category}</td>
                    <td className="px-5 py-3.5">₹{r.priceINR}</td>
                    <td className="px-5 py-3.5">${r.priceUSD}</td>
                    <td className="px-5 py-3.5">{r.salesCount}</td>
                    <td className="px-5 py-3.5">
                      <Badge className={r.isActive ? "border-brand/20 bg-brand/10 text-brand-dark" : "border-amber-200 bg-amber-50 text-amber-800"}>
                        {r.isActive ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => startEdit(r)}>
                          <Pencil size={13} /> Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600"
                          disabled={deletingId === r.id}
                          onClick={() => void remove(r)}
                        >
                          <Trash2 size={13} /> {deletingId === r.id ? "..." : "Delete"}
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
    </div>
  );
}

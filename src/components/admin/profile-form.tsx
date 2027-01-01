"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { countWords } from "@/lib/utils";

type SettingsForm = {
  brandName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  ogImageUrl: string;
  heroHeadline: string;
  heroSubtext: string;
  aboutTitle: string;
  aboutContent: string;
  aboutImageUrl: string;
  supportEmail: string;
  turnstileSiteKey: string;
  turnstileSecretMasked?: boolean;
  phone: string;
  address: string;
  socials: {
    instagram: string;
    youtube: string;
    twitter: string;
    linkedin: string;
    github: string;
    telegram: string;
  };
};

export function ProfileForm({ initial }: { initial: SettingsForm }) {
  const router = useRouter();
  const [form, setForm] = useState<SettingsForm>({
    ...initial,
    socials: {
      instagram: initial.socials?.instagram || "",
      youtube: initial.socials?.youtube || "",
      twitter: initial.socials?.twitter || "",
      linkedin: initial.socials?.linkedin || "",
      github: initial.socials?.github || "",
      telegram: initial.socials?.telegram || "",
    },
  });
  const [turnstileSecret, setTurnstileSecret] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const words = countWords(form.aboutContent);

  function set<K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function setSocial(key: keyof SettingsForm["socials"], value: string) {
    setForm((f) => ({ ...f, socials: { ...f.socials, [key]: value } }));
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (words < 400) {
      setError("About section must have at least 400 words.");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/admin/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, turnstileSecret: turnstileSecret || undefined }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(data.error || "Could not save the profile.");
      return;
    }
    setTurnstileSecret("");
    setNotice("Profile saved.");
    router.refresh();
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Self Info &amp; Branding</h1>
      <p className="mt-1 text-sm text-ink/55">Creator info, social links and contact details. Blank fields hide on the site.</p>

      <form onSubmit={save}>
        <div className="mt-6 grid gap-6 xl:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-base">Brand</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><Label>Site Name</Label><Input required value={form.brandName} onChange={(e) => set("brandName", e.target.value)} /></div>
              <div><Label>Tagline</Label><Input value={form.tagline} onChange={(e) => set("tagline", e.target.value)} /></div>
              <div><Label>Logo URL (optional)</Label><Input type="url" value={form.logoUrl} onChange={(e) => set("logoUrl", e.target.value)} placeholder="https://res.cloudinary.com/..." /></div>
              <div><Label>Favicon URL (optional)</Label><Input type="url" value={form.faviconUrl} onChange={(e) => set("faviconUrl", e.target.value)} placeholder="https://..." /></div>
              <div><Label>OG / Social Image URL (optional)</Label><Input type="url" value={form.ogImageUrl} onChange={(e) => set("ogImageUrl", e.target.value)} placeholder="https://..." /></div>
              <div><Label>Hero Headline</Label><Input value={form.heroHeadline} onChange={(e) => set("heroHeadline", e.target.value)} /></div>
              <div><Label>Hero Subtext</Label><Textarea rows={2} value={form.heroSubtext} onChange={(e) => set("heroSubtext", e.target.value)} /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">About Creator (min 400 words)</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div><Label>About Title</Label><Input value={form.aboutTitle} onChange={(e) => set("aboutTitle", e.target.value)} /></div>
              <Textarea
                rows={12}
                required
                value={form.aboutContent}
                onChange={(e) => set("aboutContent", e.target.value)}
              />
              <p className={`text-xs font-semibold ${words >= 400 ? "text-brand" : "text-red-600"}`}>
                {words} words · minimum 400 {words >= 400 ? "✓" : `(${400 - words} more needed)`}
              </p>
              <div><Label>About Image URL (optional)</Label><Input type="url" value={form.aboutImageUrl} onChange={(e) => set("aboutImageUrl", e.target.value)} placeholder="https://..." /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Contact &amp; Socials</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div><Label>Support Email</Label><Input type="email" value={form.supportEmail} onChange={(e) => set("supportEmail", e.target.value)} /></div>
              <div><Label>Phone (optional)</Label><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="Blank = hidden" /></div>
              <div className="sm:col-span-2"><Label>Address (optional)</Label><Input value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Blank = hidden" /></div>
              <div><Label>Instagram</Label><Input type="url" value={form.socials.instagram} onChange={(e) => setSocial("instagram", e.target.value)} placeholder="https://instagram.com/..." /></div>
              <div><Label>YouTube</Label><Input type="url" value={form.socials.youtube} onChange={(e) => setSocial("youtube", e.target.value)} placeholder="Blank = hidden" /></div>
              <div><Label>X / Twitter</Label><Input type="url" value={form.socials.twitter} onChange={(e) => setSocial("twitter", e.target.value)} placeholder="Blank = hidden" /></div>
              <div><Label>LinkedIn</Label><Input type="url" value={form.socials.linkedin} onChange={(e) => setSocial("linkedin", e.target.value)} placeholder="Blank = hidden" /></div>
              <div><Label>GitHub</Label><Input type="url" value={form.socials.github} onChange={(e) => setSocial("github", e.target.value)} placeholder="Blank = hidden" /></div>
              <div><Label>Telegram</Label><Input type="url" value={form.socials.telegram} onChange={(e) => setSocial("telegram", e.target.value)} placeholder="Blank = hidden" /></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Bot Protection (Cloudflare Turnstile)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs leading-relaxed text-ink/55">
                Add these keys to protect the contact, support and newsletter forms. Leave both blank to turn bot
                protection off. Nothing here needs a server restart.
              </p>
              <div>
                <Label>Site Key</Label>
                <Input
                  value={form.turnstileSiteKey}
                  onChange={(e) => set("turnstileSiteKey", e.target.value)}
                  placeholder="0x4AAAAAAA..."
                />
              </div>
              <div>
                <Label>
                  Secret Key{" "}
                  {form.turnstileSecretMasked && <span className="font-normal text-brand">(saved — leave blank to keep)</span>}
                </Label>
                <Input
                  type="password"
                  value={turnstileSecret}
                  onChange={(e) => setTurnstileSecret(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
                <p className="mt-1 text-xs text-ink/45">Saved encrypted in MongoDB.</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {notice && <p className="mt-4 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3 text-xs text-brand-dark">{notice}</p>}
        {error && <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{error}</p>}

        <Button type="submit" variant="brand" className="mt-6" disabled={saving || words < 400}>
          {saving ? "Saving..." : "Save Profile"}
        </Button>
      </form>
    </div>
  );
}

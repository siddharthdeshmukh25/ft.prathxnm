import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { demoSiteSettings } from "@/lib/demo-data";
import { countWords } from "@/lib/utils";

export default function AdminProfilePage() {
  const s = demoSiteSettings;
  const words = countWords(s.aboutContent);

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Self Info &amp; Branding</h1>
      <p className="mt-1 text-sm text-ink/55">Creator info, social links and contact details. Blank fields hide on the site.</p>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Brand</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Site Name</Label><Input defaultValue={s.brandName} /></div>
            <div><Label>Tagline</Label><Input defaultValue={s.tagline} /></div>
            <div><Label>Hero Headline</Label><Input defaultValue={s.heroHeadline} /></div>
            <div><Label>Hero Subtext</Label><Textarea rows={2} defaultValue={s.heroSubtext} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">About Creator (min 400 words)</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Textarea rows={10} defaultValue={s.aboutContent} />
            <p className="text-xs font-semibold text-brand">{words} words · minimum 400</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Contact &amp; Socials</CardTitle></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div><Label>Support Email</Label><Input defaultValue={s.supportEmail} /></div>
            <div><Label>Phone (optional)</Label><Input defaultValue={s.phone} placeholder="Blank = hidden" /></div>
            <div className="sm:col-span-2"><Label>Address (optional)</Label><Input defaultValue={s.address} placeholder="Blank = hidden" /></div>
            <div><Label>Instagram</Label><Input defaultValue={s.socials.instagram} /></div>
            <div><Label>YouTube</Label><Input defaultValue={s.socials.youtube} placeholder="Blank = hidden" /></div>
            <div><Label>LinkedIn</Label><Input defaultValue={s.socials.linkedin} placeholder="Blank = hidden" /></div>
            <div><Label>GitHub</Label><Input defaultValue={s.socials.github} placeholder="Blank = hidden" /></div>
          </CardContent>
        </Card>
      </div>

      <Button variant="brand" className="mt-6">Save Profile</Button>
    </div>
  );
}

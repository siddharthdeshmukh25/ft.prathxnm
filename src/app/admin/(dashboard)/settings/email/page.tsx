import { EmailSettingsForm } from "@/components/admin/email-settings-form";
import { getMaskedEmailSettings, isDemoMode } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminEmailSettingsPage() {
  const settings = await getMaskedEmailSettings();
  return (
    <>
      <EmailSettingsForm initial={settings} />
      {isDemoMode() && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Demo mode: MongoDB is not connected. Add <code>MONGODB_URI</code> in <code>.env</code> to save email settings.
        </p>
      )}
    </>
  );
}

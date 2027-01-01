import { PaymentSettingsForm } from "@/components/admin/payment-settings-form";
import { getMaskedGatewaySettings, isDemoMode } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminPaymentSettingsPage() {
  const settings = await getMaskedGatewaySettings();
  return (
    <>
      <PaymentSettingsForm initial={settings} />
      {isDemoMode() && (
        <p className="mt-5 w-full max-w-6xl rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Payment settings are temporarily unavailable. Connect the store database to save gateway changes.
        </p>
      )}
    </>
  );
}

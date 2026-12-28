import { ManualSendForm } from "@/components/admin/manual-send-form";
import { isDemoMode, listAdminResources } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function ManualSendPage() {
  const resources = await listAdminResources();
  return (
    <>
      <ManualSendForm resources={resources.map((r) => ({ id: r.id, title: r.title }))} />
      {isDemoMode() && (
        <p className="mt-4 max-w-xl rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Demo mode: MongoDB is not connected. Add <code>MONGODB_URI</code> in <code>.env</code> to use manual send.
        </p>
      )}
      {resources.length === 0 && !isDemoMode() && (
        <p className="mt-4 max-w-xl text-xs text-ink/50">Add at least one resource first from the Resources page.</p>
      )}
    </>
  );
}

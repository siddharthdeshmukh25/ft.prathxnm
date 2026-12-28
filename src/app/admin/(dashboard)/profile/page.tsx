import { ProfileForm } from "@/components/admin/profile-form";
import { getProfileForAdmin, isDemoMode } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const profile = await getProfileForAdmin();
  return (
    <>
      <ProfileForm initial={profile} />
      {isDemoMode() && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Demo mode: MongoDB is not connected. Add <code>MONGODB_URI</code> in <code>.env</code> to save profile changes.
        </p>
      )}
    </>
  );
}

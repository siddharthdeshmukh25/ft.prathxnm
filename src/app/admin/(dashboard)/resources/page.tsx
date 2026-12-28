import { ResourceManager } from "@/components/admin/resource-manager";
import { isDemoMode, listAdminResources } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminResourcesPage() {
  const [resources, demo] = await Promise.all([listAdminResources(), Promise.resolve(isDemoMode())]);
  return <ResourceManager resources={resources} demo={demo} />;
}

import { ResourceManager } from "@/components/admin/resource-manager";
import { isDemoMode, listAdminResources } from "@/lib/admin-queries";
import { Suspense } from "react";
import AdminLoading from "../loading";

export const dynamic = "force-dynamic";

export default function AdminResourcesPage() {
  return <Suspense fallback={<AdminLoading />}><ResourcesContent /></Suspense>;
}

async function ResourcesContent() {
  const [resources, demo] = await Promise.all([listAdminResources(), Promise.resolve(isDemoMode())]);
  return <ResourceManager resources={resources} demo={demo} />;
}

import { SubscribersClient } from "@/components/admin/subscribers-client";
import { isDemoMode, listSubscribers } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const [subscribers, demo] = await Promise.all([listSubscribers(q), Promise.resolve(isDemoMode())]);
  return <SubscribersClient subscribers={subscribers} initialQuery={q} demo={demo} />;
}

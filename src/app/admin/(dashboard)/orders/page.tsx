import { OrdersClient } from "@/components/admin/orders-client";
import { isDemoMode, listEmailLogs, listOrders } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const [orders, emailLogs] = await Promise.all([listOrders(q), listEmailLogs(20)]);
  return <OrdersClient orders={orders} emailLogs={emailLogs} initialQuery={q} demo={isDemoMode()} />;
}

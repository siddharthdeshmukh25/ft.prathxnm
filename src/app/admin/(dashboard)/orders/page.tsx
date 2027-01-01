import { OrdersClient } from "@/components/admin/orders-client";
import { isDemoMode, listEmailLogs, listOrders } from "@/lib/admin-queries";
import { Suspense } from "react";
import AdminLoading from "../loading";

export const dynamic = "force-dynamic";

export default function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return <Suspense fallback={<AdminLoading />}><OrdersContent searchParams={searchParams} /></Suspense>;
}

async function OrdersContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const [orders, emailLogs] = await Promise.all([listOrders(q), listEmailLogs(20)]);
  return <OrdersClient orders={orders} emailLogs={emailLogs} initialQuery={q} demo={isDemoMode()} />;
}

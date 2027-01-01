import { InboxClient } from "@/components/admin/inbox-client";
import { isDemoMode, listInquiries } from "@/lib/admin-queries";
import { Suspense } from "react";
import AdminLoading from "../loading";

export const dynamic = "force-dynamic";

export default function AdminInboxPage() {
  return <Suspense fallback={<AdminLoading />}><InboxContent /></Suspense>;
}

async function InboxContent() {
  const [inquiries, demo] = await Promise.all([listInquiries(), Promise.resolve(isDemoMode())]);
  return <InboxClient inquiries={inquiries} demo={demo} />;
}

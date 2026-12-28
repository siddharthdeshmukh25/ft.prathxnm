import { InboxClient } from "@/components/admin/inbox-client";
import { isDemoMode, listInquiries } from "@/lib/admin-queries";

export const dynamic = "force-dynamic";

export default async function AdminInboxPage() {
  const [inquiries, demo] = await Promise.all([listInquiries(), Promise.resolve(isDemoMode())]);
  return <InboxClient inquiries={inquiries} demo={demo} />;
}

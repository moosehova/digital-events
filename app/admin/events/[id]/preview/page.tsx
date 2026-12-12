import { redirect } from "next/navigation";
import { requireSession, hasEventAccess } from "@/app/lib/access";
import { InvitationPreview } from "./invitation-preview";

export const dynamic = "force-dynamic";

export default async function InvitationPreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!session) redirect("/login");
  if (!(await hasEventAccess(session, id))) redirect("/login?error=unauthorised");
  return <InvitationPreview eventId={id} />;
}

import { redirect } from "next/navigation";
import { requireSession, hasEventAccess } from "@/app/lib/access";
import { InvitationEditor } from "./invitation-editor";

export const dynamic = "force-dynamic";

export default async function InvitationEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!session) redirect("/login");
  if (!(await hasEventAccess(session, id))) redirect("/login?error=unauthorised");
  return <InvitationEditor eventId={id} />;
}

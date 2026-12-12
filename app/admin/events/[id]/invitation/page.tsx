import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/app/lib/auth";
import { InvitationEditor } from "./invitation-editor";

export const dynamic = "force-dynamic";

export default async function InvitationEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await createAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const role = (session.user as typeof session.user & { role?: string }).role;
  if (role !== "admin") redirect("/login?error=unauthorised");
  const { id } = await params;
  return <InvitationEditor eventId={id} />;
}

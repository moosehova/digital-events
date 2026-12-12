import { redirect } from "next/navigation";
import { requireSession, hasEventAccess } from "@/app/lib/access";
import { CheckinConsole } from "./checkin-console";

export const dynamic = "force-dynamic";

export default async function CheckinPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!session) redirect("/login");
  if (!(await hasEventAccess(session, id))) redirect("/login?error=unauthorised");
  return <CheckinConsole eventId={id} />;
}

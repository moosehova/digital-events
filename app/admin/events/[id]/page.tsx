import { redirect } from "next/navigation";
import { requireSession, hasEventAccess } from "@/app/lib/access";
import { EventDetails } from "./event-details";

export const dynamic = "force-dynamic";

export default async function EventDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (!session) redirect("/login");
  if (!(await hasEventAccess(session, id))) redirect("/login?error=unauthorised");
  return <EventDetails eventId={id} />;
}

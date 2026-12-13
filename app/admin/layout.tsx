import { redirect } from "next/navigation";
import { requireSession, resolveDestination } from "@/app/lib/access";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Session-level gate only (admin or couple); each page below checks ownership of its own event.
  const session = await requireSession();
  if (!session) {
    // Not an admin or couple session -- could be unauthenticated, unverified, or (role
    // "user") a verified account that hasn't finished onboarding yet. resolveDestination
    // sends each of those somewhere that actually exists for them, instead of a blanket
    // /login that stranded a freshly registered account with nowhere to go.
    redirect(await resolveDestination());
  }

  return (
    <div className="min-h-screen bg-[#f7f4f7] md:flex">
      <AdminSidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

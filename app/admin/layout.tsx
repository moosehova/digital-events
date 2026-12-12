import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/app/lib/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await createAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const role = (session.user as typeof session.user & { role?: string }).role;
  if (role !== "admin") redirect("/login?error=unauthorised");

  return (
    <div className="min-h-screen bg-[#f7f4f7] md:flex">
      <AdminSidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

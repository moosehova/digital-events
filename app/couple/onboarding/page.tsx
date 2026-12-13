import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { neon } from "@neondatabase/serverless";
import { createAuth } from "@/app/lib/auth";
import { OnboardingForm } from "./onboarding-form";

export const dynamic = "force-dynamic";

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

const ALLOWED_PACKAGES = new Set(["basic", "standard", "premium"]);

export default async function CoupleOnboardingPage({ searchParams }: { searchParams: Promise<{ invite?: string; package?: string }> }) {
  const session = await createAuth().api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  if (!session.user.emailVerified) redirect("/login");

  const { invite, package: requestedPackage } = await searchParams;
  const selectedPackage = requestedPackage && ALLOWED_PACKAGES.has(requestedPackage) ? requestedPackage : null;

  const sql = database();
  const existing = await sql`SELECT 1 FROM couple_members WHERE user_id = ${session.user.id} AND status = 'active' LIMIT 1`;
  if (existing.length) redirect(selectedPackage ? `/couple?package=${selectedPackage}` : "/couple");

  return <OnboardingForm inviteToken={invite || null} selectedPackage={selectedPackage} />;
}

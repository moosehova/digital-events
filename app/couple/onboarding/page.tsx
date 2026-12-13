import { redirect } from "next/navigation";
import { resolveDestination } from "@/app/lib/access";
import { OnboardingForm } from "./onboarding-form";

export const dynamic = "force-dynamic";

const ALLOWED_PACKAGES = new Set(["basic", "standard", "premium"]);

export default async function CoupleOnboardingPage({ searchParams }: { searchParams: Promise<{ invite?: string; package?: string }> }) {
  const { invite, package: requestedPackage } = await searchParams;
  const selectedPackage = requestedPackage && ALLOWED_PACKAGES.has(requestedPackage) ? requestedPackage : null;

  const destination = await resolveDestination();
  if (destination === "/couple") redirect(selectedPackage ? `/couple?package=${selectedPackage}` : "/couple");
  if (destination !== "/couple/onboarding") redirect(destination);

  return <OnboardingForm inviteToken={invite || null} selectedPackage={selectedPackage} />;
}

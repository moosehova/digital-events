import Link from "next/link";
import { CheckCircle2, Circle, Lock, ArrowRight } from "lucide-react";

type ProgressEvent = {
  id: string;
  partnerOne: string;
  partnerTwo: string;
  eventDate: string;
  status: string;
  packageTier: string;
  guestCount: number;
};

type StepState = "done" | "todo" | "locked" | "action";

const stateStyles: Record<StepState, string> = {
  done: "text-emerald-700",
  todo: "text-[#8e7a80]",
  locked: "text-[#b2a4b1]",
  action: "text-[#5b2160]",
};

function StepIcon({ state }: { state: StepState }) {
  if (state === "done") return <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2.5} />;
  if (state === "locked") return <Lock className="h-4 w-4 shrink-0" strokeWidth={2.5} />;
  if (state === "action") return <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2.5} />;
  return <Circle className="h-4 w-4 shrink-0" strokeWidth={2.5} />;
}

// Objective states only: a step is "done" only when the database itself proves it (required
// fields present, at least one guest, actually published). "Invitation design" and "Preview"
// are always rendered as an available action, never a claimed completion -- we have no way to
// know whether a couple deliberately chose a theme or has reviewed their preview, and showing
// a checkmark for something we don't actually know would be dishonest.
export function WeddingProgress({ event }: { event: ProgressEvent }) {
  const detailsDone = Boolean(event.partnerOne && event.partnerTwo && event.eventDate);
  const guestsDone = event.guestCount > 0;
  const paid = event.packageTier !== "none";
  const published = event.status === "published";

  const steps: { label: string; state: StepState; href: string; note?: string }[] = [
    { label: "Wedding details", state: detailsDone ? "done" : "todo", href: `/admin/events/${event.id}` },
    { label: "Invitation design", state: "action", href: `/admin/events/${event.id}/invitation`, note: "Choose or change your theme" },
    { label: "Guest list", state: guestsDone ? "done" : "todo", href: `/admin/events/${event.id}/guests` },
    { label: "Preview invitation", state: "action", href: `/admin/events/${event.id}/preview`, note: "Free, any time, before you pay" },
    { label: "Publish invitation", state: published ? "done" : paid ? "todo" : "locked", href: `/admin/events/${event.id}`, note: !paid && !published ? "Requires a package purchase" : undefined },
  ];

  return (
    <div className="rounded-2xl border border-[#eee7ee] bg-[#faf6fa] p-5">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#956d97]">Your wedding progress</p>
      <ol className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-5">
        {steps.map((step) => (
          <li key={step.label}>
            <Link href={step.href} className={`flex items-center gap-2 text-sm font-semibold ${stateStyles[step.state]}`}>
              <StepIcon state={step.state} />
              {step.label}
            </Link>
            {step.note && <p className="mt-0.5 pl-6 text-xs text-[#a8969d]">{step.note}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

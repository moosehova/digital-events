"use client";

type Step = "details" | "invitation" | "preview" | "guests";

// The persistent admin sidebar now owns event navigation.
// Keep the component API compatible with existing workspace pages.
export function EventWorkspaceNav(_props: { eventId: string; active: Step }) {
  return null;
}

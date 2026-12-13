import { NextResponse } from "next/server";
import { requireSession } from "@/app/lib/access";
import { activateInvoice } from "@/app/lib/billing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const access = await requireSession();
    if (!access || access.role !== "admin") return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    const { id } = await context.params;
    const result = await activateInvoice(id);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("Admin manual invoice confirm failed:", error);
    return NextResponse.json({ error: "Could not confirm this invoice." }, { status: 500 });
  }
}

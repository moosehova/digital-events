import { headers } from "next/headers";
import { neon } from "@neondatabase/serverless";
import { createAuth } from "@/app/lib/auth";

export type Role = "admin" | "couple";

export type AccessContext = {
  userId: string;
  email: string;
  role: Role;
  /** Active couple_members.couple_id values for this user. Empty for admins (they don't need one — they see everything). */
  coupleIds: string[];
};

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Database connection is not configured.");
  return neon(url);
}

/** Loads the current session and its access context. Returns null if unauthenticated or not admin/couple. */
export async function requireSession(): Promise<AccessContext | null> {
  const session = await createAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const user = session.user as typeof session.user & { role?: string };
  const role = user.role;
  if (role === "admin") {
    return { userId: user.id, email: user.email, role: "admin", coupleIds: [] };
  }
  if (role === "couple") {
    const sql = database();
    const rows = await sql`
      SELECT couple_id::text AS "coupleId" FROM couple_members
      WHERE user_id = ${user.id} AND status = 'active'
    `;
    return { userId: user.id, email: user.email, role: "couple", coupleIds: rows.map((r) => r.coupleId as string) };
  }
  return null;
}

/** Given an already-loaded session, is this invitation theirs (or do they have blanket access)? */
export async function hasEventAccess(context: AccessContext, invitationId: string): Promise<boolean> {
  if (context.role === "admin") return true;
  const sql = database();
  const rows = await sql`SELECT couple_id::text AS "coupleId" FROM invitations WHERE id = ${invitationId}`;
  if (!rows.length) return false;
  return context.coupleIds.includes(rows[0].coupleId as string);
}

/** Admin: always allowed. Couple: allowed only if they own the invitation. Everyone else: null. For API routes, where there's no reason to distinguish "no session" from "wrong tenant". */
export async function requireEventAccess(invitationId: string): Promise<AccessContext | null> {
  const context = await requireSession();
  if (!context) return null;
  return (await hasEventAccess(context, invitationId)) ? context : null;
}

export type Destination = "/login" | "/admin" | "/couple" | "/couple/onboarding";

/**
 * Where a signed-in visitor should land right now -- the single source of truth for
 * /admin, /couple and /couple/onboarding's own guards. Before this existed, each page
 * decided independently where a non-matching session should go (/admin sent anyone
 * who wasn't "admin" to /couple; /couple sent anyone who wasn't "couple" to /admin),
 * which stranded a freshly registered, verified account at /login: its role stays
 * "user" until onboarding completes, so requireSession() returns null for it and both
 * pages' "no session" branch fired, with no way forward. "user" was always meant as a
 * real pre-onboarding state, not a routing dead end, so this resolves it from the
 * couple_members table itself -- the same table that already decides event access --
 * rather than from the (possibly stale) role field.
 */
export async function resolveDestination(): Promise<Destination> {
  const session = await createAuth().api.getSession({ headers: await headers() });
  if (!session) return "/login";
  if (!session.user.emailVerified) return "/login";
  const role = (session.user as typeof session.user & { role?: string }).role;
  if (role === "admin") return "/admin";
  const sql = database();
  const rows = await sql`SELECT 1 FROM couple_members WHERE user_id = ${session.user.id} AND status = 'active' LIMIT 1`;
  return rows.length ? "/couple" : "/couple/onboarding";
}

export const tierRank: Record<string, number> = { none: 0, basic: 1, standard: 2, premium: 3 };

/** True if the event's package tier meets or exceeds the given minimum. 'none' (not yet purchased) meets nothing. */
export function hasPackageTier(packageTier: string, minimum: "basic" | "standard" | "premium"): boolean {
  return (tierRank[packageTier] ?? -1) >= tierRank[minimum];
}

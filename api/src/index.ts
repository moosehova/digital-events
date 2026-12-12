import { Hono } from "hono";
import { cors } from "hono/cors";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { sql } from "drizzle-orm";

type Env = { DATABASE_URL: string; ALLOWED_ORIGIN?: string };
const app = new Hono<{ Bindings: Env }>();

app.use("*", async (c, next) => {
  const allowedOrigins = (c.env.ALLOWED_ORIGIN ?? "https://digitalevents.pwhost.cc,https://moosehova.github.io").split(",").map((value) => value.trim());
  return cors({ origin: (origin) => allowedOrigins.includes(origin) ? origin : allowedOrigins[0], allowMethods: ["GET", "POST", "OPTIONS"], allowHeaders: ["Content-Type"] })(c, next);
});

app.get("/health", async (c) => {
  if (!c.env.DATABASE_URL) return c.json({ ok: false, database: "not_configured" }, 503);
  try {
    const db = drizzle(neon(c.env.DATABASE_URL));
    await db.execute(sql`SELECT 1`);
    return c.json({ ok: true, service: "pwhost-weddings-api", database: "connected" });
  } catch {
    return c.json({ ok: false, database: "unavailable" }, 503);
  }
});

app.get("/v1/invitations/:slug", async (c) => {
  if (!c.env.DATABASE_URL) return c.json({ error: "Service not configured" }, 503);
  const db = drizzle(neon(c.env.DATABASE_URL));
  const rows = await db.execute(sql`
    SELECT i.slug, i.theme_id, i.title, i.partner_one, i.partner_two, i.event_date,
           i.timezone, i.ceremony_name, i.ceremony_address, i.reception_name,
           i.reception_address, i.map_url, i.story, i.programme, i.gift_details,
           i.music_url, i.status
    FROM invitations i
    WHERE i.slug = ${c.req.param("slug")} AND i.status = 'published'
    LIMIT 1
  `);
  if (!rows.rows.length) return c.json({ error: "Invitation not found" }, 404);
  return c.json({ invitation: rows.rows[0] });
});

app.post("/v1/invitations/:slug/rsvps", async (c) => {
  if (!c.env.DATABASE_URL) return c.json({ error: "Service not configured" }, 503);
  const body = await c.req.json<{ guestName?: string; response?: string; guestCount?: number; message?: string }>().catch(() => null);
  if (!body || typeof body.guestName !== "string" || body.guestName.trim().length < 2 || body.guestName.length > 120)
    return c.json({ error: "Enter your full name." }, 400);
  if (!["accepted", "declined", "maybe"].includes(body.response ?? ""))
    return c.json({ error: "Choose an RSVP response." }, 400);
  const guestCount = Number(body.guestCount ?? 1);
  if (!Number.isInteger(guestCount) || guestCount < 0 || guestCount > 20)
    return c.json({ error: "Guest count must be between 0 and 20." }, 400);
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : null;
  const db = drizzle(neon(c.env.DATABASE_URL));
  const found = await db.execute(sql`SELECT id FROM invitations WHERE slug = ${c.req.param("slug")} AND status = 'published' LIMIT 1`);
  if (!found.rows.length) return c.json({ error: "Invitation not found." }, 404);
  await db.execute(sql`
    INSERT INTO rsvps (invitation_id, guest_name, response, guest_count, message)
    VALUES (${found.rows[0].id}, ${body.guestName.trim()}, ${body.response}, ${guestCount}, ${message})
  `);
  return c.json({ ok: true, message: "Your RSVP has been received. Thank you!" }, 201);
});

app.notFound((c) => c.json({ error: "Not found" }, 404));
app.onError((error, c) => {
  console.error("API request failed", error);
  return c.json({ error: "Something went wrong. Please try again." }, 500);
});

export default app;

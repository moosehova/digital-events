import { notFound } from "next/navigation";
import { neon } from "@neondatabase/serverless";
import { InviteScreen } from "@/components/invite/invite-screen";
import { themes } from "@/components/invite/themes";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ code?: string }> };

export default async function PublicInvitationPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { code } = await searchParams;
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("Database connection is not configured.");
  const sql = neon(databaseUrl);
  const rows = await sql`
    SELECT slug, title, partner_one AS "partnerOne", partner_two AS "partnerTwo",
      event_date AS "eventDate", theme_id AS theme, ceremony_name AS "ceremonyName",
      ceremony_address AS "ceremonyAddress", reception_name AS "receptionName",
      reception_address AS "receptionAddress", map_url AS "mapUrl", story, programme,
      gift_details AS "giftDetails", music_url AS "musicUrl", allow_price_selection AS "allowPriceSelection",
      package_tier AS "packageTier", status
    FROM invitations WHERE slug = ${slug} AND status = 'published' LIMIT 1
  `;
  const event = rows[0];
  if (!event) notFound();
  let invitedGuest: { fullName: string; maxGuests: number; checkinToken: string } | null = null;
  if (code && /^[a-f0-9]{36}$/.test(code)) {
    const guests = await sql`
      SELECT g.full_name AS "fullName", g.max_guests AS "maxGuests", g.checkin_token AS "checkinToken"
      FROM invitation_guests g
      INNER JOIN invitations i ON i.id = g.invitation_id
      WHERE i.slug = ${slug} AND g.invite_code = ${code} AND g.archived_at IS NULL LIMIT 1
    `;
    if (guests.length) invitedGuest = guests[0] as { fullName: string; maxGuests: number; checkinToken: string };
  }
  const pricingOptions = event.allowPriceSelection ? await sql`SELECT id::text AS id, name, amount_zmw::text AS "amountZmw" FROM event_pricing_options WHERE invitation_id = (SELECT id FROM invitations WHERE slug = ${slug}) AND is_active = true ORDER BY created_at ASC` : [];
  const theme = themes.find((item) => item.id === event.theme) ?? themes[0];
  const couple = {
    a: String(event.partnerOne), b: String(event.partnerTwo),
    date: new Date(String(event.eventDate)).toISOString(), city: "Zambia",
    ceremony: String(event.ceremonyName || "Ceremony venue"),
    reception: String(event.receptionName || "Reception venue"),
  };
  const content = {
    title: event.title as string | null, story: event.story as string | null,
    programme: (event.programme ?? []) as { time: string; title: string; description?: string }[],
    giftDetails: (event.giftDetails ?? {}) as { message?: string; accountName?: string; accountNumber?: string; bankName?: string; mobileMoney?: string },
    musicUrl: event.musicUrl as string | null, mapUrl: event.mapUrl as string | null,
    ceremonyAddress: event.ceremonyAddress as string | null,
    receptionAddress: event.receptionAddress as string | null,
  };
  return (
    <main className="min-h-screen bg-[#f5f1f4] py-6 sm:py-10">
      <div className="mx-auto w-[360px] max-w-[calc(100vw-24px)] overflow-hidden rounded-[30px] bg-white shadow-2xl">
        <div className="max-h-[calc(100vh-32px)] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <InviteScreen t={theme} c={couple} content={content} interactive invitationSlug={String(event.slug)} invitationCode={invitedGuest ? code : undefined} invitedGuestName={invitedGuest?.fullName} maxGuests={invitedGuest?.maxGuests} allowPriceSelection={Boolean(event.allowPriceSelection)} pricingOptions={pricingOptions as { id: string; name: string; amountZmw: string }[]} checkinToken={event.packageTier === "premium" ? invitedGuest?.checkinToken : undefined} />
        </div>
      </div>
    </main>
  );
}

# Digital Events

Digital wedding invitations for Zambia: animated envelope and gatefold opening, RSVP, venue maps, countdown and music. A Purple Worth Studios product.

## Run locally

```bash
npm install
npm run dev
```

## Project structure

- `app/`: Next.js App Router application and Better Auth endpoints.
- `components/`: landing page and invitation UI.
- `api/`: legacy standalone API prototype. It is no longer deployed; application routes are being consolidated into the Next.js Worker.
- `db/migrations/`: PostgreSQL migrations for Better Auth.
- `lib/site-config.ts`: contact details, prices and FAQs.

## Cloudflare deployment

The app is being moved from static export to a full Next.js runtime on Cloudflare Workers using the OpenNext Cloudflare adapter. This enables server-side routes such as Better Auth.

Deployment uses the GitHub Actions secret `CLOUDFLARE_API_TOKEN`. Database credentials and authentication secrets belong in the Cloudflare Worker settings, not GitHub:

- `DATABASE_URL`: Neon PostgreSQL connection string for the `pwhost_weddings` database.
- `BETTER_AUTH_SECRET`: a randomly generated secret of at least 32 characters.
- `BETTER_AUTH_URL`: `https://digitalevents.pwhost.cc`
- `BETTER_AUTH_TRUSTED_ORIGINS`: comma-separated trusted origins, including the production domain and any active preview domain.

Use Cloudflare Worker Settings → Variables and Secrets to add the values. Mark the database URL and Better Auth secret as encrypted secrets.

## Neon and Better Auth

The app keeps Neon PostgreSQL as its database. Better Auth stores users, sessions, accounts and verification records in the same Neon database, using Drizzle ORM and Neon's stateless HTTP driver. This driver is intentional: Better Auth's Cloudflare guidance advises against keeping a TCP connection pool alive across Worker requests.

Before enabling authentication, apply `db/migrations/0002_better_auth.sql` to the existing `pwhost_weddings` database. The migration creates only the four Better Auth tables and does not alter the existing invitation tables.

Authentication endpoints:

- `/api/auth/sign-up/email`
- `/api/auth/sign-in/email`
- `/api/auth/sign-out`
- `/api/auth/get-session`

The server-side authentication foundation is in place; the customer-facing sign-in, registration and dashboard screens still need to be connected and tested before launch.

## Existing invitation schema

The initial invitation schema is retained in `api/migrations/0001_initial.sql` and is already applied to Neon. It covers couples, invitations, guests, RSVPs, media, admin users and audit logs.

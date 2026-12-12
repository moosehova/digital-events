# Digital Events

Digital wedding invitations for Zambia: animated envelope and gatefold opening, RSVP, venue maps, countdown and music. A Purple Worth Studios product.

**Live:** https://moosehova.github.io/digital-events/

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Edit content

- Contact details, prices, FAQs: `lib/site-config.ts`
- The six invitation designs and sample couples: `components/invite/themes.ts`
- Couple photos: `public/` (transparent cut-outs work best). Give a design its own photo with `photo: "/designs/royal.webp"`.

## Deploy

Every push to `main` builds and publishes to GitHub Pages (`.github/workflows/deploy.yml`).

### Moving to digitalevents.pwhost.cc

1. In your DNS for `pwhost.cc`, add a **CNAME** record: name `digitalevents`, value `moosehova.github.io`.
2. Add a file `public/CNAME` containing just `digitalevents.pwhost.cc` and push. The workflow then builds for the root path.
3. In the repo: Settings → Pages → Custom domain → `digitalevents.pwhost.cc`, then tick **Enforce HTTPS** once it's available.

## Neon database and API

The project uses a dedicated Neon PostgreSQL project named **PWHOST Weddings**. Its initial schema is in `api/migrations/0001_initial.sql`. The schema covers couples, invitations, guests, RSVPs, media, admin users and audit logs.

The public API is a separate Cloudflare Worker in `api/` so database credentials never enter the static website bundle.

### Required GitHub Actions secrets

Before the API can deploy, add these repository secrets under **Settings → Secrets and variables → Actions**:

- `WEDDINGS_DATABASE_URL`: the pooled Neon connection string for the `pwhost_weddings` database (use the connection string with `sslmode=require`; keep the password private).
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID that owns the Workers deployment.

The existing `CLOUDFLARE_API_TOKEN` secret is also used by the API deployment workflow. Do not commit connection strings or paste them into frontend environment variables.

### API endpoints

- `GET /health`: checks Worker and Neon connectivity.
- `GET /v1/invitations/:slug`: returns a published invitation.
- `POST /v1/invitations/:slug/rsvps`: records a guest RSVP.

The API Worker deploys on pushes to `main` that touch `api/**`. The static website continues to deploy through the existing site workflow. The RSVP form and invitation editor still need to be wired to these endpoints before accepting real guest responses.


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

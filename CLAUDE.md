# Digital Events: project notes for Claude Code

Digital wedding invitation platform for Zambia (digitalevents.pwhost.cc), a Purple Worth Studios product.
Owner: Musole. Contact on the site: digitalevents@pwhost.cc · WhatsApp +260 776 939 468.

## Stack
Next.js 15 (App Router, `output: "export"` static site) · React 19 · Tailwind CSS v4 · TypeScript · GSAP 3.15 (SplitText, ScrollTrigger, DrawSVG, Physics2D) · lucide-react.

## Layout
- `app/page.tsx`: landing page (sections in order).
- `components/ui/orbit-cards-hero.tsx`: desktop 3D hero (1440px stage scaled to width; couple cut-out inside a rotating ring; realistic phone with live countdown).
- `components/sections/*`: mobile hero, features, how it works, designs gallery, pricing, FAQ, contact, footer.
- `components/invite/*`: the invitation product.
  - `themes.ts`: six designs (Royal Plum, Classic Ivory, Emerald Night, Chitenge Bold, Blush Romance, Garden Sage) + sample couples. Per-design photo via `photo`.
  - `invite-screen.tsx`: the scrolling invitation (hero, date, countdown, venues + map links, timeline, dress code, gifts, RSVP). GSAP entrance/scroll animations only when `interactive`.
  - `opening.tsx`: GSAP opening: envelope → wax seal cracks → flap → gatefold card rises → doors open (venue details on inner doors) → particle burst → names reveal.
  - `invite-modal.tsx`: preview dialog (opening, then invite in a phone frame on desktop / full screen on mobile, music bar, "Use this design").
  - `music.ts`: Web Audio music box (Pachelbel Canon in D), starts on the envelope tap.
  - `decor.tsx`, `phone.tsx`, `use-countdown.ts`.
- `lib/site-config.ts`: contact details, prices (sample: K350 / K750 / K1,500, owner to confirm), FAQs.
- `lib/asset.ts`: prefix for files in /public (base path on GitHub Pages).

## Rules
- These are DIGITAL invitations: no paper grain, stationery mockups or card stacks in the product UI. The envelope/gatefold is only the opening animation.
- Colours: plum #5b2160, ink #2d1431, blush bg #f8f0ec, muted #8e7a80. Fonts: Cormorant Garamond + Manrope (designs also use Cinzel, Great Vibes, Playfair Display, DM Serif Display), loaded via @import in the hero CSS.
- Don't invent testimonials or customer numbers.
- Keep thumbnails non-interactive (`ScaledScreen`); never nest buttons inside the gallery's clickable phone (it contains RSVP buttons).

## Deploy
Cloudflare Workers static assets (not GitHub Pages). `wrangler.jsonc` points `assets.directory` at `out/` (the static export, no SSR/OpenNext — this site has no server code).
- Manual deploy: `npm run deploy` (runs `next build` then `wrangler deploy`).
- Live at https://digital-events.moosehova.workers.dev, account moosehova@gmail.com (`cf`/`wrangler` are both logged in).
- `.github/workflows/deploy.yml` redeploys on every push to `main` via `cloudflare/wrangler-action`, using the `CLOUDFLARE_API_TOKEN` repo secret.
- Custom domain: once `digitalevents.pwhost.cc` is ready, add a Worker route / custom domain for it in the Cloudflare dashboard (Workers & Pages → digital-events → Settings → Domains & Routes) and point DNS there — no `public/CNAME` needed (that was the GitHub Pages mechanism).
- `cloudflare.config.ts` and `open-next.config.ts` were auto-scaffolded by a `cf build` run and are unused/disabled (`.disabled` suffix) — this is a pure static export, not an OpenNext SSR Worker. Safe to delete if confirmed unneeded.

## Status / next steps
1. ~~Create GitHub repo, push `main`~~ — done: https://github.com/moosehova/digital-events, deployed to Cloudflare.
2. Switch to the custom domain (`digitalevents.pwhost.cc`) once DNS is set — see Deploy section above.
3. Owner is sourcing a couple photo per design (transparent cut-outs) → `public/designs/<id>.webp`.
4. RSVP is preview-only. Next: backend to save RSVPs and a guest-list view per couple.
5. Idea: HyperFrames (HTML → MP4) video version of each couple's opening for WhatsApp status.

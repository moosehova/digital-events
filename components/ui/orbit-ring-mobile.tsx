"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// Mobile-sized version of the orbiting ring of cards from orbit-cards-hero.tsx.
// Same 3D-cylinder technique (panels cut into thin strips placed around a ring,
// tilted and seen from below), but sized and spaced for a ~340px phone-width
// stage instead of being a 1440px desktop design scaled down (which shrinks
// text and tap targets below readable size on a phone).

const CSS = `
.mor{position:relative;width:100%;aspect-ratio:1/1;perspective:700px;perspective-origin:50% 72%}
.mor .world{position:absolute;inset:0;transform-style:preserve-3d}
.mor .halo{position:absolute;left:50%;bottom:0;width:88%;aspect-ratio:1/1;translate:-50% 14%;border-radius:50%;background:radial-gradient(circle,rgba(255,250,248,.95) 0%,rgba(245,217,224,.7) 42%,rgba(245,217,224,0) 70%)}
.mor .couple{position:absolute;left:50%;bottom:0;width:80%;translate:-50% 0;max-width:none;filter:drop-shadow(0 18px 24px rgba(91,33,96,.22))}
.mor .ground{position:absolute;left:50%;bottom:0;width:70%;height:14px;translate:-50% 50%;border-radius:50%;background:radial-gradient(ellipse,rgba(91,33,96,.28) 0%,rgba(91,33,96,0) 72%)}
.mor .ringwrap{position:absolute;left:50%;bottom:58%;width:0;height:0;transform-style:preserve-3d}
/* Small, to one side — flat 2D overlay outside the ring's 3D/perspective context so it isn't magnified or displaced by it. */
.mor .phone-slot{position:absolute;z-index:5;left:86%;bottom:-9%;width:24%;translate:-50% 0;transform:rotate(8deg);filter:drop-shadow(0 14px 18px rgba(45,20,49,.4))}
.mor .orb{position:absolute;left:0;top:0;transform-style:preserve-3d;transform:rotateX(14deg) rotateZ(-2deg)}
.mor .spin,.mor .pnl{position:absolute;left:0;top:0;transform-style:preserve-3d}
.mor .path{position:absolute;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(91,33,96,.15);clip-path:inset(0 0 50% 0)}
.mor .st{position:absolute;overflow:hidden}
.mor .pn{position:absolute;left:0;top:0;border-radius:13px;overflow:hidden}
.mor .pn.glass{background:linear-gradient(170deg,rgba(255,253,251,.55),rgba(251,241,238,.55));backdrop-filter:blur(10px) saturate(160%);-webkit-backdrop-filter:blur(10px) saturate(160%);box-shadow:0 0 0 1px rgba(255,255,255,.5),inset 0 1px 0 rgba(255,255,255,.7),0 14px 24px -14px rgba(91,33,96,.38)}
.mor .pn.inv{background:linear-gradient(135deg,rgba(91,33,96,.6),rgba(58,20,64,.6));backdrop-filter:blur(10px) saturate(160%);-webkit-backdrop-filter:blur(10px) saturate(160%);box-shadow:0 0 0 1px rgba(255,255,255,.12),0 14px 24px -14px rgba(91,33,96,.38)}
.mor .pn .fr{position:absolute;inset:5px;border:1px solid rgba(214,180,120,.75);border-radius:9px}
.mor .pn em{position:absolute;left:0;right:0;text-align:center;font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:600;font-size:14px;line-height:15px;background:linear-gradient(100deg,#b8893f,#f7e3a8 38%,#c9a157 58%,#f6dfa4 80%,#b8893f);-webkit-background-clip:text;background-clip:text;color:transparent}
.mor .pn u{position:absolute;left:0;right:0;text-align:center;text-decoration:none;font-size:7px;font-weight:600;letter-spacing:.2em;color:#d6b478}
.mor .pn i{position:absolute;left:14px;top:50%;width:26px;height:26px;margin-top:-13px;border-radius:50%;display:grid;place-items:center}
.mor .pn i svg{width:13px;height:13px}
.mor .pn b{position:absolute;left:46px;font-family:"Cormorant Garamond",Georgia,serif;font-size:15px;font-weight:600;letter-spacing:-.01em;color:#2d1431;line-height:16px}
.mor .pn small{position:absolute;left:46px;font-size:9.5px;color:#8e7a80;white-space:nowrap}
.mor .ic-g{background:linear-gradient(150deg,#f6b6c6,#d9748f)}.mor .ic-p{background:linear-gradient(150deg,#b377b8,#6d2a73)}.mor .ic-o{background:linear-gradient(150deg,#ecd29f,#c39552)}
@keyframes mor-head{from{opacity:0;transform:translateY(30px) scale(.94);filter:blur(10px)}to{opacity:1;transform:none;filter:none}}
@keyframes mor-ringin{from{transform:translateY(26px) scale(.78)}to{transform:none}}
@keyframes mor-phonein{from{opacity:0;transform:rotate(12deg) translateY(26px) scale(.86);filter:blur(8px)}to{opacity:1;transform:rotate(8deg);filter:none}}
@keyframes mor-facein{from{opacity:0}to{opacity:1}}
.mor .couple,.mor .halo{animation:mor-head 1.2s cubic-bezier(.2,.8,.2,1) .2s both}
.mor .ringwrap{animation:mor-ringin 1.4s cubic-bezier(.2,.8,.2,1) .45s both}
.mor .phone-slot{animation:mor-phonein 1.2s cubic-bezier(.2,.8,.2,1) .55s both}
.mor .st,.mor .path{animation:mor-facein 1s ease .6s both}
`;

const ic = (d: string) => '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
const ICONS: Record<string, string> = {
  "ic-g": ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  "ic-p": ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  "ic-o": ic('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
};

type Panel = [angle: number, arc: number, y: number, height: number, kind: "card" | "inv", extra: any];

// Six panels around the ring (60° apart) — denser than four, so there's always
// more than one card in view instead of long edge-on gaps between them.
const PANELS: Panel[] = [
  [0, 58, -10, 84, "card", ["ic-g", "Invite", "Beautifully told."]],
  [60, 50, 16, 68, "inv", ["Chanda & Mwila", "14 · 02 · 2027"]],
  [120, 58, -6, 84, "card", ["ic-p", "RSVP", "One tap to reply."]],
  [180, 50, 14, 68, "inv", ["Thandiwe & Kunda", "SAVE THE DATE"]],
  [240, 58, -8, 84, "card", ["ic-o", "Venue", "Maps built in."]],
  [300, 50, 12, 68, "card", ["ic-g", "Gifts", "Mobile money wishlist."]],
];

function inner(k: Panel[4], x: any, W: string, H: number) {
  if (k === "card")
    return '<div class="pn glass" style="width:' + W + 'px;height:' + H + 'px"><i class="' + x[0] + '">' + (ICONS[x[0]] || "") + '</i><b style="top:' + (H / 2 - 13) + 'px">' + x[1] + '</b><small style="top:' + (H / 2 + 8) + 'px">' + x[2] + '</small></div>';
  return '<div class="pn inv" style="width:' + W + 'px;height:' + H + 'px"><span class="fr"></span><em style="top:' + (H / 2 - 11) + 'px">' + x[0] + '</em><u style="top:' + (H / 2 + 6) + 'px">' + x[1] + '</u></div>';
}

export function OrbitRingMobile({
  heroImage,
  heroImageAlt,
  ringSeconds = 34,
  phone,
}: {
  heroImage: string;
  heroImageAlt: string;
  ringSeconds?: number;
  /** Rendered centered over the couple, in front of the ring. */
  phone?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const rootEl = root.current!, spin = spinRef.current!;
    // Deliberately keeps spinning even with prefers-reduced-motion: reduce — this ring IS
    // the hero's main visual, so freezing it on that setting made it look broken, not calm.
    const still = navigator.webdriver || /[?&]still/.test(location.search);
    const R = 148, MAXSTEP = 3.6, SPEED = 360 / ringSeconds, rad = Math.PI / 180;
    spin.innerHTML = "";
    spin.parentElement!.querySelector(".path")?.remove();
    const path = document.createElement("div");
    path.className = "path";
    path.style.cssText = "width:" + 2 * (R + 2) + "px;height:" + 2 * (R + 2) + "px;left:" + -(R + 2) + "px;top:" + -(R + 2) + "px;transform:translateY(-18px) rotateX(90deg)";
    spin.parentElement!.insertBefore(path, spin);
    const panels = PANELS.map((p) => {
      const [phi, arc, y, H, k, extra] = p;
      const n = Math.ceil(arc / MAXSTEP), d = arc / n, W = R * arc * rad, slice = W / n, chord = 2 * R * Math.sin((d * rad) / 2) + 1;
      const el = document.createElement("div");
      el.className = "pnl";
      let html = "";
      for (let i = 0; i < n; i++) {
        const a = phi - arc / 2 + d * (i + 0.5);
        html += '<div class="st" style="width:' + chord.toFixed(2) + "px;height:" + H + "px;left:" + (-chord / 2).toFixed(2) + "px;top:" + (y - H / 2) + "px;transform:rotateY(" + a.toFixed(3) + "deg) translateZ(" + (R * Math.cos((d * rad) / 2)).toFixed(2) + 'px)"><div style="position:absolute;top:0;left:' + (-(i * slice) - (chord - slice) / 2).toFixed(2) + 'px">' + inner(k, extra, W.toFixed(1), H) + "</div></div>";
      }
      el.innerHTML = html;
      spin.appendChild(el);
      return { el, phi };
    });
    const place = (a: number) => {
      spin.style.transform = "rotateY(" + a.toFixed(2) + "deg)";
    };
    place(0);
    if (still) return () => path.remove();
    let raf = 0;
    const t0 = performance.now();
    const f = (now: number) => {
      place(((now - t0) / 1000) * SPEED);
      raf = requestAnimationFrame(f);
    };
    f(t0);
    return () => {
      cancelAnimationFrame(raf);
      path.remove();
    };
  }, [ringSeconds]);

  return (
    <div ref={root} className="mor">
      <style>{CSS}</style>
      <div className="world">
        <span className="halo" />
        <span className="ground" />
        <img className="couple" src={heroImage} alt={heroImageAlt} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
        <div className="ringwrap">
          <div className="orb">
            <div className="spin" ref={spinRef} />
          </div>
        </div>
      </div>
      {phone && <div className="phone-slot">{phone}</div>}
    </div>
  );
}

export default OrbitRingMobile;

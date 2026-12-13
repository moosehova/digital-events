"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { asset } from "@/lib/asset";

// Digital Events hero: a slowly turning ring of wedding cards around a centre image.
// Fonts: Cormorant Garamond + Manrope (Google Fonts, SIL OFL).

// Put your cut-out couple photo (transparent PNG/WebP) in /public and pass its path.
const HERO_IMG = asset("/couple.webp");

// The design is a fixed 1440x981 stage; it is scaled to the section's width.
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Manrope:wght@400;500;600&family=Cinzel:wght@500;600&family=Great+Vibes&family=Playfair+Display:ital,wght@1,500&family=DM+Serif+Display&display=swap');
:where(.oh *){box-sizing:border-box;margin:0;padding:0}
.oh{position:relative;width:100%;height:calc(981px * var(--oh-s,1));overflow:hidden;background:radial-gradient(1100px 640px at 50% 82%,#f5d9e0 0%,rgba(245,217,224,0) 62%),#f8f0ec}
.oh .oh-stage{position:absolute;left:0;top:0;width:1440px;height:981px;transform:scale(var(--oh-s,1));transform-origin:0 0;font-family:"Manrope",system-ui,sans-serif;color:#2d1431;-webkit-font-smoothing:antialiased;line-height:normal;letter-spacing:normal;text-align:left;font-weight:400}
.oh a{color:inherit;text-decoration:none}
.oh .abs{position:absolute}
.oh .serif{font-family:"Cormorant Garamond",Georgia,serif}

/* nav */
.oh .logo{left:84px;top:27px;display:flex;align-items:center;gap:10px;font-family:"Cormorant Garamond",Georgia,serif;font-size:27px;font-weight:600;letter-spacing:-.01em;line-height:34px;color:#2d1431}
.oh .logo svg{width:31px;height:21px;color:#5b2160}
.oh .menu{left:50%;transform:translateX(-50%);top:26px;height:40px;border-radius:20px;background:rgba(255,250,248,.75);backdrop-filter:blur(8px);box-shadow:inset 0 0 0 1px #ecd6db;display:flex;align-items:center;gap:2px;padding:0 4px}
.oh .menu a{height:32px;padding:0 15px;border-radius:16px;display:grid;place-items:center;font-size:13.5px;font-weight:500;color:#4a2a4e;white-space:nowrap;transition:background .25s,color .25s}
.oh .menu a:hover{background:#f3e2e6}
.oh .menu a.on{background:#5b2160;color:#fff}
.oh .navRight{right:84px;top:26px;display:flex;align-items:center;gap:16px}
.oh .signin{padding:0 4px;height:40px;display:flex;align-items:center;font-size:13.5px;font-weight:600;color:#4a2a4e;white-space:nowrap;transition:color .25s}
.oh .signin:hover{color:#5b2160}
.oh .app{padding:0 18px;height:40px;border-radius:20px;background:#fffaf8;color:#5b2160;box-shadow:inset 0 0 0 1.5px #5b2160;display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;white-space:nowrap;transition:background .25s,color .25s}
.oh .app:hover{background:#5b2160;color:#fff}
.oh .app svg,.oh .btn svg{width:13px;height:13px;transition:transform .3s cubic-bezier(.3,1.4,.5,1)}
.oh .app:hover svg{transform:translate(2px,-2px)}

/* headline */
.oh .flourish{left:640px;top:100px;width:160px;height:18px;color:#c98aa0}
.oh .h1{left:0;right:0;top:128px;text-align:center;font-family:"Cormorant Garamond",Georgia,serif;color:#2d1431}
.oh .h1 .l1{display:block;font-weight:500;font-size:106px;line-height:88px;letter-spacing:-.025em}
.oh .h1 .l2{display:block;font-style:italic;font-weight:500;font-size:106px;line-height:96px;letter-spacing:-.02em;color:#5b2160}
.oh .sub{left:0;right:0;top:330px;text-align:center;font-size:16.5px;line-height:24px;color:#8e7a80}
.oh .btn{top:400px;height:50px;border-radius:25px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:15px;font-weight:600;cursor:pointer}
.oh .go{left:534px;width:192px;background:#5b2160;color:#fff;box-shadow:0 14px 28px -14px rgba(91,33,96,.75)}
.oh .go:hover svg{transform:translateX(3px)}
.oh .watch{left:740px;width:166px;background:#fffaf8;color:#2d1431;box-shadow:inset 0 0 0 1px #ecd6db,0 8px 20px -14px rgba(91,33,96,.3)}
.oh .watch i{width:24px;height:24px;border-radius:50%;background:#f3d9df;display:grid;place-items:center;color:#5b2160}
.oh .watch i svg{width:13px;height:13px}

/* centre: the image in its ring of cards */
.oh .scene{left:0;top:0;width:1440px;height:981px;perspective:1980px;perspective-origin:907px 747px;pointer-events:none}
.oh .world{position:absolute;inset:0;transform-style:preserve-3d}
.oh .halo{position:absolute;left:479px;top:488px;width:500px;height:500px;border-radius:50%;background:radial-gradient(circle,rgba(255,250,248,.95) 0%,rgba(245,217,224,.7) 42%,rgba(245,217,224,0) 70%);transform:translateZ(-1px)}
.oh .couple{position:absolute;left:452px;top:466px;width:548px;height:auto;max-width:none;transform:translateZ(0);filter:drop-shadow(0 30px 40px rgba(91,33,96,.22))}
.oh .ringwrap{position:absolute;left:729px;top:689px;width:0;height:0;transform-style:preserve-3d}
.oh .orb{position:absolute;left:0;top:0;transform-style:preserve-3d;transform:rotateX(15.7deg) rotateZ(-2.8deg)}
.oh .spin,.oh .pnl{position:absolute;left:0;top:0;transform-style:preserve-3d}
.oh .path{position:absolute;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(91,33,96,.2);clip-path:inset(0 0 50% 0)}
.oh .st{position:absolute;overflow:hidden;transition:opacity .5s}
.oh .pn{position:absolute;left:0;top:0;border-radius:16px;overflow:hidden}
.oh .pn.glass{background:linear-gradient(100deg,#fbeef1,#fffaf9 42%,#f0dce1);box-shadow:inset 0 0 0 1px #fff,inset 0 -14px 24px rgba(91,33,96,.05)}
.oh .pn.drk{background:linear-gradient(90deg,#3a1440,#8a4a8e 65%,#e7c4cf)}
.oh .pn.inv{background:linear-gradient(135deg,#5b2160,#3a1440)}
.oh .pn.inv.lt{background:linear-gradient(135deg,#fffaf6,#f6e6e0)}
.oh .inv .fr{position:absolute;inset:7px;border:1px solid rgba(214,180,120,.75);border-radius:11px}
.oh .inv em{position:absolute;left:0;right:0;text-align:center;font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:600;font-size:21px;line-height:22px;color:#f7e7cc}
.oh .inv u{position:absolute;left:0;right:0;text-align:center;text-decoration:none;font-size:9px;font-weight:600;letter-spacing:.24em;color:#d6b478}
.oh .inv.lt em{color:#5b2160}.oh .inv.lt u{color:#b8935a}
.oh .pn .ct{position:absolute;inset:0;transition:opacity .35s}
.oh .bk .pn .ct,.oh .bk .pn .fr,.oh .bk .pn em,.oh .bk .pn u{opacity:0}
.oh .bk .pn,.oh .bk .pn.drk,.oh .bk .pn.inv{background:#eedde2!important;box-shadow:none}
.oh .pn i{position:absolute;left:20px;top:50%;width:28px;height:28px;margin-top:-14px;border-radius:50%;display:grid;place-items:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.55)}
.oh .pn i svg{width:14px;height:14px}
.oh .pn b{position:absolute;left:58px;font-family:"Cormorant Garamond",Georgia,serif;font-size:24px;font-weight:600;letter-spacing:-.01em;color:#2d1431;line-height:22px}
.oh .pn small{position:absolute;left:58px;font-size:10.4px;color:#8e7a80;white-space:nowrap}
.oh .ic-g{background:linear-gradient(150deg,#f6b6c6,#d9748f)}.oh .ic-p{background:linear-gradient(150deg,#b377b8,#6d2a73)}.oh .ic-o{background:linear-gradient(150deg,#ecd29f,#c39552)}.oh .ic-b{background:linear-gradient(150deg,#c9dcc0,#86a77a)}.oh .ic-k{background:linear-gradient(150deg,#f9cdd6,#e58fa5)}.oh .ic-t{background:linear-gradient(150deg,#d9c8f0,#9a7fcf)}
.oh .lines{left:0;top:0;width:1440px;height:981px;pointer-events:none;overflow:visible}
.oh .lines path{fill:none;stroke:#e3c4cc;stroke-width:1.1;stroke-dasharray:2 5}
.oh .lines .pulse{stroke:#c97a92;stroke-width:1.6;stroke-linecap:round;stroke-dasharray:26 600;animation:oh-pulse 5.5s cubic-bezier(.45,0,.3,1) 2.6s infinite both}
.oh .lines .pulse.r{animation-delay:4.4s}

/* floating cards */
.oh .card{position:absolute;border-radius:26px;background:#fffaf8;box-shadow:0 0 0 1px rgba(91,33,96,.06),0 24px 44px -24px rgba(91,33,96,.38)}
.oh .cardL{left:110px;top:264px;width:205px;height:200px;transform:rotate(-6deg)}
.oh .cardR{left:1132px;top:362px;width:196px;height:192px;transform:rotate(8deg)}
.oh .card .ic{position:absolute;left:30px;top:30px;width:40px;height:40px;border-radius:50%;background:#f3d9df;color:#5b2160;display:grid;place-items:center;animation:oh-bob 3.2s ease-in-out infinite}
.oh .card .ic svg{width:19px;height:19px}
.oh .card h4{position:absolute;font-family:"Cormorant Garamond",Georgia,serif;font-size:24px;line-height:24px;font-weight:600;letter-spacing:-.01em;color:#2d1431}
.oh .card p{position:absolute;font-size:13.5px;line-height:18px;color:#8e7a80}
.oh .cardL h4{left:31px;top:86px}.oh .cardL p{left:31px;top:140px}
.oh .cardR h4{left:27px;top:84px}.oh .cardR p{left:27px;top:138px}
.oh .rsvp{position:absolute;left:24px;top:30px;display:flex;gap:4px}
.oh .rsvp em{font-style:normal;font-size:10.5px;font-weight:600;padding:5px 8px;border-radius:12px;background:#f5e6ea;color:#7c5a63;animation:oh-pop .6s cubic-bezier(.2,1.4,.4,1) both}
.oh .rsvp em.y{background:#5b2160;color:#fff}
.oh .rsvp em:nth-child(1){animation-delay:1.6s}.oh .rsvp em:nth-child(2){animation-delay:1.72s}.oh .rsvp em:nth-child(3){animation-delay:1.84s}

/* badge */
.oh .badge{left:1262px;top:162px;width:96px;height:96px}
.oh .badge .orb{width:96px;height:96px;animation:oh-spin 24s linear infinite}
.oh .badge text{font-family:"Manrope",sans-serif;font-size:8.8px;font-weight:600;letter-spacing:.22em;fill:#5b2160}
.oh .badge .mid{position:absolute;left:28px;top:34px;width:40px;height:28px;color:#c98aa0}

/* corners */
.oh .tl-line{left:84px;top:731px;width:29px;height:2px;background:#e3c4cc;border-radius:1px}
.oh .trusted{left:84px;top:747px;font-size:15.5px;line-height:21px;color:#8e7a80}
.oh .chips{left:84px;top:806px;display:flex;gap:6px}
.oh .chips span{height:30px;padding:0 12px;border-radius:15px;background:#fffaf8;box-shadow:inset 0 0 0 1px #ecd6db;font-size:12.5px;font-weight:600;color:#5b2160;display:flex;align-items:center;gap:6px;animation:oh-pop .6s cubic-bezier(.2,1.4,.4,1) both}
.oh .chips span::before{content:"";width:6px;height:6px;border-radius:50%;background:#d9748f}
.oh .chips span:nth-child(1){animation-delay:1.4s}.oh .chips span:nth-child(2){animation-delay:1.5s}.oh .chips span:nth-child(3){animation-delay:1.6s}
.oh .br-rings{left:1262px;top:770px;width:34px;height:23px;color:#5b2160}
.oh .br-line{left:1224px;top:814px;width:28px;height:2px;background:#e3c4cc;border-radius:1px}
.oh .calm{left:1262px;top:808px;font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-size:21px;line-height:22px;color:#5b2160}

/* realism: paper grain, layered shadows, glass sheen */
.oh .cardL,.oh .cardR{box-shadow:0 0 0 1px rgba(91,33,96,.05),0 1px 1px rgba(45,20,49,.05),0 6px 12px -4px rgba(45,20,49,.08),0 30px 50px -24px rgba(91,33,96,.42);background:linear-gradient(170deg,#fffdfb,#fbf1ee)}
.oh .cardL::before,.oh .cardR::before{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(160deg,rgba(255,255,255,.9),rgba(255,255,255,0) 30%);pointer-events:none}
.oh .pn.glass::before{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 28%,rgba(255,255,255,.75) 44%,transparent 58%);pointer-events:none}
.oh .inv em{background:linear-gradient(100deg,#b8893f,#f7e3a8 38%,#c9a157 58%,#f6dfa4 80%,#b8893f);-webkit-background-clip:text;background-clip:text;color:transparent!important}
.oh .inv.lt em{background:none;color:#5b2160!important;text-shadow:0 1px 0 rgba(255,255,255,.8)}

/* phone */
.oh .phone{position:absolute;left:905px;top:528px;width:216px;height:444px;border-radius:42px;padding:8px;background:linear-gradient(135deg,#e6dde1,#8f828a 18%,#f6f1f3 42%,#7f727a 72%,#d6ccd1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),0 0 0 1px rgba(45,20,49,.28),0 18px 26px -14px rgba(45,20,49,.45),0 60px 80px -36px rgba(45,20,49,.6);transform:translateZ(420px) rotate(8deg) scale(.8);animation:oh-phone 1.5s cubic-bezier(.2,.8,.2,1) .7s both}
.oh .phone::before{content:"";position:absolute;right:-3px;top:120px;width:3px;height:58px;border-radius:0 2px 2px 0;background:linear-gradient(90deg,#8f828a,#cfc4ca)}
.oh .phone::after{content:"";position:absolute;left:-3px;top:96px;width:3px;height:34px;border-radius:2px 0 0 2px;background:linear-gradient(270deg,#8f828a,#cfc4ca);box-shadow:0 46px 0 #a89aa2}
.oh .scr{position:relative;height:100%;border-radius:34px;overflow:hidden;background:#fffaf8;box-shadow:0 0 0 3px #0d0710}
.oh .scr::after{content:"";position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.22),rgba(255,255,255,0) 34%);pointer-events:none;z-index:5}
.oh .isl{position:absolute;top:9px;left:50%;width:64px;height:19px;margin-left:-32px;border-radius:11px;background:#050205;z-index:6}
.oh .sb{position:absolute;top:10px;left:0;right:0;padding:0 22px;display:flex;justify-content:space-between;font-size:10.5px;font-weight:600;color:#fff;z-index:4}
.oh .phone .top{position:relative;height:222px;background:linear-gradient(160deg,#7a3480,#3a1440);overflow:hidden}
.oh .phone .top img{position:absolute;left:-8%;top:10px;width:116%;max-width:none;height:auto}
.oh .phone .top .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(45,20,49,.35),rgba(45,20,49,0) 30%,rgba(45,20,49,.15) 55%,rgba(45,20,49,.92))}
.oh .phone .top .tx{position:absolute;left:0;right:0;bottom:16px;text-align:center;color:#f7e7cc}
.oh .phone .top u{display:block;text-decoration:none;font-size:7.5px;font-weight:600;letter-spacing:.28em;color:#e5c88f}
.oh .phone .top em{display:block;margin-top:5px;font-family:"Cormorant Garamond",Georgia,serif;font-style:italic;font-weight:600;font-size:27px;line-height:26px;background:linear-gradient(100deg,#d9b56e,#fbecc2 40%,#d8b064 65%,#f8e4ad);-webkit-background-clip:text;background-clip:text;color:transparent}
.oh .phone .top s{display:block;margin-top:6px;text-decoration:none;font-size:8.5px;letter-spacing:.22em;color:#f3dcc0}
.oh .phone .bd{padding:12px 12px 0}
.oh .cd{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;text-align:center}
.oh .cd div{border-radius:9px;background:#f5e6ea;padding:6px 0 5px}
.oh .cd b{display:block;font-family:"Cormorant Garamond",Georgia,serif;font-size:19px;font-weight:600;line-height:18px;color:#5b2160;font-variant-numeric:tabular-nums}
.oh .cd i{display:block;font-style:normal;font-size:7px;letter-spacing:.12em;text-transform:uppercase;color:#8e7a80;margin-top:2px}
.oh .rs{display:flex;gap:5px;margin-top:9px}
.oh .rs span{flex:1;border-radius:14px;padding:7px 0;text-align:center;font-size:9.5px;font-weight:600;background:#f5e6ea;color:#7c5a63}
.oh .rs span:first-child{background:#5b2160;color:#fff;box-shadow:0 6px 12px -6px rgba(91,33,96,.8)}
.oh .vn{display:flex;align-items:center;gap:7px;margin-top:9px;border-radius:11px;background:#f8f0ec;padding:8px 9px;font-size:9px;line-height:12px;color:#2d1431}
.oh .vn svg{width:13px;height:13px;flex:none;color:#c39552}
.oh .vn span{color:#8e7a80}
.oh .home{position:absolute;bottom:6px;left:50%;width:70px;height:4px;margin-left:-35px;border-radius:2px;background:#2d1431;opacity:.85}

/* petals */
.oh .petal{position:absolute;top:-30px;width:14px;height:18px;color:#eab3c1;opacity:0;animation:oh-petal linear infinite;pointer-events:none}

/* motion */
@keyframes oh-rise{from{opacity:0;translate:0 18px;filter:blur(12px)}to{opacity:1;translate:0 0;filter:blur(0)}}
@keyframes oh-drop{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:none}}
@keyframes oh-dropc{from{opacity:0;transform:translate(-50%,-12px)}to{opacity:1;transform:translateX(-50%)}}
@keyframes oh-head{from{opacity:0;transform:translateY(70px) scale(.96);filter:blur(14px)}to{opacity:1;transform:none;filter:none}}
@keyframes oh-popL{from{opacity:0;transform:rotate(-16deg) translate(-30px,20px) scale(.86);filter:blur(8px)}to{opacity:1;transform:rotate(-6deg);filter:none}}
@keyframes oh-popR{from{opacity:0;transform:rotate(18deg) translate(30px,20px) scale(.86);filter:blur(8px)}to{opacity:1;transform:rotate(8deg);filter:none}}
@keyframes oh-floatA{0%,100%{translate:0 0;rotate:0deg}50%{translate:0 -9px;rotate:-1.2deg}}
@keyframes oh-floatB{0%,100%{translate:0 0;rotate:0deg}50%{translate:0 -8px;rotate:1.4deg}}
@keyframes oh-draw{from{opacity:0}to{opacity:1}}
@keyframes oh-pulse{0%{stroke-dashoffset:26;opacity:0}8%{opacity:1}55%{opacity:1}70%,100%{stroke-dashoffset:-330;opacity:0}}
@keyframes oh-spin{to{transform:rotate(360deg)}}
@keyframes oh-beat{0%,100%{transform:scale(1)}50%{transform:scale(.86)}}
@keyframes oh-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes oh-pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@keyframes oh-ringin{from{transform:translateY(60px) scale(.72)}to{transform:none}}
@keyframes oh-phone{from{opacity:0;transform:translateZ(420px) translateY(80px) rotate(14deg) scale(.8);filter:blur(10px)}to{opacity:1;transform:translateZ(420px) rotate(8deg) scale(.8);filter:none}}
@keyframes oh-facein{from{opacity:0}to{opacity:1}}
@keyframes oh-petal{0%{opacity:0;transform:translate(0,0) rotate(0)}10%{opacity:.75}85%{opacity:.6}100%{opacity:0;transform:translate(90px,1040px) rotate(420deg)}}

.oh .in-nav{animation:oh-drop .8s cubic-bezier(.2,.8,.2,1) .1s both}
.oh .menu.in-nav{animation-name:oh-dropc}
.oh .flourish{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) .15s both}
.oh .h1 .l1{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) .25s both}
.oh .h1 .l2{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) .42s both}
.oh .sub{animation:oh-rise .9s cubic-bezier(.2,.8,.2,1) .62s both}
.oh .go{animation:oh-rise .8s cubic-bezier(.2,.8,.2,1) .78s both}
.oh .watch{animation:oh-rise .8s cubic-bezier(.2,.8,.2,1) .86s both}
.oh .couple,.oh .halo{animation:oh-head 1.5s cubic-bezier(.2,.8,.2,1) .45s both}
.oh .ringwrap{animation:oh-ringin 1.8s cubic-bezier(.2,.8,.2,1) .7s both}
.oh .st,.oh .path{animation:oh-facein 1.2s ease .9s both}
.oh .cardL{animation:oh-popL 1.1s cubic-bezier(.2,1.25,.35,1) 1.05s both}
.oh .cardR{animation:oh-popR 1.1s cubic-bezier(.2,1.25,.35,1) 1.2s both}
.oh .cardL .float{animation:oh-floatA 6s ease-in-out 2.2s infinite}
.oh .cardR .float{animation:oh-floatB 6.8s ease-in-out 2.6s infinite}
.oh .float{position:absolute;inset:0;border-radius:inherit}
.oh .lines .base{animation:oh-draw 1.3s ease 1.5s both}
.oh .badge{animation:oh-pop .9s cubic-bezier(.2,1.3,.4,1) 1s both}
.oh .badge .mid,.oh .br-rings{animation:oh-beat 2.6s ease-in-out 2s infinite}
.oh .corner{animation:oh-rise 1s cubic-bezier(.2,.8,.2,1) 1.25s both}

/* screenshots, ?still and reduced motion: show the settled design */
.oh.still *,.oh.still *::before{animation:none!important}
.oh.still .lines .pulse,.oh.still .petal{display:none}
@media (prefers-reduced-motion:reduce){.oh *,.oh *::before{animation:none!important}.oh .lines .pulse,.oh .petal{display:none}}
`;

const ic = (d: string) => '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
const ICONS: Record<string, string> = {
  "ic-g": ic('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  "ic-p": ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  "ic-o": ic('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  "ic-b": ic('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'),
  "ic-k": ic('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>'),
  "ic-t": ic('<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 13h18M12 9v12M12 9C10 5 6.5 5.5 7 8c.3 1.2 2.5 1 5 1zm0 0c2-4 5.5-3.5 5-1-.3 1.2-2.5 1-5 1z"/>'),
};

type Panel = [number, number, number, number, string, any?];
// [angle, arc, y, height, kind, extra]
const P: Panel[] = [[-18.1,33.5,-34.3,84.2,'card',['ic-g','Invite','Your story, beautifully told.']],
  [-4.9,29.2,102,74.5,'card',['ic-p','RSVP','Guests reply in one tap.']],
  [47.3,38.9,43.6,74.1,'card',['ic-o','Venue','Maps & directions built in.']],
  [-41.5,29.6,86.4,89.7,'inv',['Chanda &amp; Mwila','14 · 02 · 2027']],[44.3,29,157.6,75.6,'inv',['Thandiwe &amp; Kunda','SAVE THE DATE',1]],
  [-103.8,24,-30,92,'card',['ic-b','Countdown','Every second to “I do”.']],[112.6,20.8,-22,90,'drk'],[-105.2,21,90.9,73,'inv',['M &amp; J','06 · 06 · 2027',1]],
  [-127.3,16,72.5,78,'glass'],[115.5,25,120,70,'card',['ic-k','Gallery','Share the memories.']],[150,22,-30,92,'card',['ic-t','Gifts','Mobile money wishlist.']],
  [178,26,70,84,'inv',['Natasha &amp; Bwalya','21 · 03 · 2027']],[-150,22,-25,100,'glass'],[-175,18,150,50,'glass']];

function inner(k: string, x: any, W: string, H: number) {
  if (k === 'card') return '<div class="pn glass" style="width:' + W + 'px;height:' + H + 'px"><div class="ct"><i class="' + x[0] + '">' + (ICONS[x[0]] || '') + '</i><b style="top:' + (H / 2 - 21) + 'px">' + x[1] + '</b><small style="top:' + (H / 2 + 5) + 'px">' + x[2] + '</small></div></div>';
  if (k === 'inv') return '<div class="pn inv' + (x[2] ? ' lt' : '') + '" style="width:' + W + 'px;height:' + H + 'px"><span class="fr"></span><em style="top:' + (H / 2 - 17) + 'px">' + x[0] + '</em><u style="top:' + (H / 2 + 9) + 'px">' + x[1] + '</u></div>';
  return '<div class="pn ' + k + '" style="width:' + W + 'px;height:' + H + 'px"></div>';
}

function countdown(to: string) {
  const ms = Math.max(0, new Date(to).getTime() - Date.now());
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
  return [String(d), String(h).padStart(2, "0"), String(m).padStart(2, "0"), String(s).padStart(2, "0")];
}

const Rings = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 31 21" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="10.5" r="8" /><circle cx="20" cy="10.5" r="8" /></svg>
);
const Envelope = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
);
const PETALS = [[120, 0, 15], [330, 4, 19], [610, 9, 17], [860, 2, 21], [1010, 7, 16], [1190, 12, 20], [1380, 5, 18], [470, 14, 22]];

const Arrow = ({ d }: { d: string }) => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export interface OrbitHeroProps {
  brand?: string;
  titleLine1?: string;
  titleLine2?: string;
  /** Use "\n" for the line break. */
  subtitle?: string;
  primaryCta?: string;
  secondaryCta?: string;
  /** Seconds for one full turn of the card ring. */
  ringSeconds?: number;
  /** Labels for the six glass cards on the ring, in order. */
  panelLabels?: { title: string; text: string }[];
  navLinks?: { label: string; href: string }[];
  activeNav?: number;
  appCta?: string;
  appHref?: string;
  signInCta?: string;
  signInHref?: string;
  primaryHref?: string;
  secondaryHref?: string;
  /** Cut-out photo (transparent background) standing inside the ring. */
  heroImage?: string;
  heroImageAlt?: string;
  /** Sample invite shown on the phone. */
  phoneCouple?: string;
  phoneDate?: string;
  phoneVenue?: string;
  /** ISO date the phone countdown ticks to. */
  countdownTo?: string;
  /** Use "\n" for line breaks in the four texts below. */
  leftCard?: { title: string; text: string };
  rightCard?: { title: string; text: string };
  badgeText?: string;
  trustText?: string;
  cornerText?: string;
  shareChips?: string[];
  rsvpChips?: string[];
  className?: string;
}

const lines = (s: string) => s.split("\n").map((l, i) => (<span key={i}>{i > 0 && <br />}{l}</span>));

export function OrbitHero({
  brand = "Digital Events",
  titleLine1 = "An invitation,",
  titleLine2 = "beautifully yours.",
  subtitle = "Create your digital wedding invitation, share it with guests, and manage\nRSVPs — all in one place, shared on WhatsApp in seconds.",
  primaryCta = "Create your card",
  secondaryCta = "See a sample",
  ringSeconds = 46,
  panelLabels,
  navLinks = [
    { label: "Wedding cards", href: "#cards" },
    { label: "How it works", href: "#how" },
    { label: "Designs", href: "#designs" },
    { label: "Pricing", href: "#pricing" },
  ],
  activeNav = 0,
  appCta = "Create your wedding",
  appHref = "/register",
  signInCta = "Sign in",
  signInHref = "/login",
  primaryHref = "#create",
  secondaryHref = "#sample",
  heroImage = HERO_IMG,
  heroImageAlt = "A groom kissing his smiling bride on the cheek",
  phoneCouple = "Chanda & Mwila",
  phoneDate = "14 · 02 · 2027",
  phoneVenue = "Cathedral of the Holy Cross",
  countdownTo = "2027-02-14T10:00:00+02:00",
  leftCard = { title: "Invites that\nfeel personal.", text: "Your photos, your\nstory, your style." },
  rightCard = { title: "RSVPs, sorted\nautomatically.", text: "Track every guest\nin one place." },
  badgeText = "SAVE THE DATE • SAVE THE DATE •",
  trustText = "One link for every guest —\nopens on any phone.",
  cornerText = "Less printing.\nMore celebrating.",
  shareChips = ["WhatsApp", "SMS", "Email"],
  rsvpChips = ["Attending", "Maybe", "Can't"],
  className,
}: OrbitHeroProps) {
  const root = useRef<HTMLElement>(null);
  // Starts blank so server and browser render the same, then ticks every second.
  const [left, setLeft] = useState(["--", "--", "--", "--"]);
  useEffect(() => {
    setLeft(countdown(countdownTo));
    const t = setInterval(() => setLeft(countdown(countdownTo)), 1000);
    return () => clearInterval(t);
  }, [countdownTo]);
  const spinRef = useRef<HTMLDivElement>(null);

  // Scale the 1440px stage to the section's width.
  useLayoutEffect(() => {
    const el = root.current!;
    const ro = new ResizeObserver(([e]) => el.style.setProperty("--oh-s", String(e.contentRect.width / 1440)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // A ring of curved glass panels around the head. Each panel is cut into thin vertical strips placed on a
  // cylinder (R), so it bends. The ring is tilted (pitch/roll on .orb) and seen from below.
  useLayoutEffect(() => {
    const rootEl = root.current!, spin = spinRef.current!;
    if (navigator.webdriver || /[?&]still/.test(location.search)) rootEl.classList.add("still");
    const R = 339, MAXSTEP = 3.4, SPEED = 360 / ringSeconds;
    spin.innerHTML = "";
    spin.parentNode!.querySelector(".path")?.remove();
    const path = document.createElement("div"); path.className = "path";
    path.style.cssText = "width:" + 2 * (R + 3) + "px;height:" + 2 * (R + 3) + "px;left:" + -(R + 3) + "px;top:" + -(R + 3) + "px;transform:translateY(-52px) rotateX(90deg)";
    spin.parentNode!.insertBefore(path, spin);
    let ci = 0;
    const panels = P.map((p) => {
      if (p[4] === "card" && panelLabels && panelLabels[ci]) { const l = panelLabels[ci]; p = [p[0], p[1], p[2], p[3], p[4], [p[5][0], l.title, l.text, p[5][3]]]; }
      if (p[4] === "card") ci++;
      const phi = p[0], arc = p[1], y = p[2], H = p[3], k = p[4], n = Math.ceil(arc / MAXSTEP), d = arc / n, rad = Math.PI / 180,
        W = R * arc * rad, slice = W / n, chord = 2 * R * Math.sin(d * rad / 2) + 1.2, el = document.createElement("div");
      let html = "";
      el.className = "pnl";
      for (let i = 0; i < n; i++) {
        const a = phi - arc / 2 + d * (i + .5);
        html += '<div class="st" style="width:' + chord.toFixed(2) + 'px;height:' + H + 'px;left:' + (-chord / 2).toFixed(2) + 'px;top:' + (y - H / 2) + 'px;transform:rotateY(' + a.toFixed(3) + 'deg) translateZ(' + (R * Math.cos(d * rad / 2)).toFixed(2) + 'px)"><div style="position:absolute;top:0;left:' + (-(i * slice) - (chord - slice) / 2).toFixed(2) + 'px">' + inner(k, p[5], W.toFixed(1), H) + '</div></div>';
      }
      el.innerHTML = html; spin.appendChild(el);
      return { el, phi, back: null as boolean | null };
    });
    const place = (a: number) => {
      spin.style.transform = "rotateY(" + a.toFixed(2) + "deg)";
      panels.forEach((p) => { const b = Math.cos((p.phi + a) * Math.PI / 180) < 0.02; if (b !== p.back) { p.back = b; p.el.classList.toggle("bk", b); } });
    };
    place(0);
    if (rootEl.classList.contains("still")) return () => path.remove();
    let raf = 0;
    const t0 = performance.now();
    const f = (now: number) => { place((now - t0) / 1000 * SPEED); raf = requestAnimationFrame(f); };
    f(t0);
    return () => { cancelAnimationFrame(raf); path.remove(); };
  }, [ringSeconds, JSON.stringify(panelLabels)]);

  const sub = subtitle.split("\n");
  return (
    <section ref={root} className={"oh" + (className ? " " + className : "")}>
      <style>{CSS}</style>
        {/* petals behind everything */}
      <div className="oh-stage">
        {PETALS.map(([x, d, s], i) => (<svg key={i} className="petal" viewBox="0 0 14 18" style={{ left: x, animationDelay: d + "s", animationDuration: s + "s" }}><path d="M7 0C12 4 14 10 7 18 0 10 2 4 7 0z" fill="currentColor" /></svg>))}
        <a className="abs logo in-nav" href="/"><Rings className="" />{brand}</a>
        <nav className="abs menu in-nav">{navLinks.slice(0, 4).map((n, i) => <a key={n.label} href={n.href} className={i === activeNav ? "on" : undefined}>{n.label}</a>)}</nav>
        <div className="abs navRight in-nav">
          <a className="signin" href={signInHref}>{signInCta}</a>
          <a className="app" href={appHref}>{appCta} <Arrow d="M3 9L9 3M4 3h5v5" /></a>
        </div>

        <svg className="abs flourish" viewBox="0 0 160 18" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M4 9h52M104 9h52" /><path d="M80 15s-8-4.5-8-9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4.5-8 9-8 9z" fill="currentColor" stroke="none" /><circle cx="62" cy="9" r="1.6" fill="currentColor" /><circle cx="98" cy="9" r="1.6" fill="currentColor" /></svg>
        <h1 className="abs h1"><span className="l1">{titleLine1}</span><span className="l2">{titleLine2}</span></h1>
        <p className="abs sub">{sub.map((l, i) => (<span key={i}>{i > 0 && <br />}{l}</span>))}</p>
        <a className="abs btn go" href={primaryHref}>{primaryCta} <Arrow d="M1.5 6h9M7 2.5L10.5 6 7 9.5" /></a>
        <a className="abs btn watch" href={secondaryHref}><i><Envelope /></i>{secondaryCta}</a>

        <svg className="abs lines" viewBox="0 0 1440 981">
          <path className="base" style={{ "--len": "240" } as CSSProperties} d="M219 446C219 520 262 598 420 612" />
          <path className="base" style={{ "--len": "230" } as CSSProperties} d="M1216 548C1214 604 1176 646 1016 662" />
          <path className="pulse" d="M219 446C219 520 262 598 420 612" />
          <path className="pulse r" d="M1216 548C1214 604 1176 646 1016 662" />
        </svg>
        <div className="abs scene"><div className="world">
          <span className="halo" />
          <img className="couple" src={heroImage} alt={heroImageAlt} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
          <div className="phone">
            <div className="scr">
              <span className="isl" />
              <div className="sb"><span>9:41</span><span>●●● ▮</span></div>
              <div className="top">
                <img src={heroImage} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                <span className="sh" />
                <div className="tx"><u>SAVE THE DATE</u><em>{phoneCouple}</em><s>{phoneDate}</s></div>
              </div>
              <div className="bd">
                <div className="cd">{left.map((n, k) => (<div key={k}><b>{n}</b><i>{["days", "hrs", "min", "sec"][k]}</i></div>))}</div>
                <div className="rs"><span>Attending</span><span>Maybe</span><span>Can&apos;t</span></div>
                <div className="vn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg><p>{phoneVenue}<br /><span>Tap for directions</span></p></div>
              </div>
              <span className="home" />
            </div>
          </div>
          <div className="ringwrap"><div className="orb"><div className="spin" ref={spinRef} /></div></div>
        </div></div>

        <div className="card cardL"><div className="float card" style={{ position: "absolute", inset: 0, boxShadow: "none", background: "transparent" }}>
          <span className="ic"><Envelope /></span>
          <h4>{lines(leftCard.title)}</h4>
          <p>{lines(leftCard.text)}</p>
        </div></div>
        <div className="card cardR"><div className="float card" style={{ position: "absolute", inset: 0, boxShadow: "none", background: "transparent" }}>
          <span className="rsvp">{rsvpChips.map((t, k) => <em key={t} className={k === 0 ? "y" : undefined}>{t}</em>)}</span>
          <h4>{lines(rightCard.title)}</h4>
          <p>{lines(rightCard.text)}</p>
        </div></div>

        <div className="abs badge">
          <svg className="orb" viewBox="0 0 90 90"><defs><path id="oh-circ" d="M45 45m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" /></defs>
            <text><textPath href="#oh-circ" startOffset="0" textLength="222">{badgeText}</textPath></text></svg>
          <Rings className="mid" />
        </div>

        <span className="abs tl-line corner" />
        <p className="abs trusted corner">{lines(trustText)}</p>
        <div className="abs chips">{shareChips.map((t) => <span key={t}>{t}</span>)}</div>

        <Rings className="abs br-rings" />
        <span className="abs br-line corner" />
        <p className="abs calm corner">{lines(cornerText)}</p>
      </div>
    </section>
  );
}

export default OrbitHero;

import { useId } from "react";
import type { DecorKind } from "./themes";

// Digital illustration layer for the top of each invitation screen (360 x 620 design units).

const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r}C${x + r * 0.15} ${y - r * 0.15} ${x + r * 0.15} ${y - r * 0.15} ${x + r} ${y}C${x + r * 0.15} ${y + r * 0.15} ${x + r * 0.15} ${y + r * 0.15} ${x} ${y + r}C${x - r * 0.15} ${y + r * 0.15} ${x - r * 0.15} ${y + r * 0.15} ${x - r} ${y}C${x - r * 0.15} ${y - r * 0.15} ${x - r * 0.15} ${y - r * 0.15} ${x} ${y - r}Z`;

function Sparkles({ fill, pts }: { fill: string; pts: [number, number, number, number][] }) {
  return (
    <>
      {pts.map(([x, y, r, d], i) => (
        <path key={i} d={star(x, y, r)} fill={fill} className="inv-tw" style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }} />
      ))}
    </>
  );
}

function Sprig({ x, y, rot, flip = 1, c }: { x: number; y: number; rot: number; flip?: number; c: string }) {
  const leaves = [[18, -6, -30], [34, -16, -40], [50, -22, -55], [62, -34, -65], [22, 8, 30], [40, 4, 25], [56, -4, 15]];
  return (
    <g transform={`translate(${x} ${y})`}><g className="inv-sway" style={{ transformOrigin: "0 0", animationDelay: `${(x % 7) * 0.3}s` }}><g transform={`scale(${flip} 1) rotate(${rot})`}>
      <path d="M0 0C24 -4 48 -16 74 -44" fill="none" stroke={c} strokeWidth="1.4" />
      {leaves.map(([lx, ly, r], i) => (
        <ellipse key={i} cx={lx} cy={ly} rx="9" ry="4.2" transform={`rotate(${r} ${lx} ${ly})`} fill={c} opacity={0.55 + (i % 3) * 0.15} />
      ))}
    </g></g></g>
  );
}

export function Decor({ kind }: { kind: DecorKind }) {
  const id = useId().replace(/:/g, "");
  const gold = `url(#g${id})`;
  const defs = (
    <defs>
      <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#b8893f" /><stop offset=".45" stopColor="#f7e3a8" /><stop offset="1" stopColor="#c9a157" />
      </linearGradient>
      <pattern id={`t${id}`} width="24" height="22" patternUnits="userSpaceOnUse">
        <rect width="24" height="22" fill="#127a70" /><path d="M0 22L12 2L24 22Z" fill="#e25d24" /><path d="M6 22L12 12L18 22Z" fill="#f6c955" />
        <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="24 0" dur="2.4s" repeatCount="indefinite" />
      </pattern>
      <pattern id={`d${id}`} width="16" height="10" patternUnits="userSpaceOnUse">
        <rect width="16" height="10" fill="#1d1d1d" /><path d="M8 0L16 5L8 10L0 5Z" fill="#f6c955" />
        <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="-16 0" dur="2.4s" repeatCount="indefinite" />
      </pattern>
    </defs>
  );
  const box = "pointer-events-none absolute inset-x-0 top-0 h-[620px] w-[360px]";

  if (kind === "royal")
    return (
      <>
        <div className="inv-rays pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[conic-gradient(from_180deg_at_50%_-10%,transparent_150deg,rgba(255,226,170,.16)_170deg,transparent_178deg,rgba(255,226,170,.12)_186deg,transparent_200deg)]" />
        <svg className={box} viewBox="0 0 360 620">{defs}
          <rect x="14" y="14" width="332" height="592" rx="24" fill="none" stroke={gold} strokeOpacity=".55" />
          <rect x="20" y="20" width="320" height="580" rx="20" fill="none" stroke={gold} strokeOpacity=".22" />
          <path d="M150 36h60M165 42h30" stroke={gold} strokeLinecap="round" />
          <Sparkles fill="#f7e3a8" pts={[[56, 70, 6, 0], [300, 96, 8, 0.8], [80, 230, 4, 1.6], [292, 250, 5, 2.2], [40, 370, 5, 1.1], [320, 400, 6, 2.8]]} />
          {[[40, 560, 0], [90, 600, 2.5], [150, 580, 5], [210, 610, 1.2], [270, 570, 3.6], [320, 600, 6]].map(([x, y, d], i) => (
            <circle key={i} cx={x} cy={y} r={1.6 + (i % 3) * 0.6} fill="#f7e3a8" className="inv-dust" style={{ animationDelay: `${d}s` }} />
          ))}
        </svg>
      </>
    );
  if (kind === "ivory")
    return (
      <svg className={box} viewBox="0 0 360 620">{defs}
        <rect x="16" y="16" width="328" height="588" fill="none" stroke={gold} strokeOpacity=".7" />
        <rect x="22" y="22" width="316" height="576" fill="none" stroke={gold} strokeOpacity=".35" />
        {[[16, 16, 0], [344, 16, 90], [344, 604, 180], [16, 604, 270]].map(([x, y, r]) => (
          <g key={r} transform={`translate(${x} ${y}) rotate(${r})`} stroke={gold} fill="none" strokeWidth="1.2">
            <path className="inv-draw" d="M14 46C14 26 26 14 46 14" /><path className="inv-draw" d="M24 40C24 30 30 24 40 24" /><circle cx="14" cy="14" r="3" fill="#c9a157" stroke="none" />
          </g>
        ))}
        <path d="M150 52c10-10 20-10 30 0 10-10 20-10 30 0" fill="none" stroke={gold} />
      </svg>
    );
  if (kind === "emerald")
    return (
      <>
        <div className="inv-sheen pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[linear-gradient(115deg,transparent_30%,rgba(255,255,255,.07)_45%,transparent_60%)] bg-[length:250%_100%]" />
        <svg className={box} viewBox="0 0 360 620">{defs}
          <g className="inv-glow" stroke={gold} strokeOpacity=".3">{Array.from({ length: 19 }, (_, i) => { const a = Math.PI * (i / 18); return <line key={i} x1="180" y1="640" x2={180 - Math.cos(a) * 420} y2={640 - Math.sin(a) * 420} />; })}</g>
          {[[14, 14, 1, 1], [346, 14, -1, 1], [14, 606, 1, -1], [346, 606, -1, -1]].map(([x, y, sx, sy], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${sx} ${sy})`} stroke={gold} fill="none">
              <path className="inv-draw" d="M0 64V0H64" /><path className="inv-draw" d="M10 52V10H52" /><path className="inv-draw" d="M20 40V20H40" /><rect x="-3" y="-3" width="6" height="6" fill="#cfae6c" stroke="none" transform="rotate(45)" />
            </g>
          ))}
          <path d="M120 40h120M140 48h80" stroke={gold} /><path d="M180 30l6 10-6 10-6-10z" fill={gold} />
        </svg>
      </>
    );
  if (kind === "chitenge")
    return (
      <svg className={box} viewBox="0 0 360 620">{defs}
        <rect width="360" height="22" fill={`url(#t${id})`} /><rect y="22" width="360" height="10" fill={`url(#d${id})`} />
        <rect y="32" width="360" height="3" fill="#e25d24" />
        <g opacity=".5">{[[34, 120], [326, 150], [40, 330], [320, 360]].map(([x, y], i) => (<g key={i} transform={`translate(${x} ${y})`}><path d="M0-10L10 0L0 10L-10 0Z" fill="#127a70" /><path d="M0-4L4 0L0 4L-4 0Z" fill="#f6c955" /></g>))}</g>
      </svg>
    );
  if (kind === "blush")
    return (
      <>
        <div className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-[#f6b9c9] opacity-50 blur-3xl" />
        <div className="pointer-events-none absolute -right-14 top-4 h-48 w-48 rounded-full bg-[#ffd9c9] opacity-60 blur-3xl" />
        <svg className={box} viewBox="0 0 360 620">
          {[[40, 0, 9], [110, 3, 11], [200, 1, 10], [280, 5, 12], [330, 2, 9], [160, 6, 13]].map(([x, d, s], i) => (
            <path key={i} d="M0 0C6 5 8 12 0 20C-8 12-6 5 0 0z" fill="#e7a2b6" opacity=".75" className="inv-petal" style={{ transform: `translate(${x}px,-30px)`, animationDelay: `${d}s`, animationDuration: `${s}s`, ["--x" as string]: `${x}px` }} />
          ))}
          <g fill="none" stroke="#d58aa2" strokeOpacity=".5"><path d="M110 50c40-22 100-22 140 0" /><circle cx="180" cy="40" r="3" fill="#d58aa2" /></g>
        </svg>
      </>
    );
  return (
    <svg className={box} viewBox="0 0 360 620">
      <Sprig x={20} y={110} rot={-20} c="#6f8f60" /><Sprig x={340} y={110} rot={-20} flip={-1} c="#6f8f60" />
      <Sprig x={24} y={70} rot={-55} c="#93ae84" /><Sprig x={336} y={70} rot={-55} flip={-1} c="#93ae84" />
      <path d="M140 46c13-8 27-8 40 0 13-8 27-8 40 0" fill="none" stroke="#6f8f60" strokeOpacity=".6" />
    </svg>
  );
}

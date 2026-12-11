import { genSeries } from "@/data/mock";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/Logo";

const LIME = "#A3E635";
const PROFIT = "#22C55E";
const LOSS = "#EF4444";
const LINE = "#1F2630";
const MUTED = "#6B7280";

/** Hero: a stylised terminal chart with entry, 2x take-profit and liquidation levels. */
export function HeroChart({ className }: { className?: string }) {
  const W = 560, H = 320, padL = 12, padR = 76, padT = 20, padB = 24;
  const entry = 132.84;
  const tp = entry * 1.001; // 2x at 1000x
  const liq = entry * 0.999; // $0 at 1000x
  const data = genSeries(44, entry * 1.0004, entry * 0.00016, 11);
  const lo = Math.min(liq, ...data.map((d) => d.l)) - entry * 0.00012;
  const hi = Math.max(tp, ...data.map((d) => d.h)) + entry * 0.00012;
  const y = (v: number) => padT + ((hi - v) / (hi - lo)) * (H - padT - padB);
  const cw = (W - padL - padR) / data.length;
  const last = data[data.length - 1];

  const level = (v: number, color: string, label: string, dashed = true) => (
    <g>
      <line x1={padL} x2={W - padR + 4} y1={y(v)} y2={y(v)} stroke={color} strokeWidth={1} strokeDasharray={dashed ? "4 4" : undefined} opacity={0.85} />
      <rect x={W - padR + 6} y={y(v) - 10} width={padR - 8} height={20} rx={4} fill={color} />
      <text x={W - padR + 6 + (padR - 8) / 2} y={y(v) + 4} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#0B0E11" fontFamily="JetBrains Mono, monospace">{label}</text>
    </g>
  );

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("h-auto w-full", className)} role="img" aria-label="Price chart with 2x take-profit and liquidation levels">
      {[0.2, 0.4, 0.6, 0.8].map((f) => (
        <line key={f} x1={padL} x2={W - padR} y1={padT + f * (H - padT - padB)} y2={padT + f * (H - padT - padB)} stroke={LINE} strokeWidth={1} />
      ))}
      <rect x={padL} y={y(tp)} width={W - padR - padL} height={y(entry) - y(tp)} fill={PROFIT} opacity={0.06} />
      <rect x={padL} y={y(entry)} width={W - padR - padL} height={y(liq) - y(entry)} fill={LOSS} opacity={0.05} />
      {data.map((d, i) => {
        const up = d.c >= d.o;
        const c = up ? PROFIT : LOSS;
        const x = padL + i * cw + cw / 2;
        return (
          <g key={i} className="lp-candle" style={{ animationDelay: `${i * 35}ms` }}>
            <line x1={x} x2={x} y1={y(d.h)} y2={y(d.l)} stroke={c} strokeWidth={1} />
            <rect x={x - cw * 0.32} y={y(Math.max(d.o, d.c))} width={cw * 0.64} height={Math.max(1.2, Math.abs(y(d.o) - y(d.c)))} fill={c} rx={0.8} />
          </g>
        );
      })}
      {level(tp, PROFIT, "TP 2×")}
      {level(entry, "#E5E7EB", "ENTRY", false)}
      {level(liq, LOSS, "LIQ $0")}
      <circle cx={padL + (data.length - 0.5) * cw} cy={y(last.c)} r={4} fill={LIME} />
      <circle cx={padL + (data.length - 0.5) * cw} cy={y(last.c)} r={4} fill={LIME} className="lp-ping" />
    </svg>
  );
}

/** Small sparkline for market cards. */
export function Sparkline({ base, seed, up, className }: { base: number; seed: number; up: boolean; className?: string }) {
  const W = 160, H = 48;
  const d = genSeries(40, base, base * 0.004, seed).map((p) => p.c);
  const lo = Math.min(...d), hi = Math.max(...d);
  const pts = d.map((v, i) => [(i / (d.length - 1)) * W, H - 4 - ((v - lo) / (hi - lo || 1)) * (H - 8)]);
  const path = pts.map(([x, yy], i) => `${i ? "L" : "M"}${x.toFixed(1)},${yy.toFixed(1)}`).join(" ");
  const color = up ? PROFIT : LOSS;
  const id = `sp-${seed}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cn("h-12 w-full", className)} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${path} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} />
      <path d={path} fill="none" stroke={color} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Payoff tree: one stake, two outcomes. */
export function PayoffDiagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 300" className={cn("h-auto w-full", className)} role="img" aria-label="A $100 stake ends at either $200 or $0">
      <defs>
        <linearGradient id="pd-up" x1="0" x2="1"><stop offset="0%" stopColor="#E5E7EB" stopOpacity={0.4} /><stop offset="100%" stopColor={PROFIT} /></linearGradient>
        <linearGradient id="pd-dn" x1="0" x2="1"><stop offset="0%" stopColor="#E5E7EB" stopOpacity={0.4} /><stop offset="100%" stopColor={LOSS} /></linearGradient>
      </defs>
      <path d="M120,150 C220,150 220,70 330,70" fill="none" stroke="url(#pd-up)" strokeWidth={3} className="lp-draw" />
      <path d="M120,150 C220,150 220,230 330,230" fill="none" stroke="url(#pd-dn)" strokeWidth={3} className="lp-draw" style={{ animationDelay: "200ms" }} />

      <rect x={20} y={118} width={100} height={64} rx={12} fill="#12161C" stroke={LINE} />
      <text x={70} y={143} textAnchor="middle" fontSize={11} fill={MUTED} fontFamily="Inter">Stake</text>
      <text x={70} y={166} textAnchor="middle" fontSize={20} fontWeight={700} fill="#E5E7EB" fontFamily="JetBrains Mono">$100</text>

      <rect x={330} y={38} width={130} height={64} rx={12} fill="#0F1A12" stroke={PROFIT} strokeOpacity={0.5} />
      <text x={395} y={63} textAnchor="middle" fontSize={11} fill={PROFIT} fontFamily="Inter" fontWeight={600}>Price +0.1% → 2×</text>
      <text x={395} y={86} textAnchor="middle" fontSize={20} fontWeight={700} fill={PROFIT} fontFamily="JetBrains Mono">$200</text>

      <rect x={330} y={198} width={130} height={64} rx={12} fill="#1A1012" stroke={LOSS} strokeOpacity={0.5} />
      <text x={395} y={223} textAnchor="middle" fontSize={11} fill={LOSS} fontFamily="Inter" fontWeight={600}>Price −0.1% → liq</text>
      <text x={395} y={246} textAnchor="middle" fontSize={20} fontWeight={700} fill={LOSS} fontFamily="JetBrains Mono">$0</text>

      <text x={200} y={58} textAnchor="middle" fontSize={10} fill={MUTED} fontFamily="JetBrains Mono">auto take-profit</text>
      <text x={200} y={250} textAnchor="middle" fontSize={10} fill={MUTED} fontFamily="JetBrains Mono">auto liquidation</text>
    </svg>
  );
}

/** Shareable PnL card mock. */
export function PnlCardGraphic({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-ink-line bg-gradient-to-br from-[#14200E] via-ink-panel to-ink p-7 shadow-2xl shadow-black/50", className)}>
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
      <div className="flex items-center justify-between">
        <Logo size="sm" />
        <span className="num rounded-full bg-profit/15 px-2.5 py-1 text-[11px] font-semibold text-profit">2× HIT</span>
      </div>
      <div className="mt-8 text-xs uppercase tracking-[0.18em] text-muted-foreground">BTC · Long · 1000×</div>
      <div className="num mt-2 font-display text-5xl font-extrabold tracking-tight text-profit">+$48,210</div>
      <div className="num mt-1 text-lg font-semibold text-profit/80">+100.00%</div>
      <div className="mt-8 grid grid-cols-3 gap-4 border-t border-ink-line pt-5 text-xs">
        {[["Entry", "$97,412.5"], ["Exit", "$97,509.9"], ["Held", "0:12"]].map(([k, v]) => (
          <div key={k}>
            <div className="text-muted-foreground">{k}</div>
            <div className="num mt-1 font-semibold">{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

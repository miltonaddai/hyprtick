import { useMemo, useState } from "react";
import { genSeries, type Market } from "@/data/mock";
import { useSize } from "@/lib/useSize";
import { fmtUsd } from "@/lib/utils";
import { cn } from "@/lib/utils";

const PAD = { l: 8, r: 78, t: 12, b: 24 };

export function PriceChart({ market, tf, mode }: { market: Market; tf: string; mode: "line" | "candles" }) {
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const n = tf === "Live" ? 140 : 90;
  const data = useMemo(() => genSeries(n, market.price, market.price * 0.0001, market.sym.charCodeAt(0) + n), [market.sym, market.price, n]);

  const entry = market.price;
  const tp = entry * 1.0008; // 2x return at 1000x lev ≈ +0.1% move
  const liq = entry * 0.9992;
  const lo = Math.min(liq, ...data.map((d) => d.l)) - (tp - liq) * 0.12;
  const hi = Math.max(tp, ...data.map((d) => d.h)) + (tp - liq) * 0.12;

  const iw = Math.max(w - PAD.l - PAD.r, 10);
  const ih = Math.max(h - PAD.t - PAD.b, 10);
  const x = (i: number) => PAD.l + (i / (n - 1)) * iw;
  const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * ih;
  const dp = market.price > 1000 ? 1 : 2;
  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.c).toFixed(1)}`).join(" ");
  const area = `${line} L${x(n - 1)},${PAD.t + ih} L${x(0)},${PAD.t + ih} Z`;
  const last = data[n - 1];
  const up = last.c >= data[0].c;
  const col = up ? "#22C55E" : "#EF4444";
  const gridY = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * (i + 0.5)) / 5);
  const gridX = Array.from({ length: 7 }, (_, i) => Math.round(((n - 1) * (i + 0.5)) / 7));
  const cw = Math.max((iw / n) * 0.62, 1.5);

  const tag = (yy: number, text: string, fill: string, fg = "#0B0E11") => (
    <g>
      <rect x={w - PAD.r + 2} y={yy - 9} width={PAD.r - 4} height={18} rx={2} fill={fill} />
      <text x={w - PAD.r + 2 + (PAD.r - 4) / 2} y={yy + 4} textAnchor="middle" fontSize={10.5} fontFamily="JetBrains Mono, monospace" fontWeight={600} fill={fg}>{text}</text>
    </g>
  );

  return (
    <div ref={ref} className="relative h-full w-full select-none">
      <svg width={w} height={h} className="absolute inset-0" onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const i = Math.round(((e.clientX - r.left - PAD.l) / iw) * (n - 1));
          setHover(i >= 0 && i < n ? i : null);
        }}>
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={col} stopOpacity={0.22} />
            <stop offset="100%" stopColor={col} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="tpZone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22C55E" stopOpacity={0.09} />
            <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="liqZone" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#EF4444" stopOpacity={0.12} />
            <stop offset="100%" stopColor="#EF4444" stopOpacity={0} />
          </linearGradient>
        </defs>

        {gridY.map((v, i) => (
          <g key={i}>
            <line x1={PAD.l} x2={w - PAD.r} y1={y(v)} y2={y(v)} stroke="#1F2630" strokeWidth={1} opacity={0.6} />
            <text x={w - PAD.r + 8} y={y(v) + 3} fontSize={10} fill="#6B7280" fontFamily="JetBrains Mono, monospace">{v.toFixed(dp)}</text>
          </g>
        ))}
        {gridX.map((i) => (
          <g key={i}>
            <line y1={PAD.t} y2={PAD.t + ih} x1={x(i)} x2={x(i)} stroke="#1F2630" strokeWidth={1} opacity={0.35} />
            <text x={x(i)} y={h - 8} fontSize={10} fill="#6B7280" textAnchor="middle" fontFamily="JetBrains Mono, monospace">
              {`14:${String(((i * 2) % 60)).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`}
            </text>
          </g>
        ))}

        {/* zones */}
        <rect x={PAD.l} y={PAD.t} width={iw} height={y(tp) - PAD.t} fill="none" />
        <rect x={PAD.l} y={y(tp)} width={iw} height={Math.max(y(entry) - y(tp), 0)} fill="url(#tpZone)" />
        <rect x={PAD.l} y={y(entry)} width={iw} height={Math.max(y(liq) - y(entry), 0)} fill="url(#liqZone)" />

        {mode === "line" ? (
          <>
            <path d={area} fill="url(#areaFill)" />
            <path d={line} fill="none" stroke={col} strokeWidth={1.6} strokeLinejoin="round" />
          </>
        ) : (
          data.map((d, i) => {
            const c = d.c >= d.o ? "#22C55E" : "#EF4444";
            return (
              <g key={i}>
                <line x1={x(i)} x2={x(i)} y1={y(d.h)} y2={y(d.l)} stroke={c} strokeWidth={1} />
                <rect x={x(i) - cw / 2} width={cw} y={Math.min(y(d.o), y(d.c))} height={Math.max(Math.abs(y(d.o) - y(d.c)), 1)} fill={c} />
              </g>
            );
          })
        )}

        {/* entry */}
        <line x1={PAD.l} x2={w - PAD.r} y1={y(entry)} y2={y(entry)} stroke="#9CA3AF" strokeDasharray="2 4" strokeWidth={1} opacity={0.7} />
        {/* TP */}
        <line x1={PAD.l} x2={w - PAD.r} y1={y(tp)} y2={y(tp)} stroke="#22C55E" strokeDasharray="6 4" strokeWidth={1.4} />
        <text x={PAD.l + 8} y={y(tp) - 7} fontSize={11} fontWeight={700} fill="#22C55E" fontFamily="Inter, sans-serif">TP · 2x return</text>
        {tag(y(tp), tp.toFixed(dp), "#22C55E")}
        {/* LIQ */}
        <line x1={PAD.l} x2={w - PAD.r} y1={y(liq)} y2={y(liq)} stroke="#EF4444" strokeDasharray="6 4" strokeWidth={1.4} />
        <text x={PAD.l + 8} y={y(liq) + 16} fontSize={11} fontWeight={700} fill="#EF4444" fontFamily="Inter, sans-serif">LIQ · $0 return</text>
        {tag(y(liq), liq.toFixed(dp), "#EF4444", "#fff")}

        {/* live dot + price tag */}
        <circle cx={x(n - 1)} cy={y(last.c)} r={9} fill={col} opacity={0.18}>
          <animate attributeName="r" values="4;11;4" dur="1.6s" repeatCount="indefinite" />
        </circle>
        <circle cx={x(n - 1)} cy={y(last.c)} r={3.5} fill={col} />
        <line x1={x(n - 1)} x2={w - PAD.r} y1={y(last.c)} y2={y(last.c)} stroke={col} strokeWidth={1} opacity={0.6} />
        {tag(y(last.c), last.c.toFixed(dp), col)}

        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={PAD.t + ih} stroke="#9CA3AF" strokeDasharray="3 3" opacity={0.5} />
            <line x1={PAD.l} x2={w - PAD.r} y1={y(data[hover].c)} y2={y(data[hover].c)} stroke="#9CA3AF" strokeDasharray="3 3" opacity={0.35} />
            {tag(y(data[hover].c), data[hover].c.toFixed(dp), "#E5E7EB")}
          </g>
        )}
      </svg>

    </div>
  );
}

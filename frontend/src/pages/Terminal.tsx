import { useState } from "react";
import { ExternalLink, CandlestickChart, LineChart } from "lucide-react";
import { markets, timeframes } from "@/data/mock";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { MarketSidebar } from "@/components/terminal/MarketSidebar";
import { TradePanel } from "@/components/terminal/TradePanel";
import { BottomPanel } from "@/components/terminal/BottomPanel";
import { PriceChart } from "@/components/terminal/PriceChart";
import { cn, fmtCompact, fmtPct, fmtUsd } from "@/lib/utils";

export default function Terminal() {
  const [market, setMarket] = useState(markets[1]);
  const [mode, setMode] = useState("don");
  const [tf, setTf] = useState<string>("Live");
  const [style, setStyle] = useState<"line" | "candles">("line");
  const dp = market.price > 1000 ? 1 : 2;

  const stats: [string, string, string?][] = [
    ["Mark price", fmtUsd(market.mark, dp)],
    ["24h change", fmtPct(market.chg), market.chg >= 0 ? "text-profit" : "text-loss"],
    ["24h volume", "$" + fmtCompact(market.vol)],
    ["24h high", fmtUsd(market.high, dp)],
    ["24h low", fmtUsd(market.low, dp)],
    ["Open interest", "$" + fmtCompact(90_870_120)],
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* mode tabs + market header */}
      <div className="flex h-14 shrink-0 items-center gap-6 border-b border-ink-line bg-ink-panel px-3">
        <Tabs value={mode} onValueChange={setMode}>
          <TabsList className="rounded-md bg-ink p-0.5">
            {[["classic", "Classic"], ["don", "Double or Nothing"], ["blitz", "Blitz"]].map(([v, l]) => (
              <TabsTrigger key={v} value={v} className="px-3 py-1.5 text-[12px] data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">{l}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-3">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-[10px] font-bold">{market.sym.slice(0, 3)}</div>
          <div>
            <div className="text-sm font-bold leading-none">{market.sym}-PERP <span className="ml-1 rounded bg-primary/15 px-1 text-[10px] text-primary">1000x</span></div>
            <div className="mt-1 text-[10px] text-muted-foreground">{market.name}</div>
          </div>
          <div className={cn("num text-2xl font-bold", market.chg >= 0 ? "text-profit" : "text-loss")}>{fmtUsd(market.price, dp)}</div>
        </div>
        <div className="ml-2 hidden items-center gap-6 xl:flex">
          {stats.map(([k, v, c]) => (
            <div key={k}><div className="text-[10px] text-muted-foreground">{k}</div><div className={cn("num text-[12px] font-medium", c)}>{v}</div></div>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <MarketSidebar selected={market.sym} onSelect={setMarket} />

        <section className="flex min-w-0 flex-1 flex-col">
          {/* chart toolbar */}
          <div className="flex h-9 shrink-0 items-center gap-3 border-b border-ink-line bg-ink-panel px-2">
            <Tabs value={tf} onValueChange={setTf}>
              <TabsList>{timeframes.map((t) => <TabsTrigger key={t} value={t} className="px-2 py-1 text-[11px]">{t === "Live" ? <><span className="mr-1 h-1.5 w-1.5 rounded-full bg-profit" />Live</> : t}</TabsTrigger>)}</TabsList>
            </Tabs>
            <div className="ml-2 flex items-center rounded border border-ink-line">
              <Button variant="ghost" size="icon" className={cn("h-6 w-7 rounded-none", style === "line" && "bg-secondary text-primary")} onClick={() => setStyle("line")}><LineChart className="!size-3.5" /></Button>
              <Button variant="ghost" size="icon" className={cn("h-6 w-7 rounded-none", style === "candles" && "bg-secondary text-primary")} onClick={() => setStyle("candles")}><CandlestickChart className="!size-3.5" /></Button>
            </div>
            <div className="ml-auto flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="hidden items-center gap-1.5 md:flex"><span className="h-0.5 w-4 bg-profit" /> TP 2x</span>
              <span className="hidden items-center gap-1.5 md:flex"><span className="h-0.5 w-4 bg-loss" /> LIQ $0</span>
              <Button variant="outline" size="xs"><ExternalLink className="!size-3" /> Pop out chart</Button>
            </div>
          </div>
          <div className="min-h-0 flex-1 bg-background"><PriceChart market={market} tf={tf} mode={style} /></div>
          <div className="h-[236px] shrink-0 border-t border-ink-line bg-ink-panel"><BottomPanel /></div>
        </section>

        <TradePanel market={market} />
      </div>
    </div>
  );
}

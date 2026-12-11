import { markets, topUpnl, type Market } from "@/data/mock";
import { WalletAvatar } from "@/components/ui/avatar";
import { cn, fmtPct, fmtUsd } from "@/lib/utils";
import { Search, Trophy } from "lucide-react";

export function MarketSidebar({ selected, onSelect }: { selected: string; onSelect: (m: Market) => void }) {
  return (
    <aside className="flex w-[264px] shrink-0 flex-col border-r border-ink-line bg-ink-panel">
      <div className="flex h-9 items-center gap-2 border-b border-ink-line px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Search className="h-3.5 w-3.5" /> Markets
        <span className="ml-auto normal-case tracking-normal text-[10px]">Price / 24h</span>
      </div>
      <div className="shrink-0">
        {markets.map((m) => (
          <button key={m.sym} onClick={() => onSelect(m)}
            className={cn("flex w-full items-center gap-2.5 border-l-2 border-transparent px-3 py-2 text-left transition-colors hover:bg-ink-hover", selected === m.sym && "border-primary bg-ink-hover")}>
            <div className="grid h-6 w-6 place-items-center rounded-full bg-secondary text-[9px] font-bold">{m.sym.slice(0, 3)}</div>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold leading-none">{m.sym}</div>
              <div className="mt-1 text-[10px] text-muted-foreground">{m.name}</div>
            </div>
            <div className="text-right">
              <div className="num text-[12px] font-medium leading-none">{fmtUsd(m.price, m.price > 1000 ? 1 : 2)}</div>
              <div className={cn("num mt-1 text-[11px]", m.chg >= 0 ? "text-profit" : "text-loss")}>{fmtPct(m.chg)}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="flex h-9 items-center gap-2 border-y border-ink-line px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Trophy className="h-3.5 w-3.5 text-primary" /> Top uPnL
        <span className="ml-auto normal-case tracking-normal text-[10px]">Live</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {topUpnl.map((w, i) => (
          <div key={w.wallet} className="flex items-center gap-2 px-3 py-1.5 hover:bg-ink-hover">
            <span className="num w-3 text-[10px] text-muted-foreground">{i + 1}</span>
            <WalletAvatar seed={w.wallet} />
            <div className="min-w-0 flex-1">
              <div className="num truncate text-[11px]">{w.wallet}</div>
              <div className="text-[10px] text-muted-foreground">
                <span className={w.side === "LONG" ? "text-profit" : "text-loss"}>{w.side}</span> {w.market} · {w.lev}x
              </div>
            </div>
            <div className="num text-[12px] font-semibold text-profit">+{fmtUsd(w.upnl, 0)}</div>
          </div>
        ))}
      </div>
    </aside>
  );
}

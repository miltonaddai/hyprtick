import { Copy, Download, Share2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { fmtUsd } from "@/lib/utils";
import { Logo } from "@/components/brand/Logo";

export type ShareData = { market: string; side: "LONG" | "SHORT"; lev: number; entry: number; exit: number; size: number; pnl: number; outcome: "Doubled" | "Liquidated" };

export const sampleShare: ShareData = { market: "BTC", side: "LONG", lev: 1000, entry: 97_412.5, exit: 97_509.9, size: 2_500, pnl: 2_500, outcome: "Doubled" };

export function PnlShareDialog({ open, onOpenChange, data = sampleShare }: { open: boolean; onOpenChange: (o: boolean) => void; data?: ShareData }) {
  const win = data.pnl >= 0;
  const c = win ? "#22C55E" : "#EF4444";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] p-4">
        <DialogHeader>
          <DialogTitle>Share your PnL</DialogTitle>
          <DialogDescription>One position. Two outcomes. Brag responsibly.</DialogDescription>
        </DialogHeader>

        {/* the card */}
        <div className="relative overflow-hidden rounded-lg border border-ink-line bg-ink p-5">
          <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "linear-gradient(#E5E7EB 1px,transparent 1px),linear-gradient(90deg,#E5E7EB 1px,transparent 1px)", backgroundSize: "24px 24px" }} />
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl" style={{ background: c, opacity: 0.18 }} />
          <div className="relative">
            <div className="flex items-center justify-between">
              <Logo size="sm" />
              <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Double or Nothing</span>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm">
              <span className="font-semibold">{data.market}-PERP</span>
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${data.side === "LONG" ? "bg-profit/15 text-profit" : "bg-loss/15 text-loss"}`}>{data.side}</span>
              <span className="num text-muted-foreground">{data.lev.toLocaleString()}x</span>
            </div>
            <div className="num mt-1 text-5xl font-extrabold tracking-tight" style={{ color: c }}>{win ? "+" : ""}{fmtUsd(data.pnl, 0)}</div>
            <div className="mt-1 text-sm font-semibold" style={{ color: c }}>{win ? "2x · TP hit" : "Liquidated · $0 return"}</div>
            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-ink-line pt-4 text-xs">
              {[["Entry", fmtUsd(data.entry)], ["Exit", fmtUsd(data.exit)], ["Size", fmtUsd(data.size * data.lev, 0)]].map(([k, v]) => (
                <div key={k}><div className="text-muted-foreground">{k}</div><div className="num mt-0.5 font-semibold">{v}</div></div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between text-[11px] text-muted-foreground">
              <span className="num">7xKp…9QmA</span><span>hyprtick.xyz/ref/degen</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Button variant="default"><Share2 /> Post to X</Button>
          <Button variant="outline"><Download /> Save PNG</Button>
          <Button variant="outline"><Copy /> Copy link</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

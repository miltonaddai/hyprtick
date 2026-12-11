import { useState } from "react";
import { Crown, Search, Share2 } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { WalletAvatar } from "@/components/ui/avatar";
import { PnlShareDialog } from "@/components/PnlShareDialog";
import { leaderboards, vault } from "@/data/mock";
import { cn, fmtCompact, fmtUsd } from "@/lib/utils";

export default function Leaderboard() {
  const [range, setRange] = useState<keyof typeof leaderboards>("24h");
  const [share, setShare] = useState(false);
  const rows = leaderboards[range];
  const podium = rows.slice(0, 3);
  const medal = ["#A3E635", "#E5E7EB", "#F59E0B"];

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1280px] px-6 py-6">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Leaderboard</h1>
            <p className="mt-1 text-sm text-muted-foreground">Ranked across <span className="num text-foreground">{vault.wallets.toLocaleString()}</span> wallets. Updated every 5 seconds.</p>
          </div>
          <Tabs value={range} onValueChange={(v) => setRange(v as keyof typeof leaderboards)}>
            <TabsList className="rounded-md border border-ink-line bg-ink-panel p-0.5">
              {[["24h", "24H"], ["7d", "7D"], ["all", "All time"]].map(([v, l]) => <TabsTrigger key={v} value={v} className="px-4 py-1.5 text-[13px]">{l}</TabsTrigger>)}
            </TabsList>
          </Tabs>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4">
          {podium.map((p, i) => (
            <div key={p.rank} className="panel relative overflow-hidden rounded-lg p-5">
              <div className="absolute inset-x-0 top-0 h-0.5" style={{ background: medal[i] }} />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: medal[i] }}><Crown className="h-4 w-4" /> #{p.rank}</div>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShare(true)}><Share2 className="h-3.5 w-3.5" /></Button>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <WalletAvatar seed={p.wallet} className="h-9 w-9" />
                <div><div className="num text-sm font-semibold">{p.wallet}</div><div className="text-[11px] text-muted-foreground">{p.trades.toLocaleString()} trades · {p.win.toFixed(1)}% win</div></div>
              </div>
              <div className="num mt-4 text-3xl font-extrabold text-profit">+{fmtUsd(p.pnl, 0)}</div>
              <div className="num mt-1 text-xs text-muted-foreground">Volume {fmtUsd(p.vol / 1_000_000, 1)}M · Best {fmtUsd(p.best, 0)}</div>
            </div>
          ))}
        </div>

        <div className="panel mt-5 overflow-hidden rounded-lg">
          <div className="flex items-center gap-3 border-b border-ink-line p-3">
            <div className="relative w-72"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" /><Input placeholder="Search wallet or handle" className="pl-8" /></div>
            <div className="num ml-auto text-xs text-muted-foreground">Your rank: <span className="font-semibold text-primary">#214</span> of {fmtCompact(vault.wallets)}</div>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-16">Rank</TableHead><TableHead>Wallet</TableHead>
                <TableHead className="text-right">PnL</TableHead><TableHead className="text-right">Trades</TableHead>
                <TableHead className="text-right">Win rate</TableHead><TableHead className="text-right">Best trade</TableHead><TableHead className="text-right">Volume</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.rank} className="h-10">
                  <TableCell className={cn("num font-bold", r.rank <= 3 ? "text-primary" : "text-muted-foreground")}>{r.rank}</TableCell>
                  <TableCell><div className="flex items-center gap-2.5"><WalletAvatar seed={r.wallet} /><span className="num text-[12px]">{r.wallet}</span></div></TableCell>
                  <TableCell className="num text-right font-semibold text-profit">+{fmtUsd(r.pnl, 0)}</TableCell>
                  <TableCell className="num text-right">{r.trades.toLocaleString()}</TableCell>
                  <TableCell className="num text-right">{r.win.toFixed(1)}%</TableCell>
                  <TableCell className="num text-right">{fmtUsd(r.best, 0)}</TableCell>
                  <TableCell className="num text-right text-muted-foreground">${fmtCompact(r.vol)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
      <PnlShareDialog open={share} onOpenChange={setShare} />
    </div>
  );
}

import { useState } from "react";
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Copy, Share2, ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { WalletAvatar } from "@/components/ui/avatar";
import { PnlShareDialog } from "@/components/PnlShareDialog";
import { myHistory, myPositions, profile } from "@/data/mock";
import { cn, fmtUsd } from "@/lib/utils";
import { useWallet } from "@/wallet/WalletProvider";

const tip = { background: "#12161C", border: "1px solid #1F2630", borderRadius: 6, fontSize: 12, color: "#E5E7EB" };

export default function Portfolio() {
  const [share, setShare] = useState(false);
  const { session, account, openDeposit } = useWallet();
  const stats: [string, number][] = [["PnL 24H", profile.pnl24h], ["PnL 7D", profile.pnl7d], ["PnL all-time", profile.pnlAll]];
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1280px] px-6 py-6">
        <div className="panel flex items-center gap-4 rounded-lg p-5">
          <WalletAvatar seed={profile.wallet} className="h-14 w-14 rounded-lg" />
          <div>
            <div className="flex items-center gap-2 text-xl font-extrabold">{profile.handle} <Badge variant="default">Rank #{profile.rank}</Badge></div>
            <div className="num mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">{session?.address ?? profile.wallet} <Copy className="h-3 w-3" /></div>
          </div>
          <div className="ml-auto flex items-center gap-8">
            <div className="text-right"><div className="text-[11px] uppercase tracking-wider text-muted-foreground">Balance</div><div className="num text-2xl font-bold">{session ? fmtUsd(account?.balance ?? 0) : "—"}</div></div>
            <div className="flex gap-2"><Button onClick={openDeposit}><ArrowDownToLine /> Deposit</Button><Button variant="outline"><ArrowUpFromLine /> Withdraw</Button><Button variant="outline" onClick={() => setShare(true)}><Share2 /> Share PnL</Button></div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-6 gap-3">
          {stats.map(([k, v]) => (
            <div key={k} className="panel rounded-lg p-4"><div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</div>
              <div className={cn("num mt-1.5 text-xl font-bold", v >= 0 ? "text-profit" : "text-loss")}>{v >= 0 ? "+" : ""}{fmtUsd(v, 0)}</div></div>
          ))}
          {[["Trades", profile.trades.toLocaleString()], ["Win rate", profile.winRate + "%"], ["Volume", "$" + (profile.volume / 1e6).toFixed(2) + "M"]].map(([k, v]) => (
            <div key={k} className="panel rounded-lg p-4"><div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</div><div className="num mt-1.5 text-xl font-bold">{v}</div></div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="panel col-span-2 rounded-lg p-4">
            <div className="mb-3 text-sm font-semibold">Equity curve</div>
            <div className="h-60">
              <ResponsiveContainer>
                <AreaChart data={profile.equity}>
                  <defs><linearGradient id="eq" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22C55E" stopOpacity={0.3} /><stop offset="100%" stopColor="#22C55E" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke="#1F2630" vertical={false} />
                  <XAxis dataKey="t" hide />
                  <YAxis stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} width={46} domain={["auto", "auto"]} />
                  <Tooltip contentStyle={tip} formatter={(v: number) => fmtUsd(v, 0)} />
                  <Area isAnimationActive={false} type="monotone" dataKey="v" stroke="#22C55E" strokeWidth={2} fill="url(#eq)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="panel rounded-lg p-4">
            <div className="mb-1 text-sm font-semibold">Outcomes</div>
            <div className="h-44">
              <ResponsiveContainer>
                <PieChart><Pie isAnimationActive={false} data={profile.distribution} dataKey="n" nameKey="k" innerRadius={50} outerRadius={72} stroke="#12161C" strokeWidth={3}>
                  {profile.distribution.map((d) => <Cell key={d.k} fill={d.c} />)}</Pie><Tooltip contentStyle={tip} /></PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 text-xs">
              {profile.distribution.map((d) => <div key={d.k} className="flex items-center justify-between"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-sm" style={{ background: d.c }} />{d.k}</span><span className="num">{d.n}</span></div>)}
              <div className="flex justify-between border-t border-ink-line pt-1.5"><span className="text-muted-foreground">Best / Worst</span><span className="num"><span className="text-profit">+{fmtUsd(profile.best, 0)}</span> / <span className="text-loss">{fmtUsd(profile.worst, 0)}</span></span></div>
            </div>
          </div>
        </div>

        <div className="panel mt-4 mb-6 rounded-lg">
          <div className="border-b border-ink-line p-4 text-sm font-semibold">Open positions & recent history</div>
          <Table>
            <TableHeader><TableRow className="hover:bg-transparent"><TableHead>Market</TableHead><TableHead>Action</TableHead><TableHead className="text-right">Size</TableHead><TableHead className="text-right">Price</TableHead><TableHead className="text-right">Held</TableHead><TableHead className="text-right">Realized PnL</TableHead></TableRow></TableHeader>
            <TableBody>
              {[...myPositions, ...myHistory].map((r) => (
                <TableRow key={r.id}>
                  <TableCell><span className="font-semibold">{r.market}</span> <span className={cn("text-[10px] font-bold", r.side === "LONG" ? "text-profit" : "text-loss")}>{r.side}</span></TableCell>
                  <TableCell><Badge variant={r.action === "Opened" ? "default" : r.action === "Closed" ? "profit" : "loss"}>{r.action}</Badge></TableCell>
                  <TableCell className="num text-right">{fmtUsd(r.size, 0)}</TableCell>
                  <TableCell className="num text-right">{fmtUsd(r.price, r.price > 1000 ? 1 : 2)}</TableCell>
                  <TableCell className="num text-right text-muted-foreground">{r.held}</TableCell>
                  <TableCell className={cn("num text-right font-semibold", r.pnl === null ? "text-muted-foreground" : r.pnl >= 0 ? "text-profit" : "text-loss")}>{r.pnl === null ? "—" : (r.pnl >= 0 ? "+" : "") + fmtUsd(r.pnl, 0)}</TableCell>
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

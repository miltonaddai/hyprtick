import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownToLine, ArrowUpFromLine, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { WalletAvatar } from "@/components/ui/avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { vault } from "@/data/mock";
import { cn, fmtCompact, fmtUsd } from "@/lib/utils";

const tip = { background: "#12161C", border: "1px solid #1F2630", borderRadius: 6, fontSize: 12, color: "#E5E7EB" };

export default function Vault() {
  const kpis: [string, string, string?][] = [
    ["Vault TVL", "$" + fmtCompact(vault.tvl), `+${vault.tvlChg}% 24h`],
    ["Utilization", vault.utilization + "%"],
    ["Vault APY (30d)", vault.apy + "%", "profit"],
    ["House edge", vault.houseEdge + "%"],
    ["Open interest", "$" + fmtCompact(vault.openInterest), `+${vault.oi24h}% 24h`],
    ["House PnL 24h", "+" + fmtUsd(vault.pnl24h, 0), "profit"],
    ["House PnL 7d", "+" + fmtUsd(vault.pnl7d, 0), "profit"],
    ["House PnL all-time", "+" + fmtUsd(vault.pnlAll, 0), "profit"],
  ];
  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-[1280px] px-6 py-6">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight"><ShieldCheck className="h-6 w-6 text-primary" /> House Vault</h1>
            <p className="mt-1 text-sm text-muted-foreground">Every position is the opposite side of the vault. Liquidations and fees flow to depositors.</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-3">
          {kpis.map(([k, v, s]) => (
            <div key={k} className="panel rounded-lg p-4">
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</div>
              <div className={cn("num mt-1.5 text-2xl font-bold", s === "profit" && "text-profit")}>{v}</div>
              {s && s !== "profit" && <div className="num mt-0.5 text-[11px] text-profit">{s}</div>}
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="panel col-span-2 rounded-lg p-4">
            <div className="mb-3 flex items-center justify-between"><div className="text-sm font-semibold">Vault TVL — 30 days</div><div className="num text-xs text-muted-foreground">$M</div></div>
            <div className="h-64">
              <ResponsiveContainer>
                <AreaChart data={vault.tvlSeries}>
                  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#A3E635" stopOpacity={0.3} /><stop offset="100%" stopColor="#A3E635" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid stroke="#1F2630" vertical={false} />
                  <XAxis dataKey="d" stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} width={36} />
                  <Tooltip contentStyle={tip} />
                  <Area isAnimationActive={false} type="monotone" dataKey="tvl" stroke="#A3E635" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="panel rounded-lg p-4">
            <div className="mb-3 text-sm font-semibold">Deposit / Withdraw</div>
            <div className="rounded-md border border-ink-line bg-ink p-3">
              <div className="mb-1 text-[11px] text-muted-foreground">Amount (USDC)</div>
              <Input defaultValue="1,000" className="num h-10 border-0 bg-transparent px-0 text-2xl font-semibold focus-visible:ring-0" />
            </div>
            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Your share</span><span className="num">0.00067%</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Est. APY</span><span className="num text-profit">{vault.apy}%</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Withdraw delay</span><span className="num">24h cooldown</span></div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button><ArrowDownToLine /> Deposit</Button>
              <Button variant="outline"><ArrowUpFromLine /> Withdraw</Button>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="panel col-span-2 rounded-lg p-4">
            <div className="mb-3 text-sm font-semibold">Open interest by market ($M)</div>
            <div className="h-56">
              <ResponsiveContainer>
                <BarChart data={vault.byMarket}>
                  <CartesianGrid stroke="#1F2630" vertical={false} />
                  <XAxis dataKey="sym" stroke="#6B7280" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6B7280" fontSize={10} tickLine={false} axisLine={false} width={30} />
                  <Tooltip contentStyle={tip} cursor={{ fill: "#171C24" }} />
                  <Bar isAnimationActive={false} dataKey="oi" fill="#A3E635" radius={[3, 3, 0, 0]} />
                  <Bar isAnimationActive={false} dataKey="pnl" fill="#22C55E" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="panel rounded-lg">
            <div className="border-b border-ink-line p-4 text-sm font-semibold">Network (24h)</div>
            <div className="space-y-3 p-4 text-sm">
              {[["Active traders", vault.activeTraders24h.toLocaleString()], ["Trades", vault.trades24h.toLocaleString()], ["Liquidations", vault.liquidations24h.toLocaleString()], ["Total wallets", vault.wallets.toLocaleString()], ["Max payout / position", fmtUsd(vault.maxPayoutPerPos, 0)]].map(([k, v]) => (
                <div key={k} className="flex justify-between"><span className="text-muted-foreground">{k}</span><span className="num font-medium">{v}</span></div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel mt-4 mb-6 rounded-lg">
          <div className="border-b border-ink-line p-4 text-sm font-semibold">Top vault depositors</div>
          <Table>
            <TableHeader><TableRow className="hover:bg-transparent"><TableHead>Wallet</TableHead><TableHead className="text-right">Deposited</TableHead></TableRow></TableHeader>
            <TableBody>{vault.stakers.map((s) => (
              <TableRow key={s.wallet}><TableCell><div className="flex items-center gap-2"><WalletAvatar seed={s.wallet} /><span className="num">{s.wallet}</span></div></TableCell><TableCell className="num text-right">{fmtUsd(s.amount, 0)}</TableCell></TableRow>
            ))}</TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

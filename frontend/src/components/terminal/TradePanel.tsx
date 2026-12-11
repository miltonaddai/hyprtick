import { useState } from "react";
import { ChevronDown, Info, Shield, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PnlShareDialog } from "@/components/PnlShareDialog";
import { profile, type Market } from "@/data/mock";
import { useWallet } from "@/wallet/WalletProvider";
import { cn, fmtUsd } from "@/lib/utils";

export function TradePanel({ market }: { market: Market }) {
  const [amount, setAmount] = useState("25");
  const [lev, setLev] = useState([1000]);
  const [share, setShare] = useState(false);
  const [range, setRange] = useState("24H");
  const { session, account, setConnectOpen, setDepositOpen } = useWallet();
  const balance = account?.balance ?? 0;
  const amt = parseFloat(amount) || 0;
  const overBalance = !!session && amt > balance;
  const size = amt * lev[0];
  const liq = market.price * (1 - 1 / lev[0]);
  const pnl = { "24H": profile.pnl24h, "7D": profile.pnl7d, All: profile.pnlAll }[range] ?? 0;

  return (
    <aside className="flex w-[320px] shrink-0 flex-col gap-3 overflow-y-auto border-l border-ink-line bg-ink-panel p-3">
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="font-medium">You pay</span>
          <span>Balance <span className="num text-foreground">{session ? fmtUsd(balance) : "—"}</span></span>
        </div>
        <div className={cn("flex items-center gap-2 rounded-md border bg-ink p-2", overBalance ? "border-loss/60" : "border-ink-line")}>
          <Input value={amount} onChange={(e) => setAmount(e.target.value)} className="num h-9 border-0 bg-transparent px-1 text-xl font-semibold focus-visible:ring-0" />
          <button className="flex shrink-0 items-center gap-1.5 rounded-md bg-secondary px-2 py-1.5 text-sm font-semibold hover:bg-secondary/70">
            <span className="grid h-4 w-4 place-items-center rounded-full bg-blue-500 text-[8px] text-white">$</span> USDC <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {([["25%", 0.25], ["Half", 0.5], ["Max", 1]] as const).map(([l, f]) => (
            <Button key={l} variant="secondary" size="xs" className="h-7" disabled={!balance} onClick={() => setAmount(String(Math.floor(balance * f * 100) / 100))}>{l}</Button>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-medium text-muted-foreground">Leverage</span>
          <span className="num rounded bg-primary/15 px-1.5 py-0.5 text-sm font-bold text-primary">{lev[0].toLocaleString()}x</span>
        </div>
        <Slider min={1} max={1000} step={1} value={lev} onValueChange={setLev} />
        <div className="num mt-1.5 flex justify-between text-[10px] text-muted-foreground">
          {["1x", "100x", "250x", "500x", "750x", "1,000x"].map((t) => <span key={t}>{t}</span>)}
        </div>
      </div>

      <div className="space-y-1.5 rounded-md border border-ink-line bg-ink p-2.5 text-xs">
        <Row k="Position size" v={fmtUsd(size, 0)} />
        <Row k="Liquidation price" v={fmtUsd(liq, market.price > 1000 ? 1 : 2)} c="text-loss" />
        <Row k="Take-profit (2x)" v={fmtUsd(amt * 2, 2)} c="text-profit" />
        <Row k="Max loss" v={fmtUsd(amt, 2)} />
        <Row k="Fee (0.06%)" v={fmtUsd(size * 0.0006, 2)} />
      </div>

      {!session ? (
        <Button size="xl" className="w-full text-[15px] font-extrabold" onClick={() => setConnectOpen(true)}>Connect wallet to trade</Button>
      ) : balance <= 0 ? (
        <Button size="xl" className="w-full text-[15px] font-extrabold" onClick={() => setDepositOpen(true)}>Deposit USDC to trade</Button>
      ) : (
      <div className="grid grid-cols-2 gap-2">
        {overBalance && <p className="col-span-2 -mb-1 text-[11px] text-loss">Amount is more than your balance. <button className="font-semibold underline" onClick={() => setDepositOpen(true)}>Deposit</button></p>}
        <Button variant="long" size="xl" disabled={overBalance || amt <= 0} className="flex-col gap-0 py-2 text-[15px] font-extrabold leading-tight">LONG<span className="text-[10px] font-medium opacity-70">Win if price rises</span></Button>
        <Button variant="short" size="xl" disabled={overBalance || amt <= 0} className="flex-col gap-0 py-2 text-[15px] font-extrabold leading-tight">SHORT<span className="text-[10px] font-medium opacity-80">Win if price falls</span></Button>
      </div>
      )}

      <div className="rounded-md border border-dashed border-ink-line p-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold"><Info className="h-3.5 w-3.5 text-primary" /> One position. Two outcomes.</div>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
          Hit <span className="font-semibold text-profit">2x</span> and you take profit automatically. Touch the liquidation price and you get <span className="font-semibold text-loss">$0</span>. No funding, no stops, no margin calls.
        </p>
      </div>

      <div className="rounded-md border border-ink-line bg-ink p-2.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold">Your PnL</span>
          <Tabs value={range} onValueChange={setRange}>
            <TabsList className="gap-0.5">{["24H", "7D", "All"].map((r) => <TabsTrigger key={r} value={r} className="px-2 py-0.5 text-[11px]">{r === "All" ? "All time" : r}</TabsTrigger>)}</TabsList>
          </Tabs>
        </div>
        <div className="flex items-end justify-between">
          <div className={cn("num text-2xl font-bold", pnl >= 0 ? "text-profit" : "text-loss")}>{pnl >= 0 ? "+" : ""}{fmtUsd(pnl, 2)}</div>
          <Button variant="outline" size="xs" onClick={() => setShare(true)}><Share2 className="h-3 w-3" /> Share</Button>
        </div>
      </div>

      <div className="rounded-md border border-ink-line bg-ink p-2.5">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold"><Shield className="h-3.5 w-3.5 text-primary" /> House Rules</div>
        <ul className="space-y-1 text-[11px] text-muted-foreground">
          <li>• Every trade is against the house vault ($148.3M TVL).</li>
          <li>• Max payout per position: <span className="num text-foreground">$1,000,000</span>.</li>
          <li>• Oracle price from 3 sources, updated every 250ms.</li>
          <li>• Positions auto-close at 2x or $0. Nothing in between.</li>
        </ul>
      </div>
      <PnlShareDialog open={share} onOpenChange={setShare} />
    </aside>
  );
}

function Row({ k, v, c }: { k: string; v: string; c?: string }) {
  return <div className="flex justify-between"><span className="text-muted-foreground">{k}</span><span className={cn("num font-medium", c)}>{v}</span></div>;
}

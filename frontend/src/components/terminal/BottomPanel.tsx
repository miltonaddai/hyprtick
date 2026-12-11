import { useState } from "react";
import { Share2, Megaphone } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WalletAvatar } from "@/components/ui/avatar";
import { allTrades, megaphones, myHistory, myPositions, type TradeRow } from "@/data/mock";
import { cn, fmtUsd } from "@/lib/utils";
import { PnlShareDialog } from "@/components/PnlShareDialog";

const actionVariant = { Opened: "default", Closed: "profit", Liquidated: "loss" } as const;

function TradesTable({ rows, showWallet, onShare }: { rows: TradeRow[]; showWallet?: boolean; onShare?: () => void }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {showWallet && <TableHead>Wallet</TableHead>}
          <TableHead>Market</TableHead>
          <TableHead>Action</TableHead>
          <TableHead className="text-right">Size</TableHead>
          <TableHead className="text-right">Price</TableHead>
          <TableHead className="text-right">Held</TableHead>
          <TableHead className="text-right">Realized PnL</TableHead>
          <TableHead className="text-right">Time</TableHead>
          {onShare && <TableHead className="w-8" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.id}>
            {showWallet && (
              <TableCell><div className="flex items-center gap-2"><WalletAvatar seed={r.wallet} className="h-4 w-4" /><span className="num text-[11px]">{r.wallet}</span></div></TableCell>
            )}
            <TableCell>
              <span className="font-semibold">{r.market}</span>{" "}
              <span className={cn("text-[10px] font-bold", r.side === "LONG" ? "text-profit" : "text-loss")}>{r.side}</span>
            </TableCell>
            <TableCell><Badge variant={actionVariant[r.action]}>{r.action}</Badge></TableCell>
            <TableCell className="num text-right">{fmtUsd(r.size, 0)}</TableCell>
            <TableCell className="num text-right">{fmtUsd(r.price, r.price > 1000 ? 1 : 2)}</TableCell>
            <TableCell className="num text-right text-muted-foreground">{r.held}</TableCell>
            <TableCell className={cn("num text-right font-semibold", r.pnl === null ? "text-muted-foreground" : r.pnl >= 0 ? "text-profit" : "text-loss")}>
              {r.pnl === null ? "—" : (r.pnl >= 0 ? "+" : "") + fmtUsd(r.pnl, 0)}
            </TableCell>
            <TableCell className="num text-right text-muted-foreground">{r.time}</TableCell>
            {onShare && <TableCell><Button variant="ghost" size="icon" className="h-6 w-6" onClick={onShare}><Share2 className="h-3 w-3" /></Button></TableCell>}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function BottomPanel() {
  const [share, setShare] = useState(false);
  return (
    <Tabs defaultValue="positions" className="flex h-full min-h-0 flex-col">
      <div className="flex h-9 shrink-0 items-center border-b border-ink-line px-2">
        <TabsList>
          <TabsTrigger value="positions">Positions <span className="num ml-1.5 rounded bg-primary/15 px-1 text-[10px] text-primary">{myPositions.length}</span></TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="all">All Trades <span className="ml-1.5 h-1.5 w-1.5 animate-pulse rounded-full bg-profit" /></TabsTrigger>
          <TabsTrigger value="mega"><Megaphone className="mr-1 h-3 w-3" />Megaphones</TabsTrigger>
        </TabsList>
        <div className="num ml-auto text-[11px] text-muted-foreground">38,204,911 trades · 24h</div>
      </div>
      <TabsContent value="positions" className="min-h-0 flex-1 overflow-auto"><TradesTable rows={myPositions} onShare={() => setShare(true)} /></TabsContent>
      <TabsContent value="history" className="min-h-0 flex-1 overflow-auto"><TradesTable rows={myHistory} onShare={() => setShare(true)} /></TabsContent>
      <TabsContent value="all" className="min-h-0 flex-1 overflow-auto"><TradesTable rows={allTrades} showWallet /></TabsContent>
      <TabsContent value="mega" className="min-h-0 flex-1 overflow-auto">
        {megaphones.map((m) => (
          <div key={m.id} className="flex items-center gap-3 border-b border-border/60 px-3 py-2 hover:bg-ink-hover">
            <WalletAvatar seed={m.wallet} />
            <span className="num w-24 text-[11px] text-muted-foreground">{m.wallet}</span>
            <span className="flex-1 text-[13px]">{m.text}</span>
            <Badge variant="default">{m.tip} USDC</Badge>
            <span className="num w-8 text-right text-[11px] text-muted-foreground">{m.time}</span>
          </div>
        ))}
      </TabsContent>
      <PnlShareDialog open={share} onOpenChange={setShare} />
    </Tabs>
  );
}

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Copy, FlaskConical, LogOut, Plus, Wallet as WalletIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useWallet } from "@/wallet/WalletProvider";
import { shortAddr } from "./DepositDialog";
import { fmtUsd } from "@/lib/utils";

/** Header control: connect, show trading balance, deposit, and a small wallet menu. */
export function AccountButton() {
  const { session, account, restoring, config, setConnectOpen, setDepositOpen, disconnect } = useWallet();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (!session) {
    return (
      <Button size="sm" onClick={() => setConnectOpen(true)} disabled={restoring}>
        {restoring ? <Spinner /> : <WalletIcon />} Connect wallet
      </Button>
    );
  }

  const network = session.kind === "test" ? "Simulated funds, no real money" : session.kind === "solana" ? config?.solana.label : config?.evm.find((c) => c.chainId === session.chainId)?.label ?? "Unsupported network";

  return (
    <div className="flex items-center gap-2">
      <button onClick={() => setDepositOpen(true)} className="num hidden rounded border border-ink-line px-2.5 py-1 text-xs transition-colors hover:border-primary/40 md:block">
        <span className="text-muted-foreground">Balance </span>
        {account ? fmtUsd(account.balance) : "—"}
      </button>
      <Button size="sm" onClick={() => setDepositOpen(true)}><Plus /> Deposit</Button>
      <div ref={ref} className="relative">
        <Button size="sm" variant="secondary" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {session.icon ? <img src={session.icon} alt="" className="h-4 w-4 rounded-sm" /> : session.kind === "test" ? <FlaskConical className="text-primary" /> : <WalletIcon />}
          <span className="num">{shortAddr(session.address)}</span>
          <ChevronDown className="text-muted-foreground" />
        </Button>
        {open && (
          <div className="absolute right-0 top-full z-50 mt-1.5 w-64 rounded-lg border border-ink-line bg-card p-1.5 shadow-2xl shadow-black/60">
            <div className="px-2.5 py-2">
              <div className="text-xs font-semibold">{session.walletName}</div>
              <div className="mt-0.5 text-[11px] text-muted-foreground">{network}</div>
              <div className="num mt-2 break-all text-[11px] text-muted-foreground">{session.address}</div>
            </div>
            <div className="my-1 h-px bg-ink-line" />
            <MenuItem
              onClick={() => {
                navigator.clipboard.writeText(session.address);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
            >
              {copied ? <Check className="h-3.5 w-3.5 text-profit" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied" : "Copy address"}
            </MenuItem>
            <MenuItem onClick={() => { setOpen(false); setDepositOpen(true); }}><Plus className="h-3.5 w-3.5" /> Deposit USDC</MenuItem>
            <MenuItem onClick={() => { setOpen(false); disconnect(); }} className="text-loss"><LogOut className="h-3.5 w-3.5" /> Disconnect</MenuItem>
          </div>
        )}
      </div>
    </div>
  );
}

function MenuItem({ children, onClick, className }: { children: ReactNode; onClick: () => void; className?: string }) {
  return (
    <button onClick={onClick} className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs font-medium transition-colors hover:bg-ink-hover ${className ?? ""}`}>
      {children}
    </button>
  );
}

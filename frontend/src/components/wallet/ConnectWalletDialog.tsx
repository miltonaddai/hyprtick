import { useState, type ReactNode } from "react";
import { useConnectors, type Connector } from "wagmi";
import type { Wallet } from "@wallet-standard/base";
import { ArrowUpRight, FlaskConical, Wallet as WalletIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useSolanaWallets } from "@/wallet/solana";
import { friendlyError, useWallet } from "@/wallet/WalletProvider";
import { cn } from "@/lib/utils";

const INSTALL = {
  solana: [
    { name: "Phantom", url: "https://phantom.com/download" },
    { name: "Solflare", url: "https://solflare.com/download" },
    { name: "Backpack", url: "https://backpack.app/download" },
  ],
  evm: [
    { name: "MetaMask", url: "https://metamask.io/download" },
    { name: "Rabby", url: "https://rabby.io" },
    { name: "Coinbase Wallet", url: "https://www.coinbase.com/wallet/downloads" },
  ],
};

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</h3>
        {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
      </div>
      <div className="space-y-1.5">{children}</div>
    </div>
  );
}

function WalletRow({ name, icon, busy, disabled, onClick }: { name: string; icon?: string; busy: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center gap-3 rounded-md border border-ink-line bg-ink px-3 py-2.5 text-left text-sm font-medium transition-colors hover:border-primary/40 hover:bg-ink-hover disabled:cursor-not-allowed disabled:opacity-60"
    >
      {icon ? <img src={icon} alt="" className="h-6 w-6 rounded" /> : <span className="grid h-6 w-6 place-items-center rounded bg-secondary"><WalletIcon className="h-3.5 w-3.5" /></span>}
      <span className="flex-1">{name}</span>
      {busy ? <Spinner className="h-4 w-4 text-muted-foreground" /> : <span className="text-[11px] text-profit">Detected</span>}
    </button>
  );
}

function InstallLinks({ items }: { items: { name: string; url: string }[] }) {
  return (
    <div className="rounded-md border border-dashed border-ink-line px-3 py-2.5 text-xs text-muted-foreground">
      No wallet found in this browser. Install one:
      <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
        {items.map((i) => (
          <a key={i.name} href={i.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-medium text-foreground hover:text-primary">
            {i.name} <ArrowUpRight className="h-3 w-3" />
          </a>
        ))}
      </div>
    </div>
  );
}

export function ConnectWalletDialog() {
  const { connectOpen, setConnectOpen, setDepositOpen, connectSolana, connectEvm, connectTest, config } = useWallet();
  const solanaWallets = useSolanaWallets();
  const allConnectors = useConnectors();
  // Hide the generic "Injected" fallback when EIP-6963 found named wallets.
  const named = allConnectors.filter((c) => c.id !== "injected");
  const evmConnectors = named.length ? named : allConnectors.filter(() => typeof window !== "undefined" && "ethereum" in window);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const testnet = config?.network !== "mainnet";

  const run = (key: string, fn: () => Promise<void>) => async () => {
    setBusy(key);
    setError(null);
    try {
      await fn();
      setConnectOpen(false);
      setDepositOpen(true);
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Dialog open={connectOpen} onOpenChange={(o) => { setConnectOpen(o); if (!o) setError(null); }}>
      <DialogContent className="max-w-md gap-5">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Connect a wallet
            {config && <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-bold uppercase", testnet ? "bg-amber-400/15 text-amber-300" : "bg-profit/15 text-profit")}>{testnet ? "Testnet" : "Mainnet"}</span>}
          </DialogTitle>
          <DialogDescription>Deposit USDC from a Solana or EVM wallet to start trading.</DialogDescription>
        </DialogHeader>

        <Section title="Solana" hint={config?.solana.label}>
          {solanaWallets.length ? (
            solanaWallets.map((w: Wallet) => (
              <WalletRow key={w.name} name={w.name} icon={w.icon} busy={busy === `sol:${w.name}`} disabled={!!busy} onClick={run(`sol:${w.name}`, () => connectSolana(w))} />
            ))
          ) : (
            <InstallLinks items={INSTALL.solana} />
          )}
        </Section>

        <Section title="EVM" hint={config?.evm.map((c) => c.label).join(" · ")}>
          {evmConnectors.length ? (
            evmConnectors.map((c: Connector) => (
              <WalletRow key={c.uid} name={c.id === "injected" ? "Browser wallet" : c.name} icon={c.icon} busy={busy === `evm:${c.uid}`} disabled={!!busy} onClick={run(`evm:${c.uid}`, () => connectEvm(c))} />
            ))
          ) : (
            <InstallLinks items={INSTALL.evm} />
          )}
        </Section>

        <div className="relative text-center text-[11px] text-muted-foreground before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-ink-line">
          <span className="relative bg-card px-2">or try it without a wallet</span>
        </div>

        <div className="rounded-lg border border-primary/30 bg-primary/[0.04] p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-primary/15 text-primary"><FlaskConical className="h-4 w-4" /></span>
            <div className="flex-1">
              <div className="text-sm font-semibold">Test wallet</div>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Starts with <span className="num font-semibold text-foreground">{(config?.testWallet.startingBalance ?? 10_000).toLocaleString()} USDC</span> of test funds. No extension or real money involved.
              </p>
            </div>
          </div>
          <Button className="mt-3 w-full" onClick={run("test", connectTest)} disabled={!!busy}>
            {busy === "test" ? <Spinner /> : <FlaskConical />} Connect test wallet
          </Button>
        </div>

        {error && <p className="rounded-md border border-loss/30 bg-loss/10 px-3 py-2 text-xs text-loss">{error}</p>}
      </DialogContent>
    </Dialog>
  );
}

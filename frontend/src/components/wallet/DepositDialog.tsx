import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, Check, FlaskConical, Info, RefreshCw, Wallet as WalletIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import { friendlyError, useWallet, type DepositOutcome, type DepositStep } from "@/wallet/WalletProvider";
import { cn, fmtUsd } from "@/lib/utils";

export const shortAddr = (a: string) => (a.startsWith("test_") ? `test…${a.slice(-4)}` : `${a.slice(0, 4)}…${a.slice(-4)}`);
const fmtUsdc = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const STEPS: Record<"test" | "chain", { key: DepositStep; label: string }[]> = {
  test: [{ key: "crediting", label: "Moving test USDC to your trading balance" }],
  chain: [
    { key: "wallet", label: "Approve the transfer in your wallet" },
    { key: "confirming", label: "Waiting for the network to confirm" },
    { key: "crediting", label: "Adding USDC to your trading balance" },
  ],
};

export function DepositDialog() {
  const { depositOpen, setDepositOpen, session, account, config, walletUsdc, deposit } = useWallet();
  const [chainId, setChainId] = useState<number | undefined>();
  const [inWallet, setInWallet] = useState<number | null>(null);
  const [loadingBal, setLoadingBal] = useState(false);
  const [amount, setAmount] = useState("");
  const [step, setStep] = useState<DepositStep | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<DepositOutcome | null>(null);

  const kind = session?.kind;
  const evmChains = config?.evm ?? [];

  // Default the EVM network to the wallet's current chain when supported.
  useEffect(() => {
    if (kind !== "evm" || !evmChains.length) return;
    setChainId((cur) => cur ?? (evmChains.some((c) => c.chainId === session?.chainId) ? session?.chainId : evmChains[0].chainId));
  }, [kind, session?.chainId, evmChains]);

  const loadBalance = useCallback(async () => {
    if (!session || (session.kind === "evm" && !chainId)) return;
    setLoadingBal(true);
    try {
      setInWallet(await walletUsdc(chainId));
    } catch {
      setInWallet(null);
    } finally {
      setLoadingBal(false);
    }
  }, [session, chainId, walletUsdc]);

  useEffect(() => {
    if (depositOpen) loadBalance();
  }, [depositOpen, loadBalance]);

  useEffect(() => {
    if (!depositOpen) {
      setAmount("");
      setError(null);
      setDone(null);
      setStep(null);
    }
  }, [depositOpen]);

  if (!session) return null;

  const value = Number(amount);
  const valid = amount.trim() !== "" && Number.isFinite(value) && value > 0;
  const tooMuch = valid && inWallet !== null && value > inWallet + 1e-9;
  const depositAddress = kind === "solana" ? config?.solana.depositAddress : kind === "evm" ? evmChains.find((c) => c.chainId === chainId)?.depositAddress : "test";
  const enabled = !!depositAddress;
  const busy = step !== null;
  const steps = STEPS[kind === "test" ? "test" : "chain"];
  const networkLabel = kind === "test" ? "Simulated" : kind === "solana" ? config?.solana.label : evmChains.find((c) => c.chainId === chainId)?.label;
  const feeToken = kind === "solana" ? "SOL" : "ETH";

  const setFraction = (f: number) => inWallet !== null && setAmount(String(Math.floor(inWallet * f * 100) / 100));

  const submit = async () => {
    setError(null);
    try {
      const r = await deposit(value, { chainId, onStep: setStep });
      setDone(r);
      setInWallet((b) => (b === null ? b : Math.max(0, b - r.deposit.amount)));
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setStep(null);
    }
  };

  let cta = "Deposit";
  if (!enabled) cta = "Deposits not enabled";
  else if (!valid) cta = "Enter an amount";
  else if (tooMuch) cta = "Not enough USDC in wallet";

  return (
    <Dialog open={depositOpen} onOpenChange={(o) => !busy && setDepositOpen(o)}>
      <DialogContent className="max-w-md gap-5" onInteractOutside={(e) => busy && e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Deposit USDC</DialogTitle>
          <DialogDescription>USDC you deposit becomes your trading balance.</DialogDescription>
        </DialogHeader>

        {done ? (
          <div className="py-2 text-center">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-profit/15 text-profit"><Check className="h-6 w-6" /></div>
            <div className="num mt-4 text-2xl font-bold">+{fmtUsdc(done.deposit.amount)} USDC</div>
            <p className="mt-1 text-sm text-muted-foreground">
              Trading balance is now <span className="num font-semibold text-foreground">{fmtUsd(done.account.balance)}</span>
            </p>
            {done.explorerUrl && (
              <a href={done.explorerUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                View transaction <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
            <div className="mt-6 grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => { setDone(null); setAmount(""); }}>Deposit more</Button>
              <Button onClick={() => setDepositOpen(false)}>Start trading</Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 rounded-md border border-ink-line bg-ink px-3 py-2.5">
              {session.icon ? (
                <img src={session.icon} alt="" className="h-7 w-7 rounded" />
              ) : (
                <span className="grid h-7 w-7 place-items-center rounded bg-primary/15 text-primary">{kind === "test" ? <FlaskConical className="h-4 w-4" /> : <WalletIcon className="h-4 w-4" />}</span>
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium">{session.walletName}</div>
                <div className="num text-[11px] text-muted-foreground">{shortAddr(session.address)} · {networkLabel}</div>
              </div>
            </div>

            {kind === "evm" && evmChains.length > 1 && (
              <div>
                <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">Send from</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {evmChains.map((c) => (
                    <button
                      key={c.chainId}
                      disabled={busy}
                      onClick={() => { setChainId(c.chainId); setInWallet(null); }}
                      className={cn("rounded-md border px-3 py-2 text-xs font-medium transition-colors", chainId === c.chainId ? "border-primary/60 bg-primary/10 text-foreground" : "border-ink-line bg-ink text-muted-foreground hover:text-foreground")}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="font-medium">Amount</span>
                <button onClick={loadBalance} disabled={loadingBal} className="flex items-center gap-1 hover:text-foreground">
                  In wallet <span className="num text-foreground">{inWallet === null ? "—" : fmtUsdc(inWallet)} USDC</span>
                  <RefreshCw className={cn("h-3 w-3", loadingBal && "animate-spin")} />
                </button>
              </div>
              <div className={cn("flex items-center gap-2 rounded-md border bg-ink p-2", tooMuch ? "border-loss/60" : "border-ink-line")}>
                <Input
                  autoFocus
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  disabled={busy}
                  onChange={(e) => /^\d*\.?\d{0,6}$/.test(e.target.value) && setAmount(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && enabled && valid && !tooMuch && !busy && submit()}
                  className="num h-10 border-0 bg-transparent px-1 text-2xl font-semibold focus-visible:ring-0"
                />
                <span className="flex shrink-0 items-center gap-1.5 rounded-md bg-secondary px-2 py-1.5 text-sm font-semibold">
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-blue-500 text-[8px] text-white">$</span> USDC
                </span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {([["25%", 0.25], ["50%", 0.5], ["Max", 1]] as const).map(([l, f]) => (
                  <Button key={l} variant="secondary" size="xs" className="h-7" disabled={busy || !inWallet} onClick={() => setFraction(f)}>{l}</Button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 rounded-md border border-ink-line bg-ink p-2.5 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Trading balance</span><span className="num">{fmtUsd(account?.balance ?? 0)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">After deposit</span><span className="num font-semibold text-profit">{fmtUsd((account?.balance ?? 0) + (valid ? value : 0))}</span></div>
              {kind !== "test" && <div className="flex justify-between"><span className="text-muted-foreground">Network fee</span><span>Paid in {feeToken} by your wallet</span></div>}
            </div>

            {busy && (
              <ol className="space-y-2 text-xs">
                {steps.map((s, i) => {
                  const cur = steps.findIndex((x) => x.key === step);
                  const state = i < cur ? "done" : i === cur ? "active" : "todo";
                  return (
                    <li key={s.key} className={cn("flex items-center gap-2", state === "todo" && "text-muted-foreground")}>
                      {state === "done" ? <Check className="h-3.5 w-3.5 text-profit" /> : state === "active" ? <Spinner className="h-3.5 w-3.5 text-primary" /> : <span className="h-3.5 w-3.5 rounded-full border border-ink-line" />}
                      {s.label}
                    </li>
                  );
                })}
              </ol>
            )}

            {error && <p className="rounded-md border border-loss/30 bg-loss/10 px-3 py-2 text-xs text-loss">{error}</p>}

            {!enabled && (
              <p className="flex gap-2 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-200">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Deposits from {kind === "solana" ? "Solana" : "EVM"} wallets aren't enabled yet. Use a test wallet to try trading.
                  {import.meta.env.DEV && <> Set <code className="num">{kind === "solana" ? "SOLANA" : "EVM"}_DEPOSIT_ADDRESS</code> in <code className="num">backend/.env</code> to enable them.</>}
                </span>
              </p>
            )}

            <Button size="xl" className="w-full" disabled={!enabled || !valid || tooMuch || busy} onClick={submit}>
              {busy ? <><Spinner /> Depositing…</> : cta}
            </Button>

            {kind !== "test" && config?.network === "testnet" && enabled && (
              <p className="text-center text-[11px] text-muted-foreground">
                Need test USDC? Get some free from the{" "}
                <a href="https://faucet.circle.com" target="_blank" rel="noreferrer" className="font-medium text-foreground hover:text-primary">Circle faucet</a>.
              </p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

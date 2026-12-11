import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider, useConnection, type Connector } from "wagmi";
import { connect as wagmiConnect, disconnect as wagmiDisconnect, getConnection, switchChain, waitForTransactionReceipt, writeContract } from "wagmi/actions";
import { erc20Abi } from "viem";
import { getWallets } from "@wallet-standard/app";
import type { Wallet, WalletAccount } from "@wallet-standard/base";
import { api, type Account, type ChainConfig, type Deposit, type WalletKind } from "@/lib/api";
import { wagmiConfig } from "./evm";
import { connectSolanaWallet, disconnectSolanaWallet, findSolanaWallet, isSolanaWallet, onSolanaAccountsChange, sendSolanaUsdc } from "./solana";
import { ConnectWalletDialog } from "@/components/wallet/ConnectWalletDialog";
import { DepositDialog } from "@/components/wallet/DepositDialog";
import { LoadingScreen } from "@/components/ui/spinner";

export type Session = { kind: WalletKind; address: string; walletName: string; icon?: string; chainId?: number };
export type DepositStep = "wallet" | "confirming" | "crediting";
export type DepositOutcome = { deposit: Deposit; account: Account; explorerUrl: string | null };

type Stored = { kind: "solana"; wallet: string } | { kind: "evm" } | { kind: "test"; address: string };
type Pending = { kind: "solana" | "evm"; address: string; txId: string; chainId?: number };
type EvmChainId = (typeof wagmiConfig.chains)[number]["id"];

const STORED_KEY = "hyprtick.wallet";
const PENDING_KEY = "hyprtick.pendingDeposits";
// Keys used before the rename to Hyprtick; read as a fallback so existing sessions survive.
const LEGACY_KEYS: Record<string, string> = { [STORED_KEY]: "tradetick.wallet", [PENDING_KEY]: "tradetick.pendingDeposits" };
const readJson = <T,>(k: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(k) ?? (LEGACY_KEYS[k] ? localStorage.getItem(LEGACY_KEYS[k]) : null);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const writeJson = (k: string, v: unknown) => (v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)));

type Ctx = {
  config: ChainConfig | null;
  session: Session | null;
  restoring: boolean;
  account: Account | null;
  refreshAccount: () => Promise<void>;
  connectSolana: (w: Wallet) => Promise<void>;
  connectEvm: (c: Connector) => Promise<void>;
  connectTest: () => Promise<void>;
  disconnect: () => Promise<void>;
  walletUsdc: (chainId?: number) => Promise<number>;
  deposit: (amount: number, opts: { chainId?: number; onStep?: (s: DepositStep) => void }) => Promise<DepositOutcome>;
  connectOpen: boolean;
  setConnectOpen: (o: boolean) => void;
  depositOpen: boolean;
  setDepositOpen: (o: boolean) => void;
  /** Opens the deposit dialog, or the connect dialog first if no wallet is connected. */
  openDeposit: () => void;
};

const WalletCtx = createContext<Ctx | null>(null);

export function useWallet() {
  const c = useContext(WalletCtx);
  if (!c) throw new Error("useWallet must be used inside <WalletProvider>");
  return c;
}

/** Turns wallet / RPC errors into a sentence a person can act on. */
export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? (e as { shortMessage?: string }).shortMessage ?? e.message : String(e);
  if (/reject|denied|cancel|declined/i.test(msg)) return "You cancelled the request in your wallet.";
  if (/insufficient funds|insufficient lamports|0x1\b|attempt to debit/i.test(msg)) return "Your wallet doesn't have enough funds to cover the amount plus the network fee.";
  if (/blockhash not found/i.test(msg)) return "The transaction expired before it was sent. Try again.";
  return msg.length > 220 ? msg.slice(0, 220) + "…" : msg;
}

const queryClient = new QueryClient();

/** Shortest time the full-screen loader stays up, so fast operations don't just flash it. */
const MIN_LOADER_MS = 600;

export function WalletProvider({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <WalletState>{children}</WalletState>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

function WalletState({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ChainConfig | null>(null);
  const [stored, setStoredState] = useState<Stored | null>(() => readJson<Stored | null>(STORED_KEY, null));
  const [sol, setSol] = useState<{ wallet: Wallet; account: WalletAccount } | null>(null);
  const [restoring, setRestoring] = useState(stored?.kind === "solana");
  const [account, setAccount] = useState<Account | null>(null);
  const [connectOpen, setConnectOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);
  const evm = useConnection();

  /** Runs fn behind the full-screen loader, keeping it visible for at least MIN_LOADER_MS. */
  const withLoader = useCallback(async <T,>(label: string, fn: () => Promise<T>): Promise<T> => {
    setLoading(label);
    const started = Date.now();
    try {
      return await fn();
    } finally {
      const left = MIN_LOADER_MS - (Date.now() - started);
      if (left > 0) await new Promise((r) => setTimeout(r, left));
      setLoading(null);
    }
  }, []);

  const setStored = useCallback((s: Stored | null) => {
    writeJson(STORED_KEY, s);
    setStoredState(s);
  }, []);

  useEffect(() => {
    api.config().then(setConfig).catch((e) => console.error("Could not load chain config", e));
  }, []);

  // Restore a previously connected Solana wallet without prompting.
  useEffect(() => {
    if (stored?.kind !== "solana" || sol) return;
    let done = false;
    const attempt = async (w: Wallet) => {
      if (done) return;
      done = true;
      try {
        const acc = await connectSolanaWallet(w, true);
        if (acc) setSol({ wallet: w, account: acc });
      } catch {
        /* not authorised any more: stay disconnected */
      } finally {
        setRestoring(false);
      }
    };
    const found = findSolanaWallet(stored.wallet);
    if (found) {
      attempt(found);
      return;
    }
    // Extensions can register after the app boots.
    const off = getWallets().on("register", (...ws) => {
      const w = ws.find((x) => x.name === stored.wallet && isSolanaWallet(x));
      if (w) attempt(w);
    });
    const t = setTimeout(() => {
      done = true;
      setRestoring(false);
    }, 3000);
    return () => {
      off();
      clearTimeout(t);
    };
  }, [stored, sol]);

  // Follow account switches / disconnects made inside the Solana extension.
  useEffect(() => {
    if (!sol) return;
    return onSolanaAccountsChange(sol.wallet, (accounts) => {
      const next = accounts.find((a) => a.chains.some((c) => c.startsWith("solana:"))) ?? accounts[0];
      setSol(next ? { wallet: sol.wallet, account: next } : null);
    });
  }, [sol]);

  const session: Session | null = useMemo(() => {
    if (stored?.kind === "test") return { kind: "test", address: stored.address, walletName: "Test wallet" };
    if (stored?.kind === "solana" && sol) return { kind: "solana", address: sol.account.address, walletName: sol.wallet.name, icon: sol.wallet.icon };
    if (stored?.kind === "evm" && evm.status === "connected" && evm.address)
      return { kind: "evm", address: evm.address, walletName: evm.connector?.name ?? "Wallet", icon: evm.connector?.icon, chainId: evm.chainId };
    return null;
  }, [stored, sol, evm.status, evm.address, evm.connector, evm.chainId]);

  const sessionKey = session ? `${session.kind}:${session.address}` : null;
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const refreshAccount = useCallback(async () => {
    const s = sessionRef.current;
    if (!s) return setAccount(null);
    try {
      const a = await api.account(s.kind, s.address);
      if (sessionRef.current?.address === s.address) setAccount(a);
    } catch (e) {
      console.error("Could not load account", e);
      // A test wallet the server no longer knows about (e.g. data wiped): drop it.
      if (s.kind === "test") setStored(null);
    }
  }, [setStored]);

  // Load the trading account whenever the wallet changes, and retry deposits left pending.
  useEffect(() => {
    setAccount(null);
    if (!sessionKey) return;
    refreshAccount();
    const s = sessionRef.current!;
    const pending = readJson<Pending[]>(PENDING_KEY, []).filter((p) => p.address.toLowerCase() === s.address.toLowerCase());
    pending.forEach(async (p) => {
      try {
        const r = await api.depositOnchain(p);
        if (r.status === "pending") return;
      } catch {
        /* invalid or already handled: stop retrying */
      }
      writeJson(PENDING_KEY, readJson<Pending[]>(PENDING_KEY, []).filter((x) => x.txId !== p.txId));
      refreshAccount();
    });
  }, [sessionKey, refreshAccount]);

  const connectSolana = useCallback(
    (w: Wallet) => withLoader(`Connecting ${w.name}`, async () => {
      const acc = await connectSolanaWallet(w);
      if (!acc) throw new Error("The wallet didn't share an account.");
      if (getConnection(wagmiConfig).status === "connected") await wagmiDisconnect(wagmiConfig).catch(() => {});
      setSol({ wallet: w, account: acc });
      setStored({ kind: "solana", wallet: w.name });
    }),
    [setStored, withLoader]
  );

  const connectEvm = useCallback(
    (c: Connector) => withLoader(`Connecting ${c.id === "injected" ? "wallet" : c.name}`, async () => {
      if (getConnection(wagmiConfig).status === "connected") await wagmiDisconnect(wagmiConfig).catch(() => {});
      await wagmiConnect(wagmiConfig, { connector: c });
      if (sol) disconnectSolanaWallet(sol.wallet).catch(() => {});
      setSol(null);
      setStored({ kind: "evm" });
    }),
    [sol, setStored, withLoader]
  );

  const connectTest = useCallback(() => withLoader("Creating test wallet", async () => {
    const { address } = await api.createTestWallet();
    if (getConnection(wagmiConfig).status === "connected") await wagmiDisconnect(wagmiConfig).catch(() => {});
    if (sol) disconnectSolanaWallet(sol.wallet).catch(() => {});
    setSol(null);
    setStored({ kind: "test", address });
  }), [sol, setStored, withLoader]);

  const disconnect = useCallback(() => withLoader("Disconnecting", async () => {
    if (stored?.kind === "evm") await wagmiDisconnect(wagmiConfig).catch(() => {});
    if (sol) await disconnectSolanaWallet(sol.wallet).catch(() => {});
    setSol(null);
    setStored(null);
    setDepositOpen(false);
  }), [stored, sol, setStored, withLoader]);

  const walletUsdc = useCallback(
    async (chainId?: number) => {
      const s = sessionRef.current;
      if (!s) return 0;
      return (await api.walletUsdc(s.kind, s.address, s.kind === "evm" ? chainId : undefined)).usdc;
    },
    []
  );

  const deposit = useCallback<Ctx["deposit"]>(
    async (amount, { chainId, onStep }) => {
      const s = sessionRef.current;
      if (!s || !config) throw new Error("Connect a wallet first.");
      if (!(amount > 0)) throw new Error("Enter an amount greater than 0.");

      if (s.kind === "test") {
        onStep?.("crediting");
        const r = await api.depositTest(s.address, amount);
        if (r.status !== "credited") throw new Error("Deposit failed.");
        setAccount(r.account);
        return { deposit: r.deposit, account: r.account, explorerUrl: null };
      }

      const micro = BigInt(Math.round(amount * 1_000_000));
      let pending: Pending;
      let explorerUrl: string;

      if (s.kind === "solana") {
        const to = config.solana.depositAddress;
        if (!to) throw new Error("Deposits from Solana wallets aren't enabled yet.");
        if (!sol) throw new Error("Reconnect your Solana wallet.");
        onStep?.("wallet");
        const signature = await sendSolanaUsdc(sol.wallet, sol.account, config.solana.chain, to, config.solana.usdcMint, micro);
        pending = { kind: "solana", address: s.address, txId: signature };
        explorerUrl = config.solana.explorerTx + signature + (config.solana.chain === "solana:devnet" ? "?cluster=devnet" : "");
      } else {
        const chain = config.evm.find((c) => c.chainId === chainId);
        if (!chain) throw new Error("Pick a network to deposit from.");
        if (!chain.depositAddress) throw new Error("Deposits from EVM wallets aren't enabled yet.");
        onStep?.("wallet");
        const id = chain.chainId as EvmChainId;
        if (getConnection(wagmiConfig).chainId !== id) await switchChain(wagmiConfig, { chainId: id });
        const hash = await writeContract(wagmiConfig, { address: chain.usdc, abi: erc20Abi, functionName: "transfer", args: [chain.depositAddress, micro], chainId: id });
        pending = { kind: "evm", address: s.address, txId: hash, chainId: chain.chainId };
        explorerUrl = chain.explorerTx + hash;
        writeJson(PENDING_KEY, [...readJson<Pending[]>(PENDING_KEY, []), pending]);
        onStep?.("confirming");
        await waitForTransactionReceipt(wagmiConfig, { hash, chainId: id });
      }

      if (s.kind === "solana") {
        writeJson(PENDING_KEY, [...readJson<Pending[]>(PENDING_KEY, []), pending]);
        onStep?.("confirming");
      }
      // The server checks the transfer on-chain before crediting; each call waits up to ~40s.
      for (let i = 0; i < 4; i++) {
        if (i === 0 && s.kind === "evm") onStep?.("crediting");
        const r = await api.depositOnchain(pending);
        if (r.status === "credited") {
          writeJson(PENDING_KEY, readJson<Pending[]>(PENDING_KEY, []).filter((x) => x.txId !== pending.txId));
          setAccount(r.account);
          return { deposit: r.deposit, account: r.account, explorerUrl };
        }
      }
      throw new Error("Your transfer was sent but hasn't confirmed yet. It will be added to your balance automatically once it does.");
    },
    [config, sol]
  );

  const openDeposit = useCallback(() => (sessionRef.current ? setDepositOpen(true) : setConnectOpen(true)), []);

  const value: Ctx = {
    config, session, restoring, account, refreshAccount,
    connectSolana, connectEvm, connectTest, disconnect, walletUsdc, deposit,
    connectOpen, setConnectOpen, depositOpen, setDepositOpen, openDeposit,
  };

  return (
    <WalletCtx.Provider value={value}>
      {children}
      <ConnectWalletDialog />
      <DepositDialog />
      <LoadingScreen show={!!loading} label={loading ?? undefined} />
    </WalletCtx.Provider>
  );
}

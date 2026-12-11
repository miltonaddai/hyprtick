import { randomBytes } from "node:crypto";
import { Router, type Request, type Response, type NextFunction } from "express";
import { NETWORK, TEST_WALLET_START_USDC, depositAddress, evmChains, isEvmAddress, isSolanaAddress, solana } from "./config.js";
import { evmUsdcBalance, solanaLatestBlockhash, solanaSendRaw, solanaUsdcBalance, verifyEvmDeposit, verifySolanaDeposit } from "./chain.js";
import { accountId, db, ensureAccount, findDepositByTx, recordDeposit, save, toMicro, toUsdc, type Account, type AccountKind } from "./store.js";

export const wallet = Router();

const wrap = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => fn(req, res).catch(next);
const bad = (res: Response, status: number, error: string) => res.status(status).json({ error });

const TEST_PREFIX = "test_";
const isTestAddress = (a: unknown): a is string => typeof a === "string" && /^test_[0-9a-f]{24}$/.test(a);
const validAddress = (kind: AccountKind, a: unknown) => (kind === "solana" ? isSolanaAddress(a) : kind === "evm" ? isEvmAddress(a) : isTestAddress(a));
const isKind = (k: unknown): k is AccountKind => k === "solana" || k === "evm" || k === "test";

function view(a: Account) {
  const deposits = db.deposits
    .filter((d) => d.accountId === a.id)
    .slice(-10)
    .reverse()
    .map((d) => ({ ...d, amount: toUsdc(d.amount) }));
  return { id: a.id, kind: a.kind, address: a.address, balance: toUsdc(a.balance), deposits };
}

// Public chain + deposit configuration for the frontend.
wallet.get("/config", (_req, res) => {
  res.json({
    network: NETWORK,
    solana: { chain: solana.chain, label: solana.label, usdcMint: solana.usdcMint, explorerTx: solana.explorerTx, depositAddress: depositAddress.solana },
    evm: evmChains.map((c) => ({ chainId: c.chainId, label: c.label, usdc: c.usdc, explorerTx: c.explorerTx, depositAddress: depositAddress.evm })),
    testWallet: { startingBalance: TEST_WALLET_START_USDC },
  });
});

// Create a simulated wallet holding 10,000 test USDC.
wallet.post("/test-wallets", (_req, res) => {
  const address = TEST_PREFIX + randomBytes(12).toString("hex");
  db.testWallets[address] = { usdc: toMicro(TEST_WALLET_START_USDC), createdAt: Date.now() };
  ensureAccount("test", address);
  save();
  res.status(201).json({ address, usdc: TEST_WALLET_START_USDC });
});

// Register (or fetch) the trading account for a connected wallet.
wallet.post("/accounts", (req, res) => {
  const { kind, address } = req.body ?? {};
  if (!isKind(kind) || !validAddress(kind, address)) return bad(res, 400, "Invalid wallet kind or address.");
  if (kind === "test" && !db.testWallets[address]) return bad(res, 404, "Test wallet not found.");
  res.json(view(ensureAccount(kind, address)));
});

wallet.get("/accounts/:kind/:address", (req, res) => {
  const { kind, address } = req.params;
  if (!isKind(kind) || !validAddress(kind, address)) return bad(res, 400, "Invalid wallet kind or address.");
  const a = db.accounts[accountId(kind, address)];
  if (!a) return bad(res, 404, "Account not found.");
  res.json(view(a));
});

// USDC held in the wallet itself (not yet deposited).
wallet.get(
  "/wallet-balance",
  wrap(async (req, res) => {
    const { kind, address } = req.query;
    if (!isKind(kind) || !validAddress(kind, address)) return bad(res, 400, "Invalid wallet kind or address.");
    const addr = address as string;
    if (kind === "test") {
      const w = db.testWallets[addr];
      if (!w) return bad(res, 404, "Test wallet not found.");
      return res.json({ usdc: toUsdc(w.usdc) });
    }
    if (kind === "solana") return res.json({ usdc: toUsdc(await solanaUsdcBalance(addr)) });
    const chain = evmChains.find((c) => c.chainId === Number(req.query.chainId));
    if (!chain) return bad(res, 400, "Unsupported chain.");
    res.json({ usdc: toUsdc(await evmUsdcBalance(chain, addr)) });
  })
);

wallet.get("/solana/blockhash", wrap(async (_req, res) => res.json(await solanaLatestBlockhash())));

wallet.post(
  "/solana/send",
  wrap(async (req, res) => {
    const tx = req.body?.transaction;
    if (typeof tx !== "string" || tx.length > 4000) return bad(res, 400, "Invalid transaction.");
    res.json({ signature: await solanaSendRaw(tx) });
  })
);

// Move test USDC from a test wallet into its trading balance.
wallet.post("/deposits/test", (req, res) => {
  const { address, amount } = req.body ?? {};
  if (!isTestAddress(address)) return bad(res, 400, "Invalid test wallet.");
  const w = db.testWallets[address];
  if (!w) return bad(res, 404, "Test wallet not found.");
  const micro = toMicro(Number(amount));
  if (!Number.isFinite(micro) || micro <= 0) return bad(res, 400, "Enter an amount greater than 0.");
  if (micro > w.usdc) return bad(res, 400, "Not enough USDC in the test wallet.");
  const account = ensureAccount("test", address);
  w.usdc -= micro;
  const deposit = recordDeposit({ accountId: account.id, source: "test", network: "test", txId: null, amount: micro });
  res.status(201).json({ status: "credited", deposit: { ...deposit, amount: toUsdc(micro) }, account: view(account) });
});

// Verify an on-chain USDC transfer to the deposit address, then credit the trading balance once.
const inFlight = new Set<string>();
wallet.post(
  "/deposits",
  wrap(async (req, res) => {
    const { kind, address, txId, chainId } = req.body ?? {};
    if ((kind !== "solana" && kind !== "evm") || !validAddress(kind, address)) return bad(res, 400, "Invalid wallet kind or address.");
    if (typeof txId !== "string" || !(kind === "solana" ? /^[1-9A-HJ-NP-Za-km-z]{64,90}$/ : /^0x[0-9a-fA-F]{64}$/).test(txId)) return bad(res, 400, "Invalid transaction id.");

    const to = depositAddress[kind as "solana" | "evm"];
    if (!to) return bad(res, 503, `Deposits from ${kind === "solana" ? "Solana" : "EVM"} wallets are not configured on this server.`);
    const chain = kind === "evm" ? evmChains.find((c) => c.chainId === Number(chainId)) : undefined;
    if (kind === "evm" && !chain) return bad(res, 400, "Unsupported chain.");
    const network = kind === "solana" ? solana.chain : `eip155:${chain!.chainId}`;

    const account = ensureAccount(kind, address);
    const existing = findDepositByTx(network, txId);
    if (existing) {
      if (existing.accountId !== account.id) return bad(res, 409, "This transaction was already credited to another account.");
      return res.json({ status: "credited", deposit: { ...existing, amount: toUsdc(existing.amount) }, account: view(account) });
    }

    const key = `${network}:${txId}`;
    if (inFlight.has(key)) return res.status(202).json({ status: "pending" });
    inFlight.add(key);
    try {
      const v = kind === "solana" ? await verifySolanaDeposit(txId, address, to) : await verifyEvmDeposit(chain!, txId, address, to);
      if (v.status === "pending") return res.status(202).json({ status: "pending" });
      if (v.status === "invalid") return bad(res, 422, v.reason);
      // Re-check after the await so a transaction is never credited twice.
      const again = findDepositByTx(network, txId);
      const deposit = again ?? recordDeposit({ accountId: account.id, source: kind, network, txId, amount: v.amount });
      res.status(again ? 200 : 201).json({ status: "credited", deposit: { ...deposit, amount: toUsdc(deposit.amount) }, account: view(account) });
    } finally {
      inFlight.delete(key);
    }
  })
);

wallet.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[wallet]", err);
  bad(res, 502, err instanceof Error ? err.message : "Upstream error.");
});

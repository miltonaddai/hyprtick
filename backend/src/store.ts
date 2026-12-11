import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Small JSON-file store so balances survive restarts. Amounts are integer micro-USDC (6 decimals).

export type AccountKind = "solana" | "evm" | "test";

export type Account = { id: string; kind: AccountKind; address: string; balance: number; createdAt: number };

export type Deposit = {
  id: string;
  accountId: string;
  source: AccountKind;
  network: string; // "test", "solana:devnet", "eip155:84532", ...
  txId: string | null;
  amount: number;
  createdAt: number;
};

type Data = {
  accounts: Record<string, Account>;
  testWallets: Record<string, { usdc: number; createdAt: number }>;
  deposits: Deposit[];
};

const dir = fileURLToPath(new URL("../data/", import.meta.url));
const file = dir + "store.json";

function load(): Data {
  try {
    if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8")) as Data;
  } catch (e) {
    console.warn("[store] could not read store.json, starting empty:", e);
  }
  return { accounts: {}, testWallets: {}, deposits: [] };
}

export const db: Data = load();

export function save() {
  mkdirSync(dir, { recursive: true });
  writeFileSync(file + ".tmp", JSON.stringify(db, null, 2));
  renameSync(file + ".tmp", file);
}

export const accountId = (kind: AccountKind, address: string) => `${kind}:${kind === "evm" ? address.toLowerCase() : address}`;

export function ensureAccount(kind: AccountKind, address: string): Account {
  const id = accountId(kind, address);
  let a = db.accounts[id];
  if (!a) {
    a = { id, kind, address: kind === "evm" ? address.toLowerCase() : address, balance: 0, createdAt: Date.now() };
    db.accounts[id] = a;
    save();
  }
  return a;
}

/** Key that makes each on-chain transaction creditable at most once. */
export const txKey = (network: string, txId: string) => `${network}:${network.startsWith("eip155") ? txId.toLowerCase() : txId}`;

export function findDepositByTx(network: string, txId: string) {
  const k = txKey(network, txId);
  return db.deposits.find((d) => d.txId && txKey(d.network, d.txId) === k);
}

export function recordDeposit(d: Omit<Deposit, "id" | "createdAt">): Deposit {
  const dep: Deposit = { ...d, id: `dep_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, createdAt: Date.now() };
  db.deposits.push(dep);
  db.accounts[d.accountId].balance += d.amount;
  save();
  return dep;
}

export const toUsdc = (micro: number) => micro / 1_000_000;
export const toMicro = (usdc: number) => Math.round(usdc * 1_000_000);

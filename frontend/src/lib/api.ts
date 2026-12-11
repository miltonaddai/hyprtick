export type WalletKind = "solana" | "evm" | "test";

export type ChainConfig = {
  network: "testnet" | "mainnet";
  solana: { chain: `solana:${string}`; label: string; usdcMint: string; explorerTx: string; depositAddress: string | null };
  evm: { chainId: number; label: string; usdc: `0x${string}`; explorerTx: string; depositAddress: `0x${string}` | null }[];
  testWallet: { startingBalance: number };
};

export type Deposit = { id: string; source: WalletKind; network: string; txId: string | null; amount: number; createdAt: number };
export type Account = { id: string; kind: WalletKind; address: string; balance: number; deposits: Deposit[] };

export type DepositResult = { status: "credited"; deposit: Deposit; account: Account } | { status: "pending" };

export class ApiError extends Error {}

async function req<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError((data as { error?: string }).error ?? `Request failed (${res.status})`);
  return data as T;
}

export const api = {
  config: () => req<ChainConfig>("GET", "/config"),
  createTestWallet: () => req<{ address: string; usdc: number }>("POST", "/test-wallets"),
  account: (kind: WalletKind, address: string) => req<Account>("POST", "/accounts", { kind, address }),
  walletUsdc: (kind: WalletKind, address: string, chainId?: number) =>
    req<{ usdc: number }>("GET", `/wallet-balance?kind=${kind}&address=${encodeURIComponent(address)}${chainId ? `&chainId=${chainId}` : ""}`),
  solanaBlockhash: () => req<{ blockhash: string; lastValidBlockHeight: number }>("GET", "/solana/blockhash"),
  solanaSend: (transaction: string) => req<{ signature: string }>("POST", "/solana/send", { transaction }),
  depositTest: (address: string, amount: number) => req<DepositResult>("POST", "/deposits/test", { address, amount }),
  depositOnchain: (body: { kind: "solana" | "evm"; address: string; txId: string; chainId?: number }) => req<DepositResult>("POST", "/deposits", body),
};

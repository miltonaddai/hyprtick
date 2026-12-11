import { solana, type EvmChainConfig } from "./config.js";

// Minimal JSON-RPC clients for reading balances and verifying deposits on-chain.

async function rpc<T>(url: string, method: string, params: unknown[]): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`${method}: RPC responded ${res.status}`);
  const body = (await res.json()) as { result?: T; error?: { message: string } };
  if (body.error) throw new Error(`${method}: ${body.error.message}`);
  return body.result as T;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------- Solana ----------

export async function solanaUsdcBalance(owner: string): Promise<number> {
  const r = await rpc<{ value: { account: { data: { parsed: { info: { tokenAmount: { amount: string } } } } } }[] }>(
    solana.rpcUrl, "getTokenAccountsByOwner", [owner, { mint: solana.usdcMint }, { encoding: "jsonParsed", commitment: "confirmed" }]
  );
  return r.value.reduce((s, a) => s + Number(a.account.data.parsed.info.tokenAmount.amount), 0);
}

export async function solanaLatestBlockhash() {
  const r = await rpc<{ value: { blockhash: string; lastValidBlockHeight: number } }>(solana.rpcUrl, "getLatestBlockhash", [{ commitment: "confirmed" }]);
  return r.value;
}

/** Relay for wallets that can sign but not send. */
export async function solanaSendRaw(base64Tx: string): Promise<string> {
  return rpc<string>(solana.rpcUrl, "sendTransaction", [base64Tx, { encoding: "base64", preflightCommitment: "confirmed" }]);
}

type TokenBal = { accountIndex: number; mint: string; owner?: string; uiTokenAmount: { amount: string } };
type SolTx = {
  meta: { err: unknown; preTokenBalances?: TokenBal[]; postTokenBalances?: TokenBal[] } | null;
  transaction: { message: { accountKeys: { pubkey: string; signer: boolean }[] } };
};

export type Verification = { status: "ok"; amount: number } | { status: "pending" } | { status: "invalid"; reason: string };

/** Net USDC change per owner in a transaction, from pre/post token balances. */
function usdcDeltas(meta: NonNullable<SolTx["meta"]>) {
  const deltas = new Map<string, number>();
  const add = (list: TokenBal[] | undefined, sign: 1 | -1) => {
    for (const b of list ?? []) {
      if (b.mint !== solana.usdcMint || !b.owner) continue;
      deltas.set(b.owner, (deltas.get(b.owner) ?? 0) + sign * Number(b.uiTokenAmount.amount));
    }
  };
  add(meta.postTokenBalances, 1);
  add(meta.preTokenBalances, -1);
  return deltas;
}

export async function verifySolanaDeposit(signature: string, sender: string, depositOwner: string, waitMs = 40_000): Promise<Verification> {
  const deadline = Date.now() + waitMs;
  for (;;) {
    const tx = await rpc<SolTx | null>(solana.rpcUrl, "getTransaction", [signature, { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: 0 }]);
    if (tx?.meta) {
      if (tx.meta.err) return { status: "invalid", reason: "The transaction failed on-chain." };
      if (!tx.transaction.message.accountKeys.some((k) => k.pubkey === sender && k.signer)) return { status: "invalid", reason: "The transaction was not signed by the connected wallet." };
      const deltas = usdcDeltas(tx.meta);
      const received = deltas.get(depositOwner) ?? 0;
      const sent = -(deltas.get(sender) ?? 0);
      if (received <= 0) return { status: "invalid", reason: "The transaction does not send USDC to the deposit address." };
      if (sent < received) return { status: "invalid", reason: "The USDC in this transaction did not come from the connected wallet." };
      return { status: "ok", amount: received };
    }
    if (Date.now() > deadline) return { status: "pending" };
    await sleep(2_000);
  }
}

// ---------- EVM ----------

const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const topicAddr = (a: string) => "0x" + a.toLowerCase().replace(/^0x/, "").padStart(64, "0");

export async function evmUsdcBalance(chain: EvmChainConfig, owner: string): Promise<number> {
  const data = "0x70a08231" + topicAddr(owner).slice(2);
  const hex = await rpc<string>(chain.rpcUrl, "eth_call", [{ to: chain.usdc, data }, "latest"]);
  return Number(BigInt(hex === "0x" ? "0x0" : hex));
}

type Receipt = { status: string; blockNumber: string; logs: { address: string; topics: string[]; data: string }[] } | null;

export async function verifyEvmDeposit(chain: EvmChainConfig, txHash: string, sender: string, depositTo: string, waitMs = 40_000): Promise<Verification> {
  const deadline = Date.now() + waitMs;
  for (;;) {
    const receipt = await rpc<Receipt>(chain.rpcUrl, "eth_getTransactionReceipt", [txHash]);
    if (receipt) {
      if (receipt.status !== "0x1") return { status: "invalid", reason: "The transaction failed on-chain." };
      const head = BigInt(await rpc<string>(chain.rpcUrl, "eth_blockNumber", []));
      const confirmations = Number(head - BigInt(receipt.blockNumber)) + 1;
      if (confirmations >= chain.minConfirmations) {
        let amount = 0n;
        for (const log of receipt.logs) {
          if (log.address.toLowerCase() !== chain.usdc.toLowerCase()) continue;
          if (log.topics[0] !== TRANSFER_TOPIC) continue;
          if (log.topics[1]?.toLowerCase() !== topicAddr(sender) || log.topics[2]?.toLowerCase() !== topicAddr(depositTo)) continue;
          amount += BigInt(log.data);
        }
        if (amount <= 0n) return { status: "invalid", reason: "The transaction does not send USDC from the connected wallet to the deposit address." };
        return { status: "ok", amount: Number(amount) };
      }
    }
    if (Date.now() > deadline) return { status: "pending" };
    await sleep(2_500);
  }
}

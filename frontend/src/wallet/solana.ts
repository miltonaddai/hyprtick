import { useEffect, useState } from "react";
import { getWallets } from "@wallet-standard/app";
import type { Wallet, WalletAccount } from "@wallet-standard/base";
import { StandardConnect, StandardDisconnect, StandardEvents, type StandardConnectFeature, type StandardDisconnectFeature, type StandardEventsFeature } from "@wallet-standard/features";
import { SolanaSignAndSendTransaction, SolanaSignTransaction, type SolanaSignAndSendTransactionFeature, type SolanaSignTransactionFeature } from "@solana/wallet-standard-features";
import {
  address,
  appendTransactionMessageInstructions,
  compileTransaction,
  createNoopSigner,
  createTransactionMessage,
  getBase58Decoder,
  getTransactionEncoder,
  pipe,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  type Blockhash,
} from "@solana/kit";
import { TOKEN_PROGRAM_ADDRESS, findAssociatedTokenPda, getCreateAssociatedTokenIdempotentInstruction, getTransferCheckedInstruction } from "@solana-program/token";
import { api } from "@/lib/api";

/** Solana wallets found through the Wallet Standard (Phantom, Solflare, Backpack, …). */
export function isSolanaWallet(w: Wallet) {
  return (
    StandardConnect in w.features &&
    (SolanaSignTransaction in w.features || SolanaSignAndSendTransaction in w.features) &&
    w.chains.some((c) => c.startsWith("solana:"))
  );
}

export function useSolanaWallets() {
  const [wallets, setWallets] = useState<readonly Wallet[]>(() => getWallets().get().filter(isSolanaWallet));
  useEffect(() => {
    const api = getWallets();
    const update = () => setWallets(api.get().filter(isSolanaWallet));
    update();
    const offs = [api.on("register", update), api.on("unregister", update)];
    return () => offs.forEach((off) => off());
  }, []);
  return wallets;
}

export function findSolanaWallet(name: string) {
  return getWallets().get().find((w) => w.name === name && isSolanaWallet(w));
}

export async function connectSolanaWallet(wallet: Wallet, silent = false): Promise<WalletAccount | null> {
  const { accounts } = await (wallet.features as StandardConnectFeature)[StandardConnect].connect(silent ? { silent: true } : undefined);
  return accounts[0] ?? wallet.accounts[0] ?? null;
}

export async function disconnectSolanaWallet(wallet: Wallet) {
  if (StandardDisconnect in wallet.features) await (wallet.features as StandardDisconnectFeature)[StandardDisconnect].disconnect();
}

/** Calls back whenever the wallet's accounts change (switch / lock / disconnect inside the extension). */
export function onSolanaAccountsChange(wallet: Wallet, cb: (accounts: readonly WalletAccount[]) => void) {
  if (!(StandardEvents in wallet.features)) return () => {};
  return (wallet.features as StandardEventsFeature)[StandardEvents].on("change", (p) => p.accounts && cb(p.accounts));
}

export async function buildUsdcTransfer(owner: string, to: string, mint: string, amount: bigint) {
  const ownerAddr = address(owner), toAddr = address(to), mintAddr = address(mint);
  const signer = createNoopSigner(ownerAddr);
  const [source] = await findAssociatedTokenPda({ owner: ownerAddr, mint: mintAddr, tokenProgram: TOKEN_PROGRAM_ADDRESS });
  const [destination] = await findAssociatedTokenPda({ owner: toAddr, mint: mintAddr, tokenProgram: TOKEN_PROGRAM_ADDRESS });
  const { blockhash, lastValidBlockHeight } = await api.solanaBlockhash();
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayer(ownerAddr, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash({ blockhash: blockhash as Blockhash, lastValidBlockHeight: BigInt(lastValidBlockHeight) }, m),
    (m) =>
      appendTransactionMessageInstructions(
        [
          // Creates the deposit address's USDC account the first time; a no-op afterwards.
          getCreateAssociatedTokenIdempotentInstruction({ payer: signer, ata: destination, owner: toAddr, mint: mintAddr }),
          getTransferCheckedInstruction({ source, mint: mintAddr, destination, authority: signer, amount, decimals: 6 }),
        ],
        m
      )
  );
  return Uint8Array.from(getTransactionEncoder().encode(compileTransaction(message)) as ArrayLike<number>);
}

const toBase64 = (b: Uint8Array) => btoa(Array.from(b, (c) => String.fromCharCode(c)).join(""));

/**
 * Sends USDC from the connected wallet to the deposit address and returns the signature.
 * Prefers sign-then-relay so the transaction always lands on the cluster the server verifies against,
 * whatever network the extension itself is pointed at.
 */
export async function sendSolanaUsdc(wallet: Wallet, account: WalletAccount, chain: `solana:${string}`, to: string, mint: string, amount: bigint) {
  const transaction = await buildUsdcTransfer(account.address, to, mint, amount);
  if (SolanaSignTransaction in wallet.features) {
    const [out] = await (wallet.features as SolanaSignTransactionFeature)[SolanaSignTransaction].signTransaction({ account, chain, transaction });
    return (await api.solanaSend(toBase64(out.signedTransaction))).signature;
  }
  const [out] = await (wallet.features as SolanaSignAndSendTransactionFeature)[SolanaSignAndSendTransaction].signAndSendTransaction({ account, chain, transaction });
  return getBase58Decoder().decode(out.signature);
}

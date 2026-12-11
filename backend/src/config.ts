import { fileURLToPath } from "node:url";

// Load backend/.env if present (Node >= 21.7).
try {
  process.loadEnvFile(fileURLToPath(new URL("../.env", import.meta.url)));
} catch {
  /* no .env file: use defaults */
}

export type Network = "testnet" | "mainnet";
export const NETWORK: Network = process.env.NETWORK === "mainnet" ? "mainnet" : "testnet";

export type SolanaConfig = {
  chain: "solana:devnet" | "solana:mainnet";
  label: string;
  rpcUrl: string;
  usdcMint: string;
  explorerTx: string; // `${explorerTx}${signature}`
};

export type EvmChainConfig = {
  chainId: number;
  label: string;
  rpcUrl: string;
  usdc: string;
  explorerTx: string;
  minConfirmations: number;
};

// USDC addresses verified on-chain (symbol() == "USDC" / SPL mint with 6 decimals).
const SOLANA: Record<Network, SolanaConfig> = {
  testnet: {
    chain: "solana:devnet",
    label: "Solana Devnet",
    rpcUrl: process.env.SOLANA_RPC_URL ?? "https://api.devnet.solana.com",
    usdcMint: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
    explorerTx: "https://explorer.solana.com/tx/",
  },
  mainnet: {
    chain: "solana:mainnet",
    label: "Solana",
    rpcUrl: process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com",
    usdcMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    explorerTx: "https://explorer.solana.com/tx/",
  },
};

const minConf = (fallback: number) => Number(process.env.EVM_MIN_CONFIRMATIONS ?? fallback);

const EVM: Record<Network, EvmChainConfig[]> = {
  testnet: [
    { chainId: 84532, label: "Base Sepolia", rpcUrl: process.env.BASE_RPC_URL ?? "https://sepolia.base.org", usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", explorerTx: "https://sepolia.basescan.org/tx/", minConfirmations: minConf(1) },
    { chainId: 11155111, label: "Ethereum Sepolia", rpcUrl: process.env.ETHEREUM_RPC_URL ?? "https://ethereum-sepolia-rpc.publicnode.com", usdc: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238", explorerTx: "https://sepolia.etherscan.io/tx/", minConfirmations: minConf(1) },
  ],
  mainnet: [
    { chainId: 8453, label: "Base", rpcUrl: process.env.BASE_RPC_URL ?? "https://mainnet.base.org", usdc: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", explorerTx: "https://basescan.org/tx/", minConfirmations: minConf(3) },
    { chainId: 1, label: "Ethereum", rpcUrl: process.env.ETHEREUM_RPC_URL ?? "https://ethereum-rpc.publicnode.com", usdc: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", explorerTx: "https://etherscan.io/tx/", minConfirmations: minConf(3) },
  ],
};

export const solana = SOLANA[NETWORK];
export const evmChains = EVM[NETWORK];

const SOL_ADDR = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const EVM_ADDR = /^0x[0-9a-fA-F]{40}$/;
export const isSolanaAddress = (a: unknown): a is string => typeof a === "string" && SOL_ADDR.test(a);
export const isEvmAddress = (a: unknown): a is string => typeof a === "string" && EVM_ADDR.test(a);

function readAddress(name: string, valid: (a: unknown) => boolean): string | null {
  const v = process.env[name]?.trim();
  if (!v) return null;
  if (!valid(v)) {
    console.warn(`[config] ${name} is not a valid address and was ignored`);
    return null;
  }
  return v;
}

/** Where real-wallet deposits are sent. Unset = real deposits are disabled for that chain family. */
export const depositAddress = {
  solana: readAddress("SOLANA_DEPOSIT_ADDRESS", isSolanaAddress),
  evm: readAddress("EVM_DEPOSIT_ADDRESS", isEvmAddress),
};

export const TEST_WALLET_START_USDC = 10_000;
export const USDC_DECIMALS = 6;

import { createConfig, http, injected } from "wagmi";
import { base, baseSepolia, mainnet, sepolia } from "wagmi/chains";

// Browser-extension EVM wallets (MetaMask, Rabby, Coinbase, Phantom EVM, …) are discovered via EIP-6963.
// The generic `injected()` connector is a fallback for wallets that don't announce themselves.
export const wagmiConfig = createConfig({
  chains: [baseSepolia, sepolia, base, mainnet],
  connectors: [injected()],
  transports: {
    [baseSepolia.id]: http(),
    [sepolia.id]: http(),
    [base.id]: http(),
    [mainnet.id]: http(),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}

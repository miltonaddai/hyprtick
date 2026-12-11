# Hyprtick

"Double or nothing" 1000x trading terminal. Market data and trading are mocked; wallet connection and USDC deposits are real.

- `frontend/` — Vite + React + TypeScript + Tailwind CSS + shadcn/ui, react-router, recharts
- `backend/` — minimal TypeScript Express server with static mock JSON endpoints (`/api/*`)

## Run

```bash
npm install
npm run dev      # frontend http://localhost:5173, backend http://localhost:4000
npm run build    # tsc backend + tsc/vite frontend
```

## Pages

`/` Terminal · `/leaderboard` · `/vault` · `/portfolio` · PnL share modal (opens from Share buttons)

Theme: near-black #0B0E11, panels #12161C, borders #1F2630, profit #22C55E, loss #EF4444, accent lime #A3E635, Inter + JetBrains Mono. No violet/purple.

## Wallets and deposits

Users connect a wallet and deposit USDC, which becomes their trading balance.

- **Solana wallets** (Phantom, Solflare, Backpack, …) are found through the Wallet Standard.
- **EVM wallets** (MetaMask, Rabby, Coinbase Wallet, …) are found through EIP-6963, using wagmi.
- **Test wallet**: a simulated wallet that starts with 10,000 USDC. It needs no extension, and no real money is involved.

Real deposits are USDC transfers to a deposit address you configure. The backend checks each transaction on-chain before crediting it: the transfer must have succeeded, sent USDC to the deposit address, and come from the connected wallet. Each transaction is credited only once. The checks are in `backend/src/chain.ts`.

Configure it in `backend/.env` (copy `backend/.env.example`):

| Variable | Purpose |
| --- | --- |
| `NETWORK` | `testnet` (default: Solana devnet, Base Sepolia, Ethereum Sepolia) or `mainnet` (Solana, Base, Ethereum) |
| `SOLANA_DEPOSIT_ADDRESS` | Wallet that receives Solana USDC deposits. If unset, Solana deposits are disabled. |
| `EVM_DEPOSIT_ADDRESS` | Wallet that receives EVM USDC deposits on all EVM chains. If unset, EVM deposits are disabled. |
| `SOLANA_RPC_URL`, `BASE_RPC_URL`, `ETHEREUM_RPC_URL` | Optional RPC overrides. The public endpoints are rate-limited. |

Free test USDC is available from https://faucet.circle.com. Accounts, balances and deposits are stored in `backend/data/store.json`.

## License

Released under the [MIT License](LICENSE). Copyright (c) 2026 HyprTick contributors.

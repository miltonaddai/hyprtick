import "./config.js";
import express from "express";
import cors from "cors";
import { wallet } from "./wallet.js";
import { NETWORK, depositAddress } from "./config.js";

// Market data below is static mock JSON. Wallets, balances and deposits are real (see wallet.ts).
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", wallet);

const markets = [
  { sym: "SOL", price: 132.84, chg: 2.41 }, { sym: "BTC", price: 97412.5, chg: -0.62 },
  { sym: "ETH", price: 3624.18, chg: 1.18 }, { sym: "ZEC", price: 52.31, chg: 8.92 },
  { sym: "HYPE", price: 24.77, chg: -3.14 }, { sym: "NVDA", price: 142.06, chg: 0.87 },
  { sym: "GOLD", price: 2718.4, chg: 0.34 }, { sym: "OIL", price: 68.92, chg: -1.46 },
];
const wallets = ["7xKp…9QmA", "Dv3R…hT2z", "9fLm…Xc4B", "Hq8W…pN1e", "3sYt…aZ7k"];

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.get("/api/markets", (_req, res) => res.json(markets));
app.get("/api/markets/:sym/candles", (req, res) => {
  const base = markets.find((m) => m.sym === req.params.sym.toUpperCase())?.price ?? 100;
  res.json(Array.from({ length: 120 }, (_, i) => ({ t: Date.now() - (120 - i) * 1000, c: base * (1 + Math.sin(i / 9) * 0.0004) })));
});
app.get("/api/top-upnl", (_req, res) => res.json(wallets.map((w, i) => ({ wallet: w, upnl: 48210 - i * 9000, lev: 1000 - i * 100 }))));
app.get("/api/trades", (_req, res) =>
  res.json(Array.from({ length: 20 }, (_, i) => ({ id: `t${i}`, wallet: wallets[i % 5], market: markets[i % 8].sym, action: ["Opened", "Closed", "Liquidated"][i % 3], size: 500 * (i + 1), pnl: i % 3 === 0 ? null : (i % 3 === 1 ? 1 : -1) * 25 * (i + 1) })))
);
app.get("/api/leaderboard", (req, res) => {
  const range = String(req.query.range ?? "24h");
  res.json({ range, totalWallets: 10_204_331, rows: wallets.map((w, i) => ({ rank: i + 1, wallet: w, pnl: Math.round(420000 / (i + 1)) })) });
});
app.get("/api/vault", (_req, res) => res.json({ tvl: 148_320_447, utilization: 61.4, apy: 38.7, houseEdge: 2.4, openInterest: 90_870_120, pnl24h: 842_190 }));
app.get("/api/profile", (_req, res) => res.json({ wallet: wallets[0], handle: "degen.sol", balance: 12480.55, pnl24h: 1204.5, pnl7d: -842.1, pnlAll: 18902.7, rank: 214 }));
app.get("/api/megaphones", (_req, res) => res.json([{ id: 1, wallet: wallets[0], text: "BTC 1000x long, 2x or nothing.", tip: 5 }]));
app.post("/api/positions", (req, res) => res.status(201).json({ id: "mock-position", status: "opened", ...req.body }));

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`Hyprtick API on http://localhost:${port} (${NETWORK})`);
  if (!depositAddress.solana) console.log("  Solana wallet deposits disabled: set SOLANA_DEPOSIT_ADDRESS in backend/.env");
  if (!depositAddress.evm) console.log("  EVM wallet deposits disabled: set EVM_DEPOSIT_ADDRESS in backend/.env");
});

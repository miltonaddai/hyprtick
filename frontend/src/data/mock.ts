// Mock data only — no real logic. Mirrors the JSON served by /backend.

export type Market = { sym: string; name: string; price: number; chg: number; vol: number; high: number; low: number; mark: number; kind: "crypto" | "stock" | "commodity" };

export const markets: Market[] = [
  { sym: "SOL", name: "Solana", price: 132.84, mark: 132.81, chg: 2.41, vol: 184_200_000, high: 135.12, low: 128.4, kind: "crypto" },
  { sym: "BTC", name: "Bitcoin", price: 97_412.5, mark: 97_405.1, chg: -0.62, vol: 912_400_000, high: 98_820, low: 96_210, kind: "crypto" },
  { sym: "ETH", name: "Ethereum", price: 3_624.18, mark: 3_623.4, chg: 1.18, vol: 421_900_000, high: 3_690, low: 3_540, kind: "crypto" },
  { sym: "ZEC", name: "Zcash", price: 52.31, mark: 52.28, chg: 8.92, vol: 22_400_000, high: 54.1, low: 47.2, kind: "crypto" },
  { sym: "HYPE", name: "Hyperliquid", price: 24.77, mark: 24.75, chg: -3.14, vol: 61_800_000, high: 26.0, low: 24.1, kind: "crypto" },
  { sym: "NVDA", name: "NVIDIA", price: 142.06, mark: 142.0, chg: 0.87, vol: 38_100_000, high: 143.9, low: 140.2, kind: "stock" },
  { sym: "GOLD", name: "Gold", price: 2_718.4, mark: 2_717.9, chg: 0.34, vol: 27_300_000, high: 2_726, low: 2_701, kind: "commodity" },
  { sym: "OIL", name: "WTI Crude", price: 68.92, mark: 68.9, chg: -1.46, vol: 14_900_000, high: 70.3, low: 68.4, kind: "commodity" },
];

export const wallets = [
  "7xKp…9QmA", "Dv3R…hT2z", "9fLm…Xc4B", "Hq8W…pN1e", "3sYt…aZ7k", "B6uC…oV5d", "Fe2J…rG8w", "5nTa…Lx3M",
  "Kc9P…yU6h", "2wEb…sD4q", "Rj7N…fA1x", "8hZv…mB9t",
];

export const topUpnl = [
  { wallet: wallets[0], market: "BTC", side: "LONG", upnl: 48_210.4, lev: 1000 },
  { wallet: wallets[1], market: "SOL", side: "SHORT", upnl: 31_882.1, lev: 750 },
  { wallet: wallets[2], market: "ETH", side: "LONG", upnl: 22_040.9, lev: 500 },
  { wallet: wallets[3], market: "ZEC", side: "LONG", upnl: 17_519.3, lev: 1000 },
  { wallet: wallets[4], market: "NVDA", side: "SHORT", upnl: 12_004.0, lev: 250 },
  { wallet: wallets[5], market: "GOLD", side: "LONG", upnl: 9_330.7, lev: 800 },
  { wallet: wallets[6], market: "HYPE", side: "SHORT", upnl: 7_118.2, lev: 600 },
];

export type TradeRow = {
  id: string; wallet: string; market: string; side: "LONG" | "SHORT";
  action: "Opened" | "Closed" | "Liquidated"; size: number; price: number; held: string; pnl: number | null; time: string;
};

const actions: TradeRow["action"][] = ["Opened", "Closed", "Liquidated", "Opened", "Closed", "Opened", "Liquidated", "Closed"];
const heldTimes = ["—", "0:12", "0:03", "—", "1:47", "—", "0:08", "0:41"];

export const allTrades: TradeRow[] = Array.from({ length: 32 }, (_, i) => {
  const m = markets[i % markets.length];
  const action = actions[i % actions.length];
  const size = [250, 1_200, 5_000, 800, 12_500, 400, 3_300, 20_000][(i * 3) % 8] * (1 + (i % 4));
  const pnl = action === "Opened" ? null : action === "Liquidated" ? -Math.round(size / (50 + (i % 5) * 25)) : Math.round(size / (40 + (i % 7) * 30));
  return {
    id: `t${i}`, wallet: wallets[i % wallets.length], market: m.sym, side: i % 3 === 1 ? "SHORT" : "LONG",
    action, size, price: m.price * (1 + ((i % 5) - 2) * 0.0006), held: heldTimes[i % heldTimes.length], pnl,
    time: `${(i * 7) % 59 + 1}s ago`,
  };
});

export const myPositions: TradeRow[] = allTrades.filter((t) => t.action === "Opened").slice(0, 3).map((t, i) => ({ ...t, wallet: "You", held: ["0:24", "1:03", "0:07"][i] }));
export const myHistory: TradeRow[] = allTrades.filter((t) => t.action !== "Opened").slice(0, 14).map((t) => ({ ...t, wallet: "You" }));

export const megaphones = [
  { id: 1, wallet: wallets[0], text: "BTC 1000x long, 2x or nothing. LFG 🚀", time: "4s", tip: 5 },
  { id: 2, wallet: wallets[3], text: "ZEC is ripping, who's still short?", time: "19s", tip: 2 },
  { id: 3, wallet: wallets[7], text: "just got liquidated in 3 seconds. respect the house.", time: "31s", tip: 1 },
  { id: 4, wallet: wallets[1], text: "SOL short printed +$31k, tape doesn't lie", time: "52s", tip: 10 },
  { id: 5, wallet: wallets[9], text: "GOLD slow grind. patience pays on 800x", time: "1m", tip: 2 },
  { id: 6, wallet: wallets[5], text: "House vault at all-time high TVL 👀", time: "2m", tip: 3 },
  { id: 7, wallet: wallets[8], text: "NVDA earnings run-up, going 250x long", time: "3m", tip: 5 },
];

export const chatFeed = [
  { id: 1, wallet: wallets[2], text: "wen $1M PnL card", time: "now" },
  { id: 2, wallet: wallets[4], text: "that wick was insane", time: "6s" },
  { id: 3, wallet: wallets[6], text: "flipped short on ETH, here goes", time: "14s" },
  { id: 4, wallet: wallets[10], text: "TP hit on SOL 2x in 11 seconds 😤", time: "22s" },
  { id: 5, wallet: wallets[11], text: "gm degens", time: "40s" },
];

export type LbRow = { rank: number; wallet: string; pnl: number; trades: number; win: number; best: number; vol: number };
const mkLb = (scale: number): LbRow[] =>
  Array.from({ length: 50 }, (_, i) => {
    const pnl = Math.round(scale * 1_000_000 / Math.pow(i + 1, 1.25));
    return { rank: i + 1, wallet: wallets[i % wallets.length].replace("…", "…") + (i >= 12 ? ` #${i}` : ""), pnl, trades: 40 + ((i * 37) % 900), win: 62 - (i % 20) * 0.9, best: Math.round(pnl * 0.28), vol: pnl * (18 + (i % 9)) };
  });
export const leaderboards = { "24h": mkLb(0.42), "7d": mkLb(1.9), all: mkLb(9.4) };

export const vault = {
  tvl: 148_320_447, tvlChg: 4.2, utilization: 61.4, apy: 38.7, houseEdge: 2.4, pnl24h: 842_190, pnl7d: 5_410_220, pnlAll: 61_882_004,
  openInterest: 90_870_120, oi24h: 12.4, wallets: 10_204_331, activeTraders24h: 1_842_090, trades24h: 38_204_911, liquidations24h: 29_104_552,
  maxPayoutPerPos: 1_000_000,
  tvlSeries: Array.from({ length: 30 }, (_, i) => ({ d: `D${i + 1}`, tvl: 90 + i * 1.9 + Math.sin(i / 2) * 6, pnl: 1 + Math.cos(i / 3) * 0.9 + i * 0.05 })),
  byMarket: markets.map((m, i) => ({ sym: m.sym, oi: 22 - i * 2.4, edge: 2 + (i % 4) * 0.4, pnl: 9 - i * 0.6 })),
  stakers: [
    { wallet: wallets[0], amount: 4_200_000 }, { wallet: wallets[3], amount: 2_900_000 }, { wallet: wallets[5], amount: 1_800_000 }, { wallet: wallets[8], amount: 1_150_000 },
  ],
};

export const profile = {
  wallet: "7xKp…9QmA", handle: "degen.sol", balance: 12_480.55, upnl: 318.4, pnl24h: 1_204.5, pnl7d: -842.1, pnlAll: 18_902.7,
  trades: 1_284, winRate: 38.4, best: 4_820, worst: -1_000, volume: 2_410_000, rank: 214,
  equity: Array.from({ length: 40 }, (_, i) => ({ t: i, v: 10_000 + i * 120 + Math.sin(i / 2.2) * 1_400 + (i > 30 ? 1500 : 0) })),
  distribution: [
    { k: "Win 2x", n: 493, c: "#22C55E" },
    { k: "Liquidated", n: 791, c: "#EF4444" },
  ],
};

export const timeframes = ["Live", "1s", "5s", "15s", "1m", "15m", "1h"] as const;

// deterministic pseudo-random price path
export function genSeries(n: number, base: number, vol: number, seed = 7) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  let p = base * 0.992;
  const out: { t: number; o: number; h: number; l: number; c: number }[] = [];
  for (let i = 0; i < n; i++) {
    const o = p;
    const drift = (rnd() - 0.47) * vol;
    const c = o + drift;
    const h = Math.max(o, c) + rnd() * vol * 0.5;
    const l = Math.min(o, c) - rnd() * vol * 0.5;
    out.push({ t: i, o, h, l, c });
    p = c;
  }
  // normalise so last close === base
  const k = base / out[out.length - 1].c;
  return out.map((d) => ({ t: d.t, o: d.o * k, h: d.h * k, l: d.l * k, c: d.c * k }));
}

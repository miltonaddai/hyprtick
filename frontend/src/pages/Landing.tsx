import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { ArrowRight, Ban, ChevronDown, Gauge, ShieldCheck, Share2, Timer, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WalletAvatar } from "@/components/ui/avatar";
import { Reveal } from "@/components/landing/Reveal";
import { Logo } from "@/components/brand/Logo";
import { HeroChart, PayoffDiagram, PnlCardGraphic, Sparkline } from "@/components/landing/graphics";
import { leaderboards, markets, vault } from "@/data/mock";
import { cn, fmtCompact, fmtUsd } from "@/lib/utils";

const links = [
  { href: "#how", label: "How it works" },
  { href: "#markets", label: "Markets" },
  { href: "#vault", label: "Vault" },
  { href: "#faq", label: "FAQ" },
];

function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{children}</div>;
}

function SectionHead({ eyebrow, title, body, center }: { eyebrow: string; title: ReactNode; body?: string; center?: boolean }) {
  return (
    <Reveal className={cn("max-w-2xl", center && "mx-auto text-center")}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight text-balance md:text-5xl">{title}</h2>
      {body && <p className="mt-5 text-lg leading-relaxed text-muted-foreground text-pretty">{body}</p>}
    </Reveal>
  );
}

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-300", scrolled ? "border-b border-ink-line bg-ink/80 backdrop-blur-xl" : "border-b border-transparent")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-6">
        <a href="#top" aria-label="Hyprtick home"><Logo size="lg" /></a>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">{l.label}</a>
          ))}
        </nav>
        <Button asChild size="sm" className="ml-auto">
          <Link to="/trade">Launch app <ArrowRight /></Link>
        </Button>
      </div>
    </header>
  );
}

function Hero() {
  const stats: [string, string][] = [
    ["$" + fmtCompact(vault.tvl), "Vault TVL"],
    [fmtCompact(vault.trades24h), "Trades / 24h"],
    ["1000×", "Max leverage"],
    ["12ms", "Median fill"],
  ];
  return (
    <section id="top" className="relative overflow-hidden pt-16">
      <div className="lp-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute left-1/2 top-[-10%] h-[640px] w-[1100px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 pb-24 pt-20 md:pt-28 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <Reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-ink-line bg-ink-panel/80 px-3 py-1.5 text-xs font-medium text-muted-foreground">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-profit" /> Live on mainnet · {markets.length} markets
            </div>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="mt-6 font-display text-[3.25rem] font-extrabold leading-[0.95] tracking-[-0.035em] text-balance sm:text-7xl xl:text-[5.5rem]">
              Double or <span className="text-primary">nothing.</span>
              <br />
              <span className="text-muted-foreground/70">In seconds.</span>
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl text-pretty">
              Trade crypto, stocks and commodities at up to 1000× leverage. Every position ends one of two ways: you double your stake, or you lose it. No funding, no stop-losses, no margin calls.
            </p>
          </Reveal>
          <Reveal delay={240} className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="xl" className="shadow-[0_0_40px_-8px_rgba(163,230,53,0.6)]">
              <Link to="/trade">Start trading <ArrowRight /></Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <a href="#how">How it works</a>
            </Button>
          </Reveal>
          <Reveal delay={320}>
            <dl className="mt-14 grid max-w-xl grid-cols-2 gap-x-8 gap-y-6 border-t border-ink-line pt-8 sm:grid-cols-4">
              {stats.map(([v, k]) => (
                <div key={k}>
                  <dd className="num text-2xl font-bold">{v}</dd>
                  <dt className="mt-1 text-xs text-muted-foreground">{k}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <Reveal delay={200} className="relative">
          <div className="relative rounded-2xl border border-ink-line bg-ink-panel/90 p-4 shadow-2xl shadow-black/60 backdrop-blur">
            <div className="flex items-center justify-between border-b border-ink-line pb-3">
              <div className="flex items-center gap-3">
                <div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-ink-line" /><span className="h-2.5 w-2.5 rounded-full bg-ink-line" /><span className="h-2.5 w-2.5 rounded-full bg-ink-line" /></div>
                <span className="text-sm font-semibold">SOL-PERP</span>
                <span className="num rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">1000×</span>
              </div>
              <span className="num text-sm font-semibold text-profit">$132.84 <span className="text-xs">+2.41%</span></span>
            </div>
            <HeroChart className="mt-3" />
          </div>
          <div className="lp-float absolute -bottom-8 -left-4 hidden rounded-xl border border-ink-line bg-ink-panel p-4 shadow-xl shadow-black/60 sm:block md:-left-10">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">Position closed</div>
            <div className="num mt-1 text-2xl font-bold text-profit">+$5,000.00</div>
            <div className="num mt-0.5 text-xs text-muted-foreground">SOL long · 2× in 0:11</div>
          </div>
          <div className="lp-float absolute -top-14 right-6 hidden rounded-xl border border-ink-line bg-ink-panel px-4 py-3 shadow-xl shadow-black/60 sm:block" style={{ animationDelay: "1.5s" }}>
            <div className="flex items-center gap-2 text-xs"><Timer className="h-3.5 w-3.5 text-primary" /> Avg. hold <span className="num font-semibold">0:41</span></div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Ticker() {
  const row = [...markets, ...markets];
  return (
    <div className="relative overflow-hidden border-y border-ink-line bg-ink-panel py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink-panel to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink-panel to-transparent" />
      <div className="lp-marquee flex w-max gap-12">
        {row.map((m, i) => (
          <div key={i} className="num flex items-center gap-3 text-sm">
            <span className="font-semibold">{m.sym}</span>
            <span className="text-muted-foreground">{m.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>
            <span className={m.chg >= 0 ? "text-profit" : "text-loss"}>{m.chg >= 0 ? "▲" : "▼"} {Math.abs(m.chg).toFixed(2)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { n: "01", t: "Pick a market and a side", b: "Long or short on BTC, SOL, NVDA, Gold and more. Set your stake and leverage up to 1000×." },
    { n: "02", t: "Your exits are set for you", b: "Take-profit sits at exactly 2× your stake. Liquidation sits at $0. Nothing else can close you out." },
    { n: "03", t: "Settle in seconds", b: "At 1000×, a 0.1% move decides it. Most positions resolve in under a minute, and winnings land instantly." },
  ];
  return (
    <section id="how" className="scroll-mt-16 py-28 md:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2">
        <div>
          <SectionHead eyebrow="How it works" title="One trade. Two outcomes." body="The simplest leveraged product there is. You always know your best case and your worst case before you click." />
          <ol className="mt-12 space-y-8">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 100}>
                <li className="flex gap-5">
                  <span className="num pt-1 text-sm font-semibold text-primary">{s.n}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{s.t}</h3>
                    <p className="mt-1.5 leading-relaxed text-muted-foreground">{s.b}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
        <Reveal delay={150}>
          <div className="rounded-2xl border border-ink-line bg-ink-panel p-6 md:p-10">
            <PayoffDiagram />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Features() {
  const items = [
    { icon: Zap, t: "12ms execution", b: "Fills that keep up with a market where seconds matter." },
    { icon: Ban, t: "No funding fees", b: "Hold for ten seconds or ten minutes. The cost is the same." },
    { icon: Gauge, t: "1× to 1000×", b: "Dial the leverage to set how far price has to move." },
    { icon: ShieldCheck, t: "$1M max payout", b: "Every winning position is paid in full by the house vault." },
  ];
  return (
    <section className="border-y border-ink-line bg-ink-panel/60 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-ink-line bg-ink-line sm:grid-cols-2 lg:grid-cols-4">
          {items.map((f, i) => (
            <Reveal key={f.t} delay={i * 80} className="h-full">
              <div className="h-full bg-ink p-8 transition-colors hover:bg-ink-hover">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><f.icon className="h-5 w-5" /></div>
                <h3 className="mt-6 text-lg font-semibold">{f.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.b}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Markets() {
  return (
    <section id="markets" className="scroll-mt-16 py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead eyebrow="Markets" title="Crypto, stocks and commodities." body="Trade the same way across every asset, around the clock." />
          <Reveal>
            <Button asChild variant="outline"><Link to="/trade">View all markets <ArrowRight /></Link></Button>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {markets.map((m, i) => (
            <Reveal key={m.sym} delay={(i % 4) * 70}>
              <Link to="/trade" className="group block rounded-xl border border-ink-line bg-ink-panel p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold">{m.sym}</div>
                    <div className="text-xs text-muted-foreground">{m.name}</div>
                  </div>
                  <span className="rounded-full border border-ink-line px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">{m.kind}</span>
                </div>
                <Sparkline base={m.price} seed={i + 3} up={m.chg >= 0} className="mt-4" />
                <div className="mt-3 flex items-baseline justify-between">
                  <span className="num text-lg font-semibold">${m.price.toLocaleString("en-US", { maximumFractionDigits: 2 })}</span>
                  <span className={cn("num text-sm font-medium", m.chg >= 0 ? "text-profit" : "text-loss")}>{m.chg >= 0 ? "+" : ""}{m.chg.toFixed(2)}%</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Vault() {
  const kpis: [string, string, boolean?][] = [
    ["Total value locked", "$" + fmtCompact(vault.tvl)],
    ["30d APY", vault.apy + "%", true],
    ["House PnL, all time", "+$" + fmtCompact(vault.pnlAll), true],
    ["Utilization", vault.utilization + "%"],
  ];
  return (
    <section id="vault" className="relative scroll-mt-16 overflow-hidden border-y border-ink-line bg-ink-panel/60 py-28 md:py-36">
      <div className="pointer-events-none absolute -right-40 top-1/2 h-[520px] w-[520px] -translate-y-1/2 rounded-full bg-primary/10 blur-[120px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <SectionHead eyebrow="House vault" title="Be the house." body="Every trade takes the other side of the vault. Deposit USDC to earn from the house edge, liquidations and fees." />
          <Reveal delay={100}>
            <dl className="mt-10 grid grid-cols-2 gap-6">
              {kpis.map(([k, v, g]) => (
                <div key={k} className="border-l-2 border-ink-line pl-4">
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className={cn("num mt-1 text-2xl font-bold", g && "text-profit")}>{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={180}>
            <Button asChild size="lg" className="mt-10"><Link to="/vault">Deposit to vault <ArrowRight /></Link></Button>
          </Reveal>
        </div>
        <Reveal delay={150}>
          <div className="rounded-2xl border border-ink-line bg-ink p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Vault TVL, last 30 days</div>
              <div className="num text-sm font-semibold text-profit">+{vault.tvlChg}% 24h</div>
            </div>
            <div className="mt-6 h-72">
              <ResponsiveContainer>
                <AreaChart data={vault.tvlSeries} margin={{ left: -18, right: 4, top: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="lp-tvl" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#A3E635" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="#A3E635" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="d" tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} interval={6} />
                  <YAxis tick={{ fill: "#6B7280", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${Math.round(v)}M`} domain={[80, 160]} ticks={[80, 100, 120, 140, 160]} />
                  <Area type="monotone" dataKey="tvl" stroke="#A3E635" strokeWidth={2} fill="url(#lp-tvl)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Social() {
  const top = leaderboards["24h"].slice(0, 5);
  return (
    <section className="py-28 md:py-36">
      <div className="mx-auto max-w-7xl px-6">
        <SectionHead center eyebrow="Leaderboard" title="Every win is worth sharing." body="Climb the daily leaderboard and post a PnL card the moment a trade lands." />
        <div className="mt-16 grid items-center gap-8 lg:grid-cols-2">
          <Reveal>
            <div className="mx-auto max-w-md -rotate-2 transition-transform duration-500 hover:rotate-0">
              <PnlCardGraphic />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="rounded-2xl border border-ink-line bg-ink-panel">
              <div className="flex items-center justify-between border-b border-ink-line px-6 py-4">
                <div className="flex items-center gap-2 font-semibold"><Trophy className="h-4 w-4 text-primary" /> Top traders, 24h</div>
                <Link to="/leaderboard" className="text-sm text-muted-foreground transition-colors hover:text-foreground">View all</Link>
              </div>
              <ul>
                {top.map((r) => (
                  <li key={r.rank} className="flex items-center gap-4 border-b border-ink-line px-6 py-4 last:border-0">
                    <span className={cn("num w-5 text-sm font-semibold", r.rank === 1 ? "text-primary" : "text-muted-foreground")}>{r.rank}</span>
                    <WalletAvatar seed={r.wallet} className="h-7 w-7 rounded-md" />
                    <span className="num text-sm">{r.wallet}</span>
                    <span className="num ml-auto text-sm font-semibold text-profit">+{fmtUsd(r.pnl, 0)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-2 border-t border-ink-line px-6 py-4 text-sm text-muted-foreground">
                <Share2 className="h-4 w-4" /> One-tap share to X, Telegram and Discord
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const qs = [
    ["What does “double or nothing” mean?", "Every position has a fixed take-profit at 2× your stake and a liquidation at $0. The trade closes automatically when price hits either level."],
    ["How fast do trades settle?", "It depends on your leverage and the market's volatility. At 1000×, a 0.1% move settles the trade, which often takes seconds."],
    ["Are there funding or borrowing fees?", "No. You pay a small opening fee and nothing else, however long the position stays open."],
    ["Where do winnings come from?", "The house vault takes the other side of every trade. Depositors earn the house edge and lose when traders win."],
    ["What happens if I lower the leverage?", "Price has to move further to hit either level, so trades last longer. The payoff is still 2× or $0."],
  ];
  return (
    <section id="faq" className="scroll-mt-16 border-t border-ink-line py-28 md:py-36">
      <div className="mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-[1fr_1.4fr]">
        <SectionHead eyebrow="FAQ" title="Questions, answered." />
        <div className="divide-y divide-ink-line border-y border-ink-line">
          {qs.map(([q, a], i) => (
            <Reveal key={q} delay={i * 60}>
              <details className="group py-6 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium">
                  {q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">{a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="lp-grid-dark pointer-events-none absolute inset-0" />
      <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-10 px-6 py-24 md:flex-row md:items-center md:justify-between md:py-28">
        <Reveal>
          <h2 className="max-w-2xl font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.03em] md:text-6xl">Two outcomes. Seconds to find out.</h2>
        </Reveal>
        <Reveal delay={120}>
          <Button asChild size="xl" className="bg-ink text-foreground hover:bg-ink/90">
            <Link to="/trade">Launch app <ArrowRight /></Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-ink">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-12 md:flex-row md:items-center md:justify-between">
        <Logo size="sm" />
        <nav className="flex flex-wrap gap-6 text-sm text-muted-foreground">
          <Link to="/trade" className="hover:text-foreground">Terminal</Link>
          <Link to="/leaderboard" className="hover:text-foreground">Leaderboard</Link>
          <Link to="/vault" className="hover:text-foreground">Vault</Link>
          <Link to="/portfolio" className="hover:text-foreground">Portfolio</Link>
        </nav>
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">Leveraged trading carries a high risk of losing your entire stake. Only trade what you can afford to lose.</p>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-ink">
      <Nav />
      <main>
        <Hero />
        <Ticker />
        <HowItWorks />
        <Features />
        <Markets />
        <Vault />
        <Social />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </div>
  );
}

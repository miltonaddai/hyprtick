import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Activity, Bell } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { AccountButton } from "@/components/wallet/AccountButton";
import { Button } from "@/components/ui/button";
import { LoadingScreen } from "@/components/ui/spinner";
import { useWallet } from "@/wallet/WalletProvider";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/trade", label: "Terminal" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/vault", label: "Vault" },
  { to: "/portfolio", label: "Portfolio" },
];

/** How long the launch loader stays up at minimum, so it reads as a transition rather than a flicker. */
const LAUNCH_MS = 900;

export function AppShell() {
  const { restoring } = useWallet();
  const [launched, setLaunched] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLaunched(true), LAUNCH_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
      <LoadingScreen show={!launched || restoring} label={restoring ? "Restoring wallet" : "Launching terminal"} />
      <header className="flex h-12 shrink-0 items-center gap-6 border-b border-ink-line bg-ink-panel px-4">
        <Link to="/" aria-label="Hyprtick home"><Logo /></Link>
        <nav className="flex items-center gap-1">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end
              className={({ isActive }) => cn("rounded px-3 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground", isActive && "bg-secondary text-foreground")}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden items-center gap-1.5 text-[11px] text-muted-foreground lg:flex">
            <Activity className="h-3.5 w-3.5 text-profit" /> <span className="num">12ms</span>
            <span className="mx-1 h-3 w-px bg-ink-line" />
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-profit" /> Live
          </div>
          <Button variant="ghost" size="icon"><Bell /></Button>
          <AccountButton />
        </div>
      </header>
      <main className="min-h-0 flex-1"><Outlet /></main>
    </div>
  );
}

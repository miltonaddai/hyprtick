import { cn } from "@/lib/utils";

/** Flat identicon-style wallet avatar (no purple hues). */
const HUES = [95, 140, 175, 200, 30, 50, 10, 160];
export function WalletAvatar({ seed, className }: { seed: string; className?: string }) {
  const h = HUES[[...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
  return (
    <div
      className={cn("h-5 w-5 shrink-0 rounded-sm", className)}
      style={{ background: `linear-gradient(135deg, hsl(${h} 70% 50%), hsl(${h} 60% 28%))` }}
    />
  );
}

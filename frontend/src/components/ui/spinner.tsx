import { useEffect, useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

/**
 * Hyprtick spinner: an arc sweeping around a faint track, with a thinner
 * arc counter-rotating inside it. Takes the text colour and is sized with className
 * (defaults to 1rem, like an icon), so it works inside any button.
 * Keep the markup in sync with the boot splash in /index.html.
 */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("h-4 w-4 shrink-0", className)} role="status" aria-label="Loading">
      <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="4" />
      <g className="ht-spin">
        <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray="38 88" />
      </g>
      <g className="ht-spin-rev">
        <circle cx="24" cy="24" r="12" fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" strokeDasharray="14 62" />
      </g>
    </svg>
  );
}

/**
 * Full-screen loader with the logo at its centre. Fades in and out; stays
 * mounted only while visible. Starts fully shown when `show` is true on mount,
 * so it can take over seamlessly from the boot splash.
 */
export function LoadingScreen({ show, label }: { show: boolean; label?: string }) {
  const [mounted, setMounted] = useState(show);
  const [visible, setVisible] = useState(show);
  const [text, setText] = useState(label);

  useEffect(() => {
    if (label) setText(label);
  }, [label]);

  useEffect(() => {
    if (show) {
      setMounted(true);
      const r = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(r);
    }
    setVisible(false);
    const t = setTimeout(() => setMounted(false), 300);
    return () => clearTimeout(t);
  }, [show]);

  if (!mounted) return null;
  return (
    <div
      aria-live="polite"
      aria-busy={show}
      className={cn(
        "fixed inset-0 z-[200] grid place-items-center bg-background/85 backdrop-blur-sm transition-opacity duration-300",
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      )}
    >
      <div className="flex flex-col items-center gap-5">
        <div className="relative h-24 w-24 text-primary">
          <div className="absolute inset-0 rounded-full bg-primary/10 blur-2xl" />
          <Spinner className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 grid place-items-center">
            <LogoMark className="ht-breathe h-9 w-9" />
          </div>
        </div>
        {text && (
          <div className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            {text}
            <span className="ht-dots" />
          </div>
        )}
      </div>
    </div>
  );
}

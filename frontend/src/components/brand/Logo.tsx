import { cn } from "@/lib/utils";

/**
 * Hyprtick mark: an "H" whose crossbar is a rising price tick, on a lime tile.
 * Keep in sync with /public/favicon.svg.
 */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-7 w-7 shrink-0", className)} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <rect width="32" height="32" rx="8" fill="#A3E635" />
      <rect x="7" y="7" width="4.5" height="18" rx="1.6" fill="#0B0E11" />
      <rect x="20.5" y="7" width="4.5" height="18" rx="1.6" fill="#0B0E11" />
      <path d="M10 19.5 L14 15.5 L17 18.5 L22.5 12" fill="none" stroke="#0B0E11" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const sizes = {
  sm: { mark: "h-5 w-5", text: "text-sm" },
  md: { mark: "h-6 w-6", text: "text-[15px]" },
  lg: { mark: "h-7 w-7", text: "text-base" },
};

/** Mark + wordmark. */
export function Logo({ size = "md", className }: { size?: keyof typeof sizes; className?: string }) {
  const s = sizes[size];
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className={s.mark} />
      <span className={cn("font-extrabold tracking-tight", s.text)}>
        HYPR<span className="text-primary">TICK</span>
      </span>
    </span>
  );
}

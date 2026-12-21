import { cn } from "@/lib/utils";

type ButtonStyleOptions = {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
  className?: string;
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants = {
  primary: "bg-accent text-btn-ink hover:bg-accent-hover",
  secondary: "border border-line bg-surface text-ink hover:border-ink-subtle",
  ghost: "text-ink-muted hover:bg-paper hover:text-ink",
} as const;

const sizes = {
  md: "h-11 px-5 text-[15px]",
  sm: "h-9 px-3 text-sm",
} as const;

/** Shared by <button> and <Link> so both look identical. */
export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

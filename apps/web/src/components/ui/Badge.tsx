import type { ReactNode } from "react";

export type BadgeTone = "brand" | "neutral" | "success" | "warning";

const toneClasses: Record<BadgeTone, string> = {
  brand: "bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300",
  neutral: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  success: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  warning: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
};

interface BadgeProps {
  tone?: BadgeTone;
  uppercase?: boolean;
  className?: string;
  children: ReactNode;
}

export function Badge({
  tone = "neutral",
  uppercase = false,
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
        uppercase ? "uppercase tracking-wide" : ""
      } ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

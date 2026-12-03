import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Editorial section index: a vermilion marker, the number, a rule and the label. */
export function SectionLabel({
  index,
  children,
  className,
  tone,
}: {
  index?: string;
  children: ReactNode;
  className?: string;
  tone?: "light" | "dark";
}) {
  const color = tone === "light" ? "text-obsidian" : tone === "dark" ? "text-arch" : undefined;
  return (
    <p className={cn("t-micro m-0 flex items-center gap-3 accent", color, className)}>
      <span aria-hidden="true" className="size-1.5 bg-vermilion" />
      {index && <span className="tabular-nums">{index}</span>}
      <span aria-hidden="true" className="h-px w-6 bg-current opacity-50" />
      <span className="muted">{children}</span>
    </p>
  );
}

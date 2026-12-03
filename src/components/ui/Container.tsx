import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Full-width row with the page gutters and an optional inner max width. */
export function Container({ children, className, as: Tag = "div" }: { children: ReactNode; className?: string; as?: "div" | "section" | "header" | "footer" | "nav" | "article" }) {
  return <Tag className={cn("gutter", className)}>{children}</Tag>;
}

/** 12-column editorial grid. Collapses to a single column under 768px unless `cols` says otherwise. */
export function Grid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-x-5 gap-y-8 md:grid-cols-12", className)}>{children}</div>;
}

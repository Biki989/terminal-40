"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { Magnetic } from "@/components/ui/Magnetic";

type Variant = "primary" | "outline" | "solid-light" | "solid-dark" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative isolate inline-flex items-center justify-center gap-3 overflow-hidden font-mono text-[0.75rem] font-medium uppercase tracking-[0.12em] whitespace-nowrap select-none transition-[transform,background-color,color,border-color] duration-[var(--d-base)] ease-out-quint active:scale-[0.98]";

const variants: Record<Variant, string> = {
  primary:
    "bg-vermilion text-obsidian hover:bg-[color-mix(in_srgb,var(--color-vermilion)_88%,var(--color-obsidian))]",
  outline:
    "border border-current text-current hover:bg-current/10",
  "solid-light": "bg-arch text-obsidian hover:bg-white",
  "solid-dark": "bg-obsidian text-arch hover:bg-charcoal",
  ghost: "text-current px-0",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4",
  md: "h-12 px-6",
  lg: "h-14 px-8 text-[0.8125rem]",
};

type Common = {
  variant?: Variant;
  size?: Size;
  /** Shows a diagonal arrow that nudges on hover. */
  arrow?: boolean;
  className?: string;
  /** Remove links inside off-screen carousel panels from the tab order (-1). */
  tabIndex?: number;
  children: ReactNode;
};

type AnchorProps = Common & { href: string; label?: string; onClick?: () => void; target?: string; rel?: string };
type NativeProps = Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & { href?: undefined };

export function Button(props: AnchorProps | NativeProps) {
  const { variant = "primary", size = "md", arrow = false, className, children } = props;
  const classes = cn(base, variants[variant], variant !== "ghost" && sizes[size], className);

  const content = (
    <>
      <span className="relative z-10">{children}</span>
      {arrow && (
        <ArrowUpRight
          aria-hidden="true"
          className="relative z-10 size-4 transition-transform duration-[var(--d-base)] ease-out-quint group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
          strokeWidth={1.75}
        />
      )}
    </>
  );

  if (props.href !== undefined) {
    const { href, label, onClick, target, rel, tabIndex } = props as AnchorProps;
    const anchor = (
      <TransitionLink
        href={href}
        label={label}
        onClick={onClick ? () => onClick() : undefined}
        target={target}
        rel={rel}
        tabIndex={tabIndex}
        className={classes}
      >
        {content}
      </TransitionLink>
    );
    return variant === "ghost" ? anchor : <Magnetic>{anchor}</Magnetic>;
  }

  const { href: _omit, label: _omitLabel, variant: _v, size: _s, arrow: _a, className: _c, children: _ch, ...rest } = props as NativeProps & {
    label?: string;
  };
  return (
    <button type="button" {...rest} className={classes}>
      {content}
    </button>
  );
}

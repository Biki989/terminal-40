"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { EASE } from "@/lib/motion";

type Props = {
  value: number;
  /** Formatting: Intl options for thousands separators etc. */
  format?: Intl.NumberFormatOptions;
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
};

/** Counts from zero to `value` when scrolled into view. Tabular numerals, no layout shift. */
export function Counter({ value, format, prefix = "", suffix = "", className, duration = 1.8 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduced = useReducedMotion();
  const locale = "en-IN";

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    const fmt = new Intl.NumberFormat(locale, format);
    if (reduced) {
      el.textContent = `${prefix}${fmt.format(value)}${suffix}`;
      return;
    }
    const controls = animate(0, value, {
      duration,
      ease: EASE.outExpo,
      onUpdate: (v) => {
        el.textContent = `${prefix}${fmt.format(Math.round(v))}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, value, format, prefix, suffix, reduced, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {new Intl.NumberFormat(locale, format).format(value)}
      {suffix}
    </span>
  );
}

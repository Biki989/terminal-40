"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { EASE, DUR, viewportOnce } from "@/lib/motion";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** Reveal every time it enters the viewport instead of once. */
  repeat?: boolean;
  as?: "div" | "p" | "span" | "li" | "figure" | "h1" | "h2" | "h3" | "section";
};

/** Fade-and-rise on scroll into view. */
export function Reveal({ children, className, delay = 0, y = 28, repeat = false, as = "div" }: RevealProps) {
  const Tag = motion[as];
  const reduced = useReducedMotion();
  return (
    <Tag
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={repeat ? { once: false, margin: "0px 0px -10% 0px" } : viewportOnce}
      transition={{ duration: DUR.text, ease: EASE.outQuint, delay }}
    >
      {children}
    </Tag>
  );
}

/**
 * Masked line reveal for display type. Pass an array of lines; each line rises
 * out of its own clip mask in sequence. Falls back to static text with reduced motion.
 */
export function SplitLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  as: Tag = "h2",
  id,
}: {
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  id?: string;
}) {
  const MotionTag = motion[Tag];
  const reduced = useReducedMotion();
  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren: delay } },
  };
  const line: Variants = {
    hidden: { y: "110%" },
    show: { y: "0%", transition: { duration: DUR.text + 0.1, ease: EASE.outQuint } },
  };
  return (
    <MotionTag
      id={id}
      className={className}
      variants={reduced ? undefined : container}
      initial={reduced ? false : "hidden"}
      whileInView="show"
      viewport={viewportOnce}
    >
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span variants={reduced ? undefined : line} className={cn("block will-change-transform", lineClassName)}>
            {l}
          </motion.span>
        </span>
      ))}
    </MotionTag>
  );
}

/** Word-by-word masked reveal for a paragraph or headline. */
export function SplitWords({ text, className, delay = 0, stagger = 0.025 }: { text: string; className?: string; delay?: number; stagger?: number }) {
  const reduced = useReducedMotion();
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
          <motion.span
            className="inline-block will-change-transform"
            initial={reduced ? false : { y: "105%" }}
            whileInView={{ y: "0%" }}
            viewport={viewportOnce}
            transition={{ duration: DUR.text, ease: EASE.outQuint, delay: delay + i * stagger }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </>
  );
}

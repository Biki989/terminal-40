"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { DUR, EASE } from "@/lib/motion";
import { Wordmark } from "@/components/ui/Wordmark";

type Phase = "idle" | "covering" | "revealing";

type TransitionContextValue = {
  navigate: (href: string, label?: string) => void;
  /** Called by the route template when a new page has mounted. */
  reveal: () => void;
  phase: Phase;
};

const TransitionContext = createContext<TransitionContextValue>({
  navigate: () => {},
  reveal: () => {},
  phase: "idle",
});

export function useTransition() {
  return useContext(TransitionContext);
}

const COVER_MS = 420;

/**
 * Curtain page transition. Links call `navigate()`: the curtain covers the
 * viewport, the route changes underneath, and the new page's template calls
 * `reveal()` to lift the curtain. With reduced motion the route changes directly.
 */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [label, setLabel] = useState("");
  const phaseRef = useRef<Phase>("idle");
  const timers = useRef<number[]>([]);

  const setPhase = useCallback((p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  }, []);
  const clearTimers = useCallback(() => {
    for (const t of timers.current) window.clearTimeout(t);
    timers.current = [];
  }, []);

  const navigate = useCallback(
    (href: string, lbl = "") => {
      if (reduced || phaseRef.current !== "idle") {
        router.push(href);
        return;
      }
      clearTimers();
      setLabel(lbl);
      setPhase("covering");
      timers.current.push(window.setTimeout(() => router.push(href), COVER_MS - 40));
      // Safety net: never leave the curtain stuck if a route fails to mount.
      timers.current.push(window.setTimeout(() => setPhase("idle"), 8000));
    },
    [router, reduced, clearTimers, setPhase],
  );

  const reveal = useCallback(() => {
    if (phaseRef.current === "idle") return;
    clearTimers();
    const lift = () => {
      setPhase("revealing");
      timers.current.push(window.setTimeout(() => setPhase("idle"), DUR.page * 1000 + 40));
    };
    if (phaseRef.current === "covering") timers.current.push(window.setTimeout(lift, COVER_MS));
    else lift();
  }, [clearTimers, setPhase]);

  useEffect(() => clearTimers, [clearTimers]);

  return (
    <TransitionContext.Provider value={{ navigate, reveal, phase }}>
      {children}
      <motion.div
        aria-hidden="true"
        className="theme-dark fixed inset-0 z-[95] flex items-end pointer-events-none"
        initial={false}
        animate={{ y: phase === "idle" ? "100%" : phase === "covering" ? "0%" : "-100%" }}
        transition={{ duration: phase === "covering" ? COVER_MS / 1000 : DUR.page, ease: EASE.inOutArch }}
        style={{ visibility: phase === "idle" ? "hidden" : "visible" }}
      >
        <div className="absolute inset-x-0 top-0 h-[var(--spacing-header)] gutter flex items-center">
          <Wordmark href="/" className="text-[1.3rem] pointer-events-none" tabIndex={-1} />
        </div>
        <div className="w-full gutter pb-[var(--spacing-gutter)] flex flex-wrap items-end justify-between gap-4">
          <p className="t-display m-0">{label}</p>
          <p className="t-micro text-concrete m-0 pb-2">Now arriving</p>
        </div>
      </motion.div>
    </TransitionContext.Provider>
  );
}

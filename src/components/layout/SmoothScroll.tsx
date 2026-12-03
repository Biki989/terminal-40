"use client";

import { type ReactNode, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePrefersReducedMotion, useFinePointer } from "@/hooks/useMediaQuery";

gsap.registerPlugin(ScrollTrigger);

type LenisLike = { stop: () => void; start: () => void; scrollTo: (target: number | string | HTMLElement, opts?: Record<string, unknown>) => void };

declare global {
  interface Window {
    __lenis?: LenisLike;
  }
}

/**
 * Lenis smooth scrolling, driven by the GSAP ticker so ScrollTrigger stays in
 * sync. Disabled for reduced-motion users and on touch devices, where native
 * momentum scrolling is already the better experience.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const finePointer = useFinePointer();

  useEffect(() => {
    if (reduced || !finePointer) return;
    let lenis: InstanceType<typeof import("lenis").default> | null = null;
    let cleanup = () => {};
    let cancelled = false;

    (async () => {
      const { default: Lenis } = await import("lenis");
      if (cancelled) return;
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1, syncTouch: false });
      const tick = (time: number) => lenis?.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      window.__lenis = lenis;
      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis?.destroy();
        lenis = null;
        if (window.__lenis) delete window.__lenis;
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [reduced, finePointer]);

  return <>{children}</>;
}

/** Scrolls to a target through Lenis when available, otherwise natively. */
export function scrollToTarget(target: number | string | HTMLElement, offset = 0) {
  const lenis = typeof window !== "undefined" ? window.__lenis : undefined;
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.2 });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior: "smooth" });
    return;
  }
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: "smooth" });
}

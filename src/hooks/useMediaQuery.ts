"use client";

import { useEffect, useState } from "react";

type Query = string | (() => string);

function subscribe(query: string, onChange: () => void) {
  const mql = window.matchMedia(query);
  onChange();
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/** Reactive media query. Returns `false` on the server and until mounted. */
export function useMediaQuery(query: Query): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const q = typeof query === "function" ? query() : query;
    return subscribe(q, () => setMatches(window.matchMedia(q).matches));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return matches;
}

export const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
export const useFinePointer = () => useMediaQuery("(pointer: fine) and (hover: hover)");
export const useIsDesktop = () => useMediaQuery("(min-width: 1024px)");
export const useHydrated = () => useMediaQuery("(min-width: 0px)");

/** True once the component has mounted on the client (avoids hydration mismatches). */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

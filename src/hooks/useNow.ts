"use client";

import { useEffect, useState } from "react";

/**
 * The current time, null until mounted so server and client markup match.
 * Refreshes every `intervalMs` so opening-status labels stay honest.
 */
export function useNow(intervalMs = 60_000): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

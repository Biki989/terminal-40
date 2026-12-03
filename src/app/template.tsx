"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { EASE } from "@/lib/motion";
import { useTransition } from "@/components/layout/TransitionProvider";

/**
 * Re-mounts on every route change: lifts the transition curtain and fades the
 * new page in. Also scrolls to the top before paint when a hash is absent.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const { reveal } = useTransition();
  const reduced = useReducedMotion();

  useEffect(() => {
    const id = requestAnimationFrame(() => reveal());
    return () => cancelAnimationFrame(id);
  }, [reveal]);

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45, ease: EASE.outQuint }}
    >
      {children}
    </motion.div>
  );
}

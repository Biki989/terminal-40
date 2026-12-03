"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import { TransitionProvider } from "@/components/layout/TransitionProvider";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

/** Routes that own the whole viewport (the explorer has its own compact footer). */
const IMMERSIVE = new Set(["/explore"]);

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const immersive = IMMERSIVE.has(pathname);
  return (
    <MotionConfig reducedMotion="user">
      <TransitionProvider>
        <SmoothScroll>
          <SiteHeader />
          <main id="main">{children}</main>
          {!immersive && <SiteFooter />}
        </SmoothScroll>
      </TransitionProvider>
    </MotionConfig>
  );
}

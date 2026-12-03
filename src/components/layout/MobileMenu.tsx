"use client";

import { forwardRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { NAV_LINKS, SITE } from "@/data/site";
import { EASE, DUR } from "@/lib/motion";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { Button } from "@/components/ui/Button";

type Props = {
  open: boolean;
  onClose: () => void;
  isActive: (href: string) => boolean;
};

/** Full-screen editorial menu for small screens. Focus is trapped by the header while open. */
export const MobileMenu = forwardRef<HTMLDivElement, Props>(function MobileMenu({ open, onClose, isActive }, ref) {
  const reduced = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="theme-dark fixed inset-0 z-[60] flex flex-col lg:hidden"
          initial={reduced ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          animate={reduced ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
          exit={reduced ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: DUR.base + 0.2, ease: EASE.inOutArch }}
        >
          <div className="h-[var(--spacing-header)] gutter flex items-center justify-between">
            <p className="t-micro text-concrete m-0">Menu</p>
            <button type="button" onClick={onClose} aria-label="Close menu" className="-mr-2 inline-flex size-11 items-center justify-center">
              <span className="t-micro">Close</span>
            </button>
          </div>

          <nav aria-label="Mobile" className="flex-1 gutter flex flex-col justify-center">
            <ul className="list-none m-0 p-0 flex flex-col">
              {NAV_LINKS.map((link, i) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href} className="border-b border-arch/15">
                    <motion.div
                      initial={reduced ? false : { y: 40, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={reduced ? { opacity: 0 } : { y: 20, opacity: 0 }}
                      transition={{ duration: DUR.text, ease: EASE.outQuint, delay: 0.12 + i * 0.06 }}
                    >
                      <TransitionLink
                        href={link.href}
                        label={link.label}
                        aria-current={active ? "page" : undefined}
                        className="flex items-baseline gap-4 py-4 text-arch"
                      >
                        <span className="t-micro w-8 shrink-0 tabular-nums text-vermilion">0{i + 1}</span>
                        <span className="t-display-s">{link.label}</span>
                        {active && <span className="t-micro ml-auto text-concrete">You are here</span>}
                      </TransitionLink>
                    </motion.div>
                  </li>
                );
              })}
            </ul>
            <motion.div
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.45, duration: DUR.base }}
            >
              <Button href="/explore" label="Explore" variant="primary" size="md" arrow>
                Explore terminal
              </Button>
              <a href={`mailto:${SITE.contact.general}`} className="link-arrow t-micro text-arch">
                Enquiries <ArrowUpRight className="link-arrow__icon size-3.5" aria-hidden="true" />
              </a>
            </motion.div>
          </nav>

          <div className="gutter pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6 flex flex-wrap items-end justify-between gap-4 border-t border-arch/15">
            <div>
              <p className="t-micro text-concrete m-0">{SITE.location.line1}</p>
              <p className="t-micro text-concrete m-0 mt-1">Mon–Fri 10:00–23:00 · Sat–Sun 09:00–23:30</p>
            </div>
            <div className="flex gap-5">
              {SITE.social.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="link-arrow t-micro text-arch">
                  {s.label}
                </a>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

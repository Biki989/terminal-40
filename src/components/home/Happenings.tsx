"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { EVENTS } from "@/data/events";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Picture } from "@/components/ui/Picture";
import { Button } from "@/components/ui/Button";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { useFinePointer } from "@/hooks/useMediaQuery";

const fmtDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }).toUpperCase();
const fmtRange = (start: string, end: string) => (start === end ? fmtDate(start) : `${fmtDate(start)} – ${fmtDate(end)}`);

/** 07 — What's happening. Editorial rows with an image preview that trails the cursor on fine pointers. */
export function Happenings() {
  const upcoming = [...EVENTS].sort((a, b) => a.start.localeCompare(b.start)).slice(0, 4);
  const [hover, setHover] = useState<number | null>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 28, mass: 0.7 });
  const sy = useSpring(y, { stiffness: 220, damping: 28, mass: 0.7 });
  const active = upcoming.find((e) => e.id === hover);
  const showPreview = fine && !reduced;

  const track = (e: React.MouseEvent) => {
    if (!showPreview || !section.current) return;
    const r = section.current.getBoundingClientRect();
    x.set(e.clientX - r.left + 28);
    y.set(e.clientY - r.top - 132);
  };

  return (
    <section ref={section} data-nav="light" className="theme-light relative overflow-clip" onMouseMove={track}>
      <div className="gutter pt-[var(--spacing-section)] pb-[var(--spacing-section)]">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-3">
            <SectionLabel index="07" tone="light">
              What's happening
            </SectionLabel>
          </div>
          <div className="md:col-span-8 lg:col-span-7">
            <h2 className="t-display m-0 text-obsidian max-w-[14ch] text-pretty">Nine nights, one long table.</h2>
            <p className="t-lead muted mt-6 m-0 max-w-[46ch]">
              Festivals, live music, openings and workshops run through the year. Here is what is coming to the concourse next.
            </p>
          </div>
        </div>

        <ol className="mt-16 list-none p-0 m-0 border-t border-obsidian/20" onMouseLeave={() => setHover(null)}>
          {upcoming.map((e) => (
            <li key={e.slug} className="border-b border-obsidian/20">
              <TransitionLink
                href={`/events/${e.slug}`}
                label={e.title}
                className="group grid grid-cols-[5.5rem_1fr_auto] md:grid-cols-[10rem_1fr_16rem_auto] items-center gap-x-5 py-6 md:py-7 text-obsidian no-underline transition-[background-color,padding] duration-[var(--d-base)] ease-out-quint md:hover:bg-obsidian/[0.03]"
                onMouseEnter={() => fine && setHover(e.id)}
                onFocus={() => fine && setHover(e.id)}
                onBlur={() => fine && setHover(null)}
              >
                <span className="t-mono text-small leading-tight">
                  <span className="block">{fmtDate(e.start)}</span>
                  <span className="block text-concrete-dark">{e.start === e.end ? e.time : fmtRange(e.start, e.end)}</span>
                </span>
                <span className="min-w-0">
                  <span className="t-micro block muted">{e.categories.join(" · ")}</span>
                  <span className="t-display-s block mt-1 text-pretty">{e.title}</span>
                </span>
                <span className="hidden md:block t-small muted">{e.location}</span>
                <ArrowUpRight
                  className="size-6 shrink-0 transition-transform duration-[var(--d-base)] ease-out-quint group-hover:translate-x-1 group-hover:-translate-y-1"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </TransitionLink>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <p className="t-small muted m-0">{EVENTS.length} events listed · updated weekly</p>
          <Button href="/events" label="What's On" variant="outline" size="md" arrow className="text-obsidian">
            All events
          </Button>
        </div>
      </div>

      {showPreview && (
        <div className="pointer-events-none absolute inset-0 z-10 hidden md:block" aria-hidden="true">
          <AnimatePresence>
            {active && (
              <motion.div
                key={active.slug}
                className="absolute w-[22rem] aspect-[4/3] overflow-hidden"
                style={{ x: sx, y: sy }}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <Picture id={active.image} alt="" sizes="22rem" className="size-full" style={{ width: "100%", height: "100%" }} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}

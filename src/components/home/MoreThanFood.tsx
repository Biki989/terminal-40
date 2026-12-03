"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Picture } from "@/components/ui/Picture";
import { Button } from "@/components/ui/Button";
import { Reveal, SplitLines } from "@/components/ui/Reveal";

const PILLARS = [
  {
    image: "life/live-music",
    kicker: "Music",
    title: "Soul under the skylight.",
    body: "Every Thursday the mezzanine bridge becomes a stage for soul, jazz and indie artists from the region. Free with any same-day receipt.",
    href: "/events/live-music",
  },
  {
    image: "life/workshop",
    kicker: "Workshops",
    title: "Learn it from the kitchens.",
    body: "Chaat classes with the houses that built the tradition, Little Chefs on Saturdays, and a monthly programme that moves between the outlets.",
    href: "/events/chaat-workshop",
  },
  {
    image: "life/family",
    kicker: "Family",
    title: "A room that works for everyone.",
    body: "Family rooms on both levels, a quiet hall off the concourse, step-free routes end to end and nine hundred seats that nobody owns.",
    href: "/visit",
  },
];

/** 06 — More than food. Full-bleed lifestyle imagery with a parallax drift and an asymmetric editorial row. */
export function MoreThanFood() {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-lifecycle]",
        { yPercent: -8, scale: 1.12 },
        { yPercent: 8, scale: 1.12, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={ref} data-nav="dark" className="theme-dark bg-obsidian overflow-clip">
      <div className="relative h-[70svh] min-h-[480px] overflow-hidden">
        <div data-lifecycle className="absolute inset-0 will-change-transform">
          <Picture
            id="life/evening-gather"
            alt="A group of friends sharing plates at a long oak table in the terminal in the evening"
            sizes="100vw"
            className="size-full"
            style={{ width: "100%", height: "100%" }}
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 gutter pb-[clamp(2rem,6vh,4rem)]">
          <p className="t-micro m-0 mb-6 text-arch">
            <span className="text-vermilion">06</span> — More than food
          </p>
          <SplitLines as="h2" className="t-display m-0 text-arch max-w-[12ch] text-pretty" lines={[<span key="a">Come to eat.</span>, <span key="b">Stay for the room.</span>]} />
        </div>
      </div>

      <div className="gutter pt-[calc(var(--spacing-section)*0.6)] pb-[var(--spacing-section)]">
        <div className="grid gap-x-5 gap-y-14 md:grid-cols-12">
          {PILLARS.map((p, i) => {
            const spans = ["md:col-span-5", "md:col-span-4 md:col-start-2", "md:col-span-4 md:col-start-9"];
            const offsets = ["", "md:mt-24", "md:-mt-6"];
            return (
              <Reveal key={p.kicker} className={`${spans[i]} ${offsets[i]}`} delay={i * 0.08}>
                <div className="overflow-hidden">
                  <Picture
                    id={p.image}
                    alt=""
                    sizes="(min-width: 768px) 40vw, 100vw"
                    className="aspect-[4/5] transition-transform duration-[1200ms] ease-out-quint hover:scale-[1.03]"
                  />
                </div>
                <p className="t-micro mt-6 m-0 mb-4 text-concrete">{p.kicker}</p>
                <h3 className="t-display-s m-0 text-arch max-w-[14ch] text-pretty">{p.title}</h3>
                <p className="t-body muted mt-4 m-0 max-w-[44ch]">{p.body}</p>
                <p className="mt-6 m-0">
                  <Button href={p.href} label="What's on" variant="ghost" className="text-arch" arrow>
                    {i === 2 ? "Plan a visit" : "See dates"}
                  </Button>
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { SITE, STATISTICS } from "@/data/site";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Counter } from "@/components/ui/Counter";
import { Reveal, SplitLines } from "@/components/ui/Reveal";
import { Picture } from "@/components/ui/Picture";
import { Button } from "@/components/ui/Button";

/** 03 — The destination. Editorial introduction with typography-led statistics. */
export function Destination() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-parallax]",
        { yPercent: -6 },
        { yPercent: 6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
    }, el);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section data-nav="light" className="theme-light" ref={ref}>
      <div className="gutter pt-[var(--spacing-section)] pb-[calc(var(--spacing-section)*0.6)]">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-3">
            <SectionLabel index="03" tone="light">
              The destination
            </SectionLabel>
          </div>
          <div className="md:col-span-8 lg:col-span-7">
            <SplitLines
              as="h2"
              className="t-display-xl m-0 text-obsidian"
              lines={[<span key="a">Forty kitchens.</span>, <span key="b">One long table.</span>]}
            />
            <div className="mt-12 grid gap-8 sm:grid-cols-2">
              <div>
                <p className="t-lead m-0 text-pretty">
                  Terminal 40 is a 160-metre pavilion on Meridian Boulevard: a double-height, skylit concourse with twenty-one storefronts on the ground and nineteen more on the mezzanine, all facing the same room.
                </p>
              </div>
              <div className="sm:pt-10">
                <p className="t-body muted m-0">
                  It is built around a simple observation — people do not agree on what to eat, but they do want to eat together. So the kitchens are deliberately different: a ramen counter beside an Assamese thali room, a doughnut shop beside a dosa pass, and between them nine hundred seats under one roof. You order from anywhere. You sit anywhere.
                </p>
                <p className="mt-6 m-0">
                  <Button href="/about" label="About" variant="ghost" className="text-obsidian" arrow>
                    The concept
                  </Button>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics as a typographic composition: baseline-aligned, hairline-separated, no cards. */}
        <div className="mt-[calc(var(--spacing-section)*0.7)] border-t border-obsidian/20">
          <dl className="m-0 grid md:grid-cols-12">
            <div className="py-10 md:py-14 md:col-span-5 md:pr-8 md:border-r md:border-obsidian/20">
              <dt className="t-micro muted m-0 mb-6">Food outlets</dt>
              <dd className="m-0">
                <span className="t-hero block text-obsidian tabular-nums">
                  <Counter value={STATISTICS.outlets} />
                </span>
              </dd>
            </div>
            <div className="py-10 md:py-14 md:col-span-4 md:px-8 md:border-r md:border-obsidian/20 border-t md:border-t-0 border-obsidian/20">
              <dt className="t-micro muted m-0 mb-6">Cuisines</dt>
              <dd className="m-0">
                <span className="t-display-xl block text-obsidian tabular-nums">
                  <Counter value={STATISTICS.cuisinesMin} suffix="+" />
                </span>
              </dd>
            </div>
            <div className="py-10 md:py-14 md:col-span-3 md:pl-8 border-t md:border-t-0 border-obsidian/20">
              <dt className="t-micro muted m-0 mb-6">Destination</dt>
              <dd className="m-0">
                <span className="t-display-xl block text-vermilion">One</span>
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-[calc(var(--spacing-section)*0.6)] grid gap-8 md:grid-cols-12 items-end">
          <div className="md:col-span-7 overflow-hidden" data-parallax-wrap>
            <div data-parallax>
              <Picture
                id="arch/interior-mezzanine"
                alt="The double-height concourse seen from the mezzanine, with long shared tables and glass storefronts on both levels"
                sizes="(min-width: 768px) 58vw, 100vw"
                className="aspect-[16/10]"
              />
            </div>
          </div>
          <div className="md:col-span-4 md:col-start-9">
            <Reveal>
              <p className="t-micro muted m-0 mb-4">The concourse</p>
              <h3 className="t-display-s m-0 text-obsidian text-pretty">{STATISTICS.seating} seats that belong to everyone.</h3>
              <p className="t-body muted mt-5 m-0">
                There are no reserved tables in the building. Four long seating bands run down the concourse, from the west entrance to the east hall, and every outlet delivers to any of them.
              </p>
              <ul className="mt-8 grid grid-cols-2 gap-y-4 list-none p-0 m-0 border-t border-obsidian/20">
                {[
                  ["Levels", "02"],
                  ["Gross floor area", `${(STATISTICS.area / 1000).toFixed(1)}k m²`],
                  ["Skylight", "120 m"],
                  ["Daily hours", `${SITE.hours.weekday.open}–${SITE.hours.weekend.close}`],
                ].map(([k, v]) => (
                  <li key={k} className="pt-4">
                    <p className="t-micro muted m-0">{k}</p>
                    <p className="t-mono text-obsidian mt-1 m-0 text-base">{v}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

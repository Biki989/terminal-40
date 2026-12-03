"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSearchParams } from "next/navigation";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Picture } from "@/components/ui/Picture";
import { Button } from "@/components/ui/Button";
import { RESTAURANTS } from "@/data/restaurants";
import { cuisineName } from "@/data/cuisines";
import type { CuisineId } from "@/data/types";

gsap.registerPlugin(ScrollTrigger);

type Flavour = { title: string; cuisines: CuisineId[]; image: string; blurb: string };

const FLAVOURS: Flavour[] = [
  { title: "Burgers", cuisines: ["burgers"], image: "gallery/burgers", blurb: "Smashed, flame-grilled and stacked high." },
  { title: "Pizza", cuisines: ["pizza"], image: "gallery/pizza", blurb: "By the slice, by the box, by the metre." },
  { title: "Coffee", cuisines: ["coffee"], image: "gallery/coffee", blurb: "Five roasters along one mezzanine corridor." },
  { title: "Asian", cuisines: ["asian"], image: "gallery/asian", blurb: "Momos, noodles, ramen and Korean fried chicken." },
  { title: "Indian", cuisines: ["north-indian", "south-indian", "street", "assamese"], image: "gallery/indian", blurb: "Butter chicken, dosas, kathi rolls and an Assamese thali." },
  { title: "Desserts", cuisines: ["desserts", "donuts"], image: "gallery/dessert", blurb: "Doughnuts, ice cream and everything baked." },
  { title: "Sandwiches", cuisines: ["sandwiches", "chai"], image: "gallery/sandwiches", blurb: "Built to order, with chai on the side." },
  { title: "Mexican", cuisines: ["mexican", "chicken"], image: "gallery/mexican", blurb: "Burritos, tacos and fried chicken." },
];

/**
 * 04 — Discover the flavours. An editorial gallery that moves sideways as the
 * page scrolls on desktop (pinned, scrubbed by GSAP). On touch and for
 * reduced-motion users it is a native horizontal snap scroller, so the page
 * never depends on the pinned behaviour.
 */
export function Flavours() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const reduced = useReducedMotion();
  const params = useSearchParams();
  const selected = params.get("cuisine");

  useEffect(() => {
    if (reduced) return;
    const mq = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
    let ctx: gsap.Context | undefined;
    const setup = () => {
      ctx?.revert();
      ctx = undefined;
      if (!mq.matches || !section.current || !track.current) {
        setPinned(false);
        return;
      }
      ctx = gsap.context(() => {
        const el = track.current as HTMLDivElement;
        const getDistance = () => el.scrollWidth - window.innerWidth;
        gsap.to(el, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section.current,
            start: "top top",
            end: () => `+=${getDistance()}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      }, section);
      setPinned(true);
      window.setTimeout(() => ScrollTrigger.refresh(), 200);
    };
    setup();
    mq.addEventListener("change", setup);
    return () => {
      mq.removeEventListener("change", setup);
      ctx?.revert();
    };
  }, [reduced]);

  const query = (c: CuisineId[]) => c.map((x) => `cuisine=${x}`).join("&");

  return (
    <section ref={section} data-nav="dark" className="theme-dark bg-obsidian">
      <div className="gutter pt-[var(--spacing-section)] pb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <SectionLabel index="04">Discover the flavours</SectionLabel>
          <h2 className="t-display m-0 mt-6 text-arch max-w-[16ch] text-pretty">Eight ways in. Forty kitchens behind them.</h2>
        </div>
        <p className="t-micro muted m-0 hidden md:block">{pinned ? "Scroll to move sideways" : "Swipe to explore"}</p>
      </div>

      <div
        ref={track}
        className={pinned ? "flex w-max items-stretch will-change-transform" : "snap-row no-scrollbar md:pb-4"}
        {...(pinned ? {} : { "aria-label": "Flavours" })}
      >
        {FLAVOURS.map((f, i) => {
          const outlets = RESTAURANTS.filter((r) => f.cuisines.includes(r.cuisine));
          const isOn = selected !== null && f.cuisines.includes(selected as CuisineId);
          return (
            <article
              key={f.title}
              className="group relative shrink-0 w-[82vw] sm:w-[60vw] lg:w-[44vw] xl:w-[36vw] aspect-[4/5] lg:aspect-auto lg:h-[calc(100svh-17rem)] lg:min-h-[520px] snap-start overflow-hidden border-l border-arch/15"
            >
              <Picture id={f.image} alt="" sizes="(min-width: 1280px) 36vw, (min-width: 1024px) 44vw, (min-width: 640px) 60vw, 82vw" className="absolute inset-0" style={{ width: "100%", height: "100%" }} />
              <div aria-hidden="true" className="photo-shade absolute inset-0" />
              <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-7">
                <div className="flex items-start justify-between">
                  <span className="t-mono text-arch text-xs">{String(i + 1).padStart(2, "0")} / {String(FLAVOURS.length).padStart(2, "0")}</span>
                  {isOn && <span className="t-micro text-obsidian bg-vermilion px-2 py-1">Filtered</span>}
                </div>
                <div>
                  <p className="t-micro m-0 mb-3 text-concrete">
                    {f.cuisines.map((c) => cuisineName(c)).filter((v, idx, arr) => arr.indexOf(v) === idx).join(" · ")}
                  </p>
                  <h3 className="t-display m-0 text-arch">{f.title}</h3>
                  <p className="t-lead m-0 mt-3 max-w-[34ch] text-arch/90">{f.blurb}</p>
                  <div className="mt-6 flex flex-col gap-4 opacity-100 transition-opacity duration-[var(--d-base)] lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                    <p className="t-small m-0 text-arch/80 max-w-[42ch]">
                      {outlets.length} {outlets.length === 1 ? "outlet" : "outlets"} · {outlets
                        .slice(0, 4)
                        .map((o) => o.name)
                        .join(", ")}
                      {outlets.length > 4 ? ` +${outlets.length - 4}` : ""}
                    </p>
                    <Button
                      href={`/outlets?${query(f.cuisines)}`}
                      label="Food directory"
                      variant="solid-light"
                      size="sm"
                      arrow
                      tabIndex={pinned ? -1 : 0}
                      className="self-start"
                    >
                      See {f.title.toLowerCase()}
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="gutter py-10 border-t border-arch/15 flex flex-wrap items-center justify-between gap-4">
        <p className="t-small muted m-0">{RESTAURANTS.length} outlets · {new Set(RESTAURANTS.map((r) => r.cuisine)).size} cuisines · two levels</p>
        <Button href="/outlets" label="Food directory" variant="outline" size="md" arrow className="text-arch">
          Discover all outlets
        </Button>
      </div>
    </section>
  );
}

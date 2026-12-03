"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { SITE } from "@/data/site";
import { EASE } from "@/lib/motion";
import { Picture } from "@/components/ui/Picture";
import { Button } from "@/components/ui/Button";
import { SplitLines } from "@/components/ui/Reveal";

/** Local time and today's concourse hours, rendered client-side only. */
function useLocalClock() {
  const [state, setState] = useState<{ time: string; open: string } | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const day = now.getDay();
      const hours = day === 0 || day === 6 ? SITE.hours.weekend : SITE.hours.weekday;
      const hm = now.getHours() * 60 + now.getMinutes();
      const [oh, om] = hours.open.split(":").map(Number);
      const [ch, cm] = hours.close.split(":").map(Number);
      const isOpen = hm >= oh * 60 + om && hm < ch * 60 + cm;
      setState({
        time: now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: false }),
        open: isOpen ? `Open now · until ${hours.close}` : `Opens ${hours.open} · closes ${hours.close}`,
      });
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, []);
  return state;
}

export function Hero() {
  const reduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoAllowed, setVideoAllowed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const clock = useLocalClock();

  // The film is an enhancement: mount it only after the page has loaded, never
  // for reduced-motion users or on data-saving connections.
  useEffect(() => {
    if (reduced) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const arm = () => window.setTimeout(() => setVideoAllowed(true), 900);
    const id = document.readyState === "complete" ? arm() : -1;
    if (id === -1) window.addEventListener("load", arm, { once: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("load", arm);
    };
  }, [reduced]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <section id="arrival" data-nav="dark" className="theme-photo relative h-[100svh] min-h-[640px] overflow-hidden bg-obsidian">
      <motion.div
        className="absolute inset-0"
        initial={reduced ? false : { scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.6, ease: EASE.outQuint }}
      >
        <Picture
          id="arch/hero-exterior"
          alt="The glass entrance pavilion of Terminal 40 at dusk, seen across a wet plaza with people walking toward the doors"
          sizes="100vw"
          priority
          className="absolute inset-0 size-full"
          style={{ width: "100%", height: "100%" }}
        />
        {videoAllowed && (
          <video
            ref={videoRef}
            className={cn("absolute inset-0 size-full object-cover transition-opacity duration-1000 ease-out-quint", videoReady ? "opacity-100" : "opacity-0")}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            disablePictureInPicture
            tabIndex={-1}
            aria-hidden="true"
            onCanPlay={() => setVideoReady(true)}
          >
            <source src="/videos/hero.webm" type="video/webm" />
            <source src="/videos/hero.mp4" type="video/mp4" />
          </video>
        )}
      </motion.div>

      {/* Legibility gradient — bottom third only, the architecture stays visible. */}
      <div aria-hidden="true" className="photo-shade absolute inset-0" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[30vh] bg-gradient-to-b from-obsidian/55 to-transparent" />

      {/* Architectural column rules */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[var(--spacing-gutter)] right-[var(--spacing-gutter)] hidden md:block rule-cols opacity-[0.12]" />

      <div className="relative z-10 flex h-full flex-col justify-end gutter pb-[clamp(1.5rem,4vh,3rem)]">
        <div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-2">
          <p className="t-micro m-0">Food destination · Navapura Trade District</p>
          <p className="t-micro m-0 text-concrete">Two levels · 40 outlets · Open daily</p>
        </div>

        <div className="grid items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-9 xl:col-span-8">
            <h1 className="t-hero m-0 text-arch">
              <SplitLines
                as="div"
                lines={[
                  <span key="1">
                    All cravings<span className="text-vermilion">.</span>
                  </span>,
                  <span key="2">One</span>,
                  <span key="3">destination.</span>,
                ]}
                stagger={0.12}
                delay={0.25}
              />
            </h1>
          </div>

          <div className="md:col-span-3 xl:col-span-4 flex flex-col gap-6 md:pb-3">
            <p className="t-lead m-0 max-w-[34ch] text-balance">
              Forty kitchens, two levels and one long skylight. The places you crave, in a building worth arriving at.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button href="/explore" label="Explore" variant="primary" size="lg" arrow>
                Explore the terminal
              </Button>
              <Button href="/outlets" label="Food directory" variant="ghost" className="text-arch">
                Browse the directory
              </Button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-end justify-between gap-6 border-t border-arch/20 pt-4">
          <a href="#enter" className="group inline-flex items-center gap-3 text-arch no-underline" aria-label="Scroll to enter the terminal">
            <span className="relative block h-10 w-px overflow-hidden bg-arch/30" aria-hidden="true">
              <motion.span
                className="absolute inset-x-0 top-0 h-1/2 bg-arch"
                animate={reduced ? undefined : { y: ["-100%", "200%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              />
            </span>
            <span className="t-micro">Scroll to enter</span>
          </a>
          <div className="flex items-center gap-5">
            {clock && (
              <p className="t-micro m-0 hidden text-concrete sm:block">
                <span className="tabular-nums text-arch">{clock.time}</span> · {clock.open}
              </p>
            )}
            {videoAllowed && (
              <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pause background film" : "Play background film"}
                aria-pressed={!playing}
                className="inline-flex size-10 items-center justify-center border border-arch/30 text-arch transition-colors hover:bg-arch/10"
              >
                {playing ? <Pause className="size-4" strokeWidth={1.5} aria-hidden="true" /> : <Play className="size-4" strokeWidth={1.5} aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

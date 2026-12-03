"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { Picture } from "@/components/ui/Picture";

const STAGES = [
  { kicker: "01 — Approach", title: "A long pavilion on the boulevard.", image: "arch/enter-approach" },
  { kicker: "02 — The canopy", title: "Steel and timber, held over the plaza.", image: "arch/enter-canopy" },
  { kicker: "03 — The threshold", title: "The doors open to the concourse.", image: "arch/enter-threshold" },
  { kicker: "04 — Inside", title: "Forty kitchens. One skylight.", image: "arch/interior-concourse" },
];

/**
 * 02 — Enter the terminal. A tall scroll track with a sticky stage: scroll
 * position scrubs a first-person walk from the plaza into the concourse.
 * Scrolling is never captured — the section simply occupies 320vh of the page.
 * Touch and reduced-motion users get a crossfade of stills instead of video.
 */
export function EnterJourney() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [progress, setProgress] = useState(0);
  const [videoMode, setVideoMode] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = document.getElementById("enter");
    if (!el) return;
    const video = videoRef.current;
    let frame = 0;
    let target = 0;
    let current = 0;
    let raf = 0;
    let active = false;

    const measure = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      target = p;
      setProgress(p);
      active = rect.bottom > 0 && rect.top < window.innerHeight;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    // Smoothly chase the scroll target on the video's timeline.
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!video || !videoReady || !active) return;
      const dur = video.duration;
      if (!Number.isFinite(dur) || dur === 0) return;
      const goal = target * (dur - 0.05);
      current += (goal - current) * 0.12;
      if (Math.abs(video.currentTime - current) > 0.02) {
        try {
          video.currentTime = current;
        } catch {
          /* not seekable yet */
        }
      }
    };

    const canVideo =
      !reduced &&
      window.matchMedia("(min-width: 1024px)").matches &&
      typeof document !== "undefined" &&
      document.createElement("video").canPlayType("video/mp4; codecs='avc1.42E01E'") !== "";
    setVideoMode(Boolean(canVideo));

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    if (canVideo) raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced, videoReady]);

  const seg = Math.min(STAGES.length - 1, Math.floor(progress * STAGES.length));
  const stageP = progress * STAGES.length - seg;

  return (
    <section id="enter" data-nav="dark" className="theme-dark relative h-[320vh] bg-obsidian">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Stills crossfade — always present so the section never depends on video. */}
        {STAGES.map((s, i) => {
          const distance = Math.abs(progress * (STAGES.length - 1) - i);
          const opacity = reduced ? (i === 0 ? 1 : 0) : Math.max(0, 1 - distance);
          return (
            <div
              key={s.image}
              aria-hidden="true"
              className="absolute inset-0 transition-opacity duration-500"
              style={{ opacity: videoMode && videoReady ? 0 : opacity }}
            >
              <Picture id={s.image} alt="" sizes="100vw" className="size-full" style={{ width: "100%", height: "100%" }} priority={i === 0} />
            </div>
          );
        })}

        {videoMode && (
          <video
            ref={videoRef}
            muted
            playsInline
            preload="auto"
            tabIndex={-1}
            aria-hidden="true"
            onCanPlay={() => setVideoReady(true)}
            onLoadedData={() => setVideoReady(true)}
            className={cn("absolute inset-0 size-full object-cover", videoReady ? "opacity-100" : "opacity-0")}
          >
            <source src="/videos/enter.mp4" type="video/mp4" />
          </video>
        )}

        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-obsidian/80 via-obsidian/30 to-transparent" />

        <div className="absolute inset-y-0 left-0 right-0 gutter flex flex-col justify-between py-[calc(var(--spacing-header)+1.5rem)] pb-[clamp(1.5rem,4vh,3rem)]">
          <div className="flex items-center justify-between">
            <p className="t-micro m-0 text-arch">
              <span className="text-vermilion">02</span> — Enter the terminal
            </p>
            <p className="t-micro m-0 text-concrete tabular-nums">
              {String(seg + 1).padStart(2, "0")} / 04
            </p>
          </div>

          <div className="relative min-h-[9rem] md:min-h-[11rem]">
            {STAGES.map((s, i) => {
              const distance = Math.abs(progress * (STAGES.length - 1) - i);
              const near = 1 - Math.min(1, distance);
              return (
                <div
                  key={s.kicker}
                  aria-hidden={i !== seg}
                  className="absolute inset-x-0 bottom-0 transition-[opacity,transform] duration-300 ease-out-quint"
                  style={{ opacity: reduced ? (i === 0 ? 1 : 0) : near, transform: `translateY(${(1 - near) * 16}px)`, pointerEvents: "none" }}
                >
                  <p className="t-micro m-0 mb-4 text-concrete">{s.kicker}</p>
                  <h2 className="t-display m-0 max-w-[14ch] text-arch text-pretty">{s.title}</h2>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex items-center gap-6">
            <div className="relative h-px flex-1 bg-arch/20" aria-hidden="true">
              <div className="absolute inset-y-0 left-0 bg-vermilion" style={{ width: `${progress * 100}%` }} />
            </div>
            <p className="t-micro m-0 w-24 text-right text-concrete tabular-nums">{Math.round(progress * 100)} m</p>
          </div>
        </div>
      </div>
    </section>
  );
}

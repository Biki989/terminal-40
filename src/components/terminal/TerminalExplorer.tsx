"use client";

/**
 * /explore — the interactive terminal. Desktop: full-viewport stage with a
 * side panel. Mobile: stage on top, bottom sheet for search, list and detail.
 * The 2D plan is always the base layer, so the page is useful before WebGL
 * has drawn a single frame and remains fully functional without it.
 */
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronUp, Footprints, Pause, Play, RotateCcw, X } from "lucide-react";
import { ZONE_BY_CODE } from "@/data/plan";
import { useIsDesktop, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { ExplorerPanel } from "./ExplorerPanel";
import { TerminalMap2d } from "./TerminalMap2d";
import { detectWebGL, prefersReducedMotionOS, prefersSaveData } from "./capabilities";
import { useTerminal, type FloorMode, type ViewMode } from "./store";

/** Three.js is only downloaded when the model is actually wanted. */
const Scene = dynamic(() => import("./TerminalScene"), { ssr: false, loading: () => null });

const SHEET = { peek: "48svh", full: "88svh" } as const;

function Segmented<T extends string>({ label, value, options, onChange, className }: { label: string; value: T; options: { value: T; label: string; hint?: string }[]; onChange: (v: T) => void; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn("flex border border-obsidian/20 bg-arch", className)}>
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            title={o.hint}
            onClick={() => onChange(o.value)}
            className={cn(
              "t-micro h-10 whitespace-nowrap px-3 transition-colors duration-[var(--d-fast)] sm:px-4",
              on ? "bg-obsidian text-arch" : "text-obsidian/70 hover:text-obsidian",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function ToolButton({ onClick, children, pressed, label, className }: { onClick: () => void; children: React.ReactNode; pressed?: boolean; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn(
        "t-micro inline-flex h-10 items-center gap-2 border border-obsidian/20 bg-arch px-3 whitespace-nowrap text-obsidian transition-colors duration-[var(--d-fast)] hover:bg-obsidian hover:text-arch",
        pressed && "bg-obsidian text-arch hover:bg-charcoal",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Legend() {
  const item = "flex items-center gap-2 t-mono text-xs text-obsidian/80";
  return (
    <ul aria-label="Legend" className="m-0 list-none border border-obsidian/15 bg-arch/90 p-3">
      <li className={item}>
        <span aria-hidden className="block h-3 w-5 bg-vermilion" />
        Selected
      </li>
      <li className={item}>
        <span aria-hidden className="block h-3 w-5 border border-dashed border-vermilion bg-arch" />
        Available to let
      </li>
      <li className={item}>
        <span aria-hidden className="block h-0 w-6 border-t-2 border-dashed border-vermilion" />
        Route from entrance
      </li>
      <li className={item}>
        <span aria-hidden className="block h-0 w-6 border-t-2 border-dashed border-[var(--color-success)]" />
        Step-free route
      </li>
    </ul>
  );
}

function WalkthroughHud({ bottom }: { bottom: string }) {
  const paused = useTerminal((s) => s.walkthroughPaused);
  const togglePause = useTerminal((s) => s.toggleWalkthroughPause);
  const setWalkthrough = useTerminal((s) => s.setWalkthrough);
  const progress = useTerminal((s) => s.walkthroughProgress);
  const seek = useTerminal((s) => s.seekWalkthrough);
  return (
    <motion.div
      role="region"
      aria-label="Guided walkthrough controls"
      style={{ bottom }}
      className="absolute left-1/2 z-30 w-[min(92vw,34rem)] -translate-x-1/2 border border-arch/20 bg-obsidian p-4 text-arch"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.24 }}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="t-micro m-0">Guided walkthrough · drag to look around</p>
        <button type="button" onClick={() => setWalkthrough(false)} className="t-micro inline-flex items-center gap-1 text-arch hover:text-vermilion" aria-label="Exit walkthrough">
          Exit <X aria-hidden className="size-3.5" />
        </button>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" onClick={() => seek(progress - 0.06)} className="grid size-9 place-items-center border border-arch/25 hover:border-arch" aria-label="Step back">
          <ChevronDown aria-hidden className="size-4 rotate-90" />
        </button>
        <button
          type="button"
          onClick={togglePause}
          className="grid size-9 place-items-center bg-vermilion text-obsidian hover:bg-arch"
          aria-label={paused ? "Resume walking" : "Pause walking"}
          aria-pressed={paused}
        >
          {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
        </button>
        <button type="button" onClick={() => seek(progress + 0.06)} className="grid size-9 place-items-center border border-arch/25 hover:border-arch" aria-label="Step forward">
          <ChevronUp aria-hidden className="size-4 rotate-90" />
        </button>
        <div role="progressbar" aria-label="Walkthrough progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} className="h-[3px] flex-1 bg-arch/20">
          <div className="h-full bg-vermilion" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </motion.div>
  );
}

export function TerminalExplorer() {
  const view = useTerminal((s) => s.view);
  const setView = useTerminal((s) => s.setView);
  const webgl = useTerminal((s) => s.webgl);
  const setWebgl = useTerminal((s) => s.setWebgl);
  const ready = useTerminal((s) => s.ready);
  const floor = useTerminal((s) => s.floor);
  const setFloor = useTerminal((s) => s.setFloor);
  const selected = useTerminal((s) => s.selected);
  const select = useTerminal((s) => s.select);
  const walkthrough = useTerminal((s) => s.walkthrough);
  const setWalkthrough = useTerminal((s) => s.setWalkthrough);
  const resetCamera = useTerminal((s) => s.resetCamera);
  const reset = useTerminal((s) => s.reset);
  const isDesktop = useIsDesktop();
  const reduced = usePrefersReducedMotion();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saveData, setSaveData] = useState(false);

  // Probe once. Data-saver connections start on the plan; 3D is one tap away.
  useEffect(() => {
    const store = useTerminal.getState();
    if (store.webgl === null) store.setWebgl(detectWebGL());
    if (prefersSaveData()) {
      setSaveData(true);
      if (store.view === "3d") store.setView("2d");
    }
  }, []);

  // ?unit=G-04 deep links (used by every outlet page's "Find on the map").
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("unit");
    if (code && ZONE_BY_CODE.has(code)) {
      select(code);
      if (!window.matchMedia("(min-width: 1024px)").matches) setSheetOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (selected) url.searchParams.set("unit", selected);
    else url.searchParams.delete("unit");
    window.history.replaceState(window.history.state, "", url);
  }, [selected]);

  // Keyboard: Escape backs out, single keys drive the view while no field is being typed in.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const s = useTerminal.getState();
      if (e.key === "Escape") {
        if (s.walkthrough) s.setWalkthrough(false);
        else if (s.selected) s.select(null);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === "r") s.resetCamera();
      else if (key === "1") s.setFloor("1");
      else if (key === "2") s.setFloor("2");
      else if (key === "3") s.setFloor("all");
      else if (key === "e") s.setFloor("exploded");
      else if (key === "w") s.setWalkthrough(!s.walkthrough);
      else if (key === "p") s.setView(s.view === "3d" ? "2d" : "3d");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const startWalkthrough = () => {
    setSheetOpen(false);
    setWalkthrough(true);
    if (reduced || prefersReducedMotionOS()) useTerminal.getState().toggleWalkthroughPause();
  };

  const want3d = view === "3d" && webgl !== false && !saveData;
  const showPlan = !want3d || !ready;
  const sheetStyle = { height: sheetOpen ? SHEET.full : SHEET.peek };
  const sheetBottom = `calc(${sheetOpen ? SHEET.full : SHEET.peek} + 0.75rem)`;

  return (
    <section data-nav="light" className="theme-light relative h-[100svh] overflow-hidden bg-[#e4e1da] text-obsidian" aria-label="Terminal 40 explorer">
      {/* ------------------------------------------------ stage */}
      <div className={cn("absolute inset-x-0 bottom-0 top-0 lg:right-[400px]", !isDesktop && "bottom-[48svh]")}>
        <div
          className={cn(
            "absolute inset-0 transition-opacity duration-[600ms]",
            "pt-[calc(var(--spacing-header)+6.5rem)] lg:pt-[calc(var(--spacing-header)+5.5rem)]",
            webgl === false || saveData ? "pt-[calc(var(--spacing-header)+11.5rem)] lg:pt-[calc(var(--spacing-header)+10rem)]" : undefined,
            showPlan ? "opacity-100" : "pointer-events-none opacity-0",
          )}
          aria-hidden={!showPlan}
          inert={!showPlan}
        >
          <TerminalMap2d label="Terminal 40 floor plan" />
        </div>

        {want3d && (
          <div className={cn("absolute inset-0 transition-opacity duration-[700ms]", ready ? "opacity-100" : "pointer-events-none opacity-0")}>
            <Scene detail="full" background="#e4e1da" className="absolute inset-0 size-full" onUnavailable={() => setWebgl(false)} />
          </div>
        )}

        {/* Toolbar */}
        <div className="absolute inset-x-0 top-[calc(var(--spacing-header)+0.75rem)] z-20 flex gap-2 px-3 lg:px-6">
          <div className="no-scrollbar flex min-w-0 gap-2 overflow-x-auto">
            <Segmented
              label="Levels"
              value={floor}
              onChange={(v) => setFloor(v as FloorMode)}
              options={[
                { value: "all", label: "All levels", hint: "Key 3" },
                { value: "1", label: "Level 01", hint: "Key 1" },
                { value: "2", label: "Level 02", hint: "Key 2" },
                { value: "exploded", label: "Exploded", hint: "Key E" },
              ]}
            />
            <Segmented
              label="View"
              value={view}
              onChange={(v) => setView(v as ViewMode)}
              className={webgl === false || saveData ? "opacity-60" : undefined}
              options={[
                { value: "3d", label: "3D model", hint: webgl === false ? "3D is not available in this browser" : "Key P" },
                { value: "2d", label: "Plan", hint: "Key P" },
              ]}
            />
            {view === "3d" && (
              <>
                <ToolButton onClick={() => resetCamera()} label="Reset view (R)">
                  <RotateCcw aria-hidden className="size-4" />
                  <span className="hidden sm:inline">Reset</span>
                </ToolButton>
                <ToolButton onClick={startWalkthrough} label="Guided walkthrough (W)" pressed={walkthrough}>
                  <Footprints aria-hidden className="size-4" />
                  <span className="hidden sm:inline">Walkthrough</span>
                </ToolButton>
              </>
            )}
          </div>
        </div>

        {/* Status / notices */}
        <div className="absolute left-3 top-[calc(var(--spacing-header)+4.25rem)] z-10 flex max-w-[26rem] flex-col gap-2 lg:left-6">
          {want3d && !ready && <p className="t-micro m-0 border border-obsidian/15 bg-arch/90 px-3 py-2 text-obsidian">Building the model…</p>}
          {(webgl === false || saveData) && (
            <p className="t-small m-0 max-w-[34ch] border border-obsidian/15 bg-arch/90 p-3 text-obsidian">
              {webgl === false
                ? "This browser cannot run the 3D model, so the architectural plan is shown instead. Everything works here."
                : "Data saver is on, so the lighter plan loads first."}{" "}
              {saveData && webgl !== false && (
                <button type="button" onClick={() => setSaveData(false)} className="text-vermilion-ink underline underline-offset-4">
                  Load the 3D model anyway
                </button>
              )}
            </p>
          )}
        </div>
        {want3d && ready && view === "3d" && !walkthrough && (
          <p className="t-micro pointer-events-none m-0 absolute left-6 top-[calc(var(--spacing-header)+4.25rem)] z-10 hidden whitespace-nowrap text-charcoal/80 lg:block">
            Drag to orbit · scroll to zoom · right-drag to pan · click a storefront
          </p>
        )}

        {view === "3d" && ready && !walkthrough && (
          <div className="absolute bottom-4 left-3 z-10 hidden lg:left-6 lg:block">
            <Legend />
          </div>
        )}

        <AnimatePresence>{walkthrough && <WalkthroughHud bottom={isDesktop ? "1rem" : sheetBottom} />}</AnimatePresence>
      </div>

      {/* ------------------------------------------------ desktop side panel */}
      <aside className="absolute bottom-0 right-0 top-[var(--spacing-header)] z-20 hidden w-[400px] border-l border-obsidian/15 bg-arch lg:block" aria-label="Terminal directory">
        <ExplorerPanel />
        <div className="t-micro flex items-center justify-between gap-4 border-t border-obsidian/15 px-5 py-3 text-concrete-dark">
          <span className="truncate">
            <button type="button" onClick={reset} className="hover:text-obsidian hover:underline">
              Reset explorer
            </button>
          </span>
          <span className="flex shrink-0 gap-4">
            <a href="/privacy" className="hover:text-obsidian hover:underline">
              Privacy
            </a>
            <a href="/privacy#disclaimer" className="hover:text-obsidian hover:underline">
              Disclaimer
            </a>
          </span>
        </div>
      </aside>

      {/* ------------------------------------------------ mobile bottom sheet */}
      <div
        className="absolute inset-x-0 bottom-0 z-30 flex flex-col border-t border-obsidian/20 bg-arch transition-[height] duration-300 ease-out-quint lg:hidden"
        style={sheetStyle}
      >
        <button
          type="button"
          onClick={() => setSheetOpen((v) => !v)}
          aria-expanded={sheetOpen}
          className="flex h-11 shrink-0 items-center justify-between border-b border-obsidian/10 px-5 text-obsidian"
        >
          <span className="t-micro">{selected ? "Unit details" : "Directory · 40 outlets"}</span>
          <span className="t-micro inline-flex items-center gap-2">
            {sheetOpen ? "Collapse" : "Expand"}
            {sheetOpen ? <ChevronDown aria-hidden className="size-4" /> : <ChevronUp aria-hidden className="size-4" />}
          </span>
        </button>
        <div className="min-h-0 flex-1">
          <ExplorerPanel />
        </div>
      </div>
    </section>
  );
}

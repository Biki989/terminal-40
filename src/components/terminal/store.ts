"use client";

import { create } from "zustand";
import type { CuisineId } from "@/data/types";
import { ZONE_BY_CODE, type Zone } from "@/data/plan";

export type FloorMode = "all" | "1" | "2" | "exploded";
export type ViewMode = "3d" | "2d";

type State = {
  view: ViewMode;
  floor: FloorMode;
  /** Selected unit code (G-04, U-17, K-01, facility id). */
  selected: string | null;
  hovered: string | null;
  cuisine: CuisineId | null;
  query: string;
  showRoute: boolean;
  showAccessible: boolean;
  showFacilities: boolean;
  walkthrough: boolean;
  walkthroughPaused: boolean;
  /** 0–1 progress along the guided path, published by the scene for the UI. */
  walkthroughProgress: number;
  /** When set, the walkthrough camera animates to this progress (step buttons). */
  walkthroughSeek: { to: number; nonce: number } | null;
  /** WebGL support detected on the client. */
  webgl: boolean | null;
  /** Scene has rendered its first frame. */
  ready: boolean;
  /** Bumped whenever the camera should return to the overview for its current state. */
  cameraRequest: number;
  select: (code: string | null) => void;
  hover: (code: string | null) => void;
  setFloor: (floor: FloorMode) => void;
  setView: (view: ViewMode) => void;
  setCuisine: (cuisine: CuisineId | null) => void;
  setQuery: (query: string) => void;
  toggleRoute: () => void;
  toggleAccessible: () => void;
  toggleFacilities: () => void;
  setWalkthrough: (on: boolean) => void;
  toggleWalkthroughPause: () => void;
  setWalkthroughProgress: (progress: number) => void;
  seekWalkthrough: (to: number) => void;
  setWebgl: (supported: boolean | null) => void;
  setReady: (ready: boolean) => void;
  /** Camera back to the overview; filters are kept. */
  resetCamera: () => void;
  /** Everything back to the initial state. */
  reset: () => void;
};

const INITIAL = {
  view: "3d" as ViewMode,
  floor: "all" as FloorMode,
  selected: null,
  hovered: null,
  cuisine: null as CuisineId | null,
  query: "",
  showRoute: false,
  showAccessible: false,
  showFacilities: true,
  walkthrough: false,
  walkthroughPaused: false,
  walkthroughProgress: 0,
  walkthroughSeek: null as { to: number; nonce: number } | null,
  cameraRequest: 0,
};

export const useTerminal = create<State>((set, get) => ({
  ...INITIAL,
  webgl: null,
  ready: false,
  select: (code) => {
    const zone: Zone | undefined = code ? ZONE_BY_CODE.get(code) : undefined;
    // Selecting an outlet on a hidden level brings that level back.
    if (zone && get().floor !== "all" && get().floor !== "exploded" && zone.floor !== Number(get().floor)) {
      set({ selected: code, floor: zone.floor === 1 ? "1" : "2", walkthrough: false });
      return;
    }
    set({ selected: code, walkthrough: false });
  },
  hover: (code) => set({ hovered: code }),
  setFloor: (floor) => {
    const { selected } = get();
    const zone = selected ? ZONE_BY_CODE.get(selected) : undefined;
    // Keep the selection coherent with the visible level.
    if (zone && floor !== "all" && floor !== "exploded" && zone.floor !== Number(floor)) {
      set({ floor, selected: null });
      return;
    }
    set({ floor });
  },
  setView: (view) => set({ view, walkthrough: false }),
  setCuisine: (cuisine) => set({ cuisine }),
  setQuery: (query) => set({ query }),
  toggleRoute: () => set({ showRoute: !get().showRoute }),
  toggleAccessible: () => set({ showAccessible: !get().showAccessible }),
  toggleFacilities: () => set({ showFacilities: !get().showFacilities }),
  setWalkthrough: (on) =>
    set({
      walkthrough: on,
      walkthroughPaused: false,
      walkthroughProgress: 0,
      walkthroughSeek: null,
      selected: on ? null : get().selected,
      showRoute: on ? false : get().showRoute,
      cameraRequest: on ? get().cameraRequest : get().cameraRequest + 1,
    }),
  toggleWalkthroughPause: () => set({ walkthroughPaused: !get().walkthroughPaused }),
  setWalkthroughProgress: (progress) => set({ walkthroughProgress: progress }),
  seekWalkthrough: (to) => set({ walkthroughSeek: { to: Math.min(1, Math.max(0, to)), nonce: Date.now() }, walkthroughPaused: true }),
  setWebgl: (webgl) => set({ webgl }),
  setReady: (ready) => set({ ready }),
  resetCamera: () =>
    set((s) => ({ selected: null, floor: "all", walkthrough: false, showRoute: false, cameraRequest: s.cameraRequest + 1 })),
  reset: () =>
    set((s) => ({ ...INITIAL, webgl: s.webgl, ready: s.ready, cameraRequest: s.cameraRequest + 1 })),
}));

export const selectedZone = (s: State) => (s.selected ? ZONE_BY_CODE.get(s.selected) ?? null : null);

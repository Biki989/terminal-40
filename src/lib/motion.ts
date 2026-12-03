/** Shared motion vocabulary — durations in seconds, cubic-bezier easing curves. */
export const EASE = {
  outQuint: [0.22, 1, 0.36, 1] as const,
  inOutArch: [0.76, 0, 0.24, 1] as const,
  outExpo: [0.16, 1, 0.3, 1] as const,
};

export const DUR = {
  /** Buttons, small UI feedback. */
  fast: 0.15,
  /** Hovers, menus, panels. */
  base: 0.24,
  /** Text and image reveals. */
  text: 0.7,
  /** Page transition curtain. */
  page: 0.52,
  /** 3D camera moves. */
  camera: 1.0,
} as const;

export const viewportOnce = { once: true, margin: "0px 0px -12% 0px" } as const;

export const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: DUR.text, ease: EASE.outQuint } },
} as const;

export const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: DUR.text, ease: EASE.outQuint } },
} as const;

export const stagger = (delay = 0.08, delayChildren = 0.06) => ({
  hidden: {},
  show: { transition: { staggerChildren: delay, delayChildren } },
});

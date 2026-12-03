/** Client capability probes shared by the explorer UI and the 3D scene. */

/** True when a WebGL context can actually be created in this browser. */
export function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const probe = document.createElement("canvas");
    const attributes: WebGLContextAttributes = { failIfMajorPerformanceCaveat: false, antialias: false };
    const gl = (probe.getContext("webgl2", attributes) ?? probe.getContext("webgl", attributes)) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Data-saver mode: the plan is offered first and 3D stays opt-in. */
export function prefersSaveData(): boolean {
  if (typeof navigator === "undefined") return false;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(connection?.saveData);
}

/** OS-level reduced-motion preference, for code that runs outside React (e.g. on first click). */
export function prefersReducedMotionOS(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

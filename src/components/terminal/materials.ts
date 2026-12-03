/** Shared material colours and canvas-texture helpers for the terminal model. */
import * as THREE from "three";

export const PALETTE = {
  concrete: "#b9b6ae",
  concreteDark: "#8f8c85",
  floor: "#d8d5cd",
  slab: "#c7c4bc",
  charcoal: "#292929",
  steel: "#1d1d1d",
  oak: "#b78a58",
  oakLight: "#d1a774",
  glass: "#a9c0cf",
  roof: "#e4e1da",
  vermilion: "#ff4b2b",
  vacant: "#f4f3ef",
  green: "#6f7f66",
  trunk: "#5b4a3a",
  white: "#f4f3ef",
  plaza: "#cdcac2",
};

let fontFamilyCache: string | null = null;

/** The hashed family name next/font assigns to the Archivo variable font. */
export function displayFamily(): string {
  if (fontFamilyCache) return fontFamilyCache;
  const raw = typeof document !== "undefined" ? getComputedStyle(document.documentElement).getPropertyValue("--font-archivo") : "";
  const first = raw.split(",")[0]?.trim().replace(/^['"]|['"]$/g, "");
  fontFamilyCache = first || "Archivo, Inter, system-ui, sans-serif";
  return fontFamilyCache;
}

export type LabelStyle = { bg: string; fg: string; accent?: string; size?: number; weight?: number; align?: "left" | "center" };

/** Draws a single-line sign onto a canvas texture; `aspect` = width / height of the surface it will cover. */
export function makeSignTexture(text: string, style: LabelStyle, aspect = 4): THREE.CanvasTexture {
  const W = 1024;
  const H = Math.min(1024, Math.max(96, Math.round(W / Math.max(1, aspect))));
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = style.bg;
  ctx.fillRect(0, 0, W, H);
  if (style.accent) {
    ctx.fillStyle = style.accent;
    ctx.fillRect(0, 0, 14, H);
  }
  const family = displayFamily();
  let size = style.size ?? Math.round(H * 0.56);
  const minSize = Math.max(18, Math.round(H * 0.2));
  ctx.textBaseline = "middle";
  ctx.textAlign = style.align ?? "left";
  ctx.fillStyle = style.fg;
  do {
    ctx.font = `${style.weight ?? 700} ${size}px ${family}`;
    if (ctx.measureText(text).width <= W - 80 || size <= minSize) break;
    size -= 2;
  } while (size > minSize);
  const x = style.align === "center" ? W / 2 : 44;
  ctx.fillText(text, x, H / 2 + Math.round(size * 0.04));
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Two-line floating label (title + subtitle), transparent background. */
export function makeLabelTexture(title: string, subtitle: string, style: { fg: string; sub: string; bg: string }): THREE.CanvasTexture {
  const W = 768;
  const H = 256;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = style.bg;
  ctx.fillRect(0, 0, W, H);
  const family = displayFamily();
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  let size = 92;
  ctx.fillStyle = style.fg;
  do {
    ctx.font = `700 ${size}px ${family}`;
    if (ctx.measureText(title).width <= W - 60 || size <= 36) break;
    size -= 4;
  } while (size > 36);
  ctx.fillText(title, W / 2, subtitle ? 100 : 128);
  if (subtitle) {
    ctx.fillStyle = style.sub;
    ctx.font = `500 40px ${displayFamily()}`;
    ctx.fillText(subtitle, W / 2, 186);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Dispose a texture when no longer needed. */
export function disposeTexture(tex: THREE.CanvasTexture) {
  tex.dispose();
}

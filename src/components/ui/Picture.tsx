import { cn } from "@/lib/cn";
import { IMAGES } from "@/data/images";

type Props = {
  /** Asset id, e.g. `arch/hero-exterior` (see src/data/images.ts). */
  id: string;
  alt: string;
  sizes: string;
  className?: string;
  /** Above the fold: eager load with high priority. */
  priority?: boolean;
  /** Override intrinsic size (keeps the manifest aspect ratio). */
  width?: number;
  height?: number;
  style?: React.CSSProperties;
};

/**
 * Responsive image with AVIF and WebP sources generated ahead of time.
 * Sits on its own average colour so there is no grey flash while loading.
 */
export function Picture({ id, alt, sizes, className, priority, width, height, style }: Props) {
  const meta = IMAGES[id];
  if (!meta) {
    return (
      <div
        role="img"
        aria-label={alt}
        data-missing-image={id}
        className={cn("bg-charcoal", className)}
        style={style}
      />
    );
  }
  const base = `/images/${id}`;
  const srcset = (ext: "avif" | "webp") => meta.widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(", ");
  const largest = meta.widths[meta.widths.length - 1];
  const w = width ?? meta.w;
  const h = height ?? Math.round((w * meta.h) / meta.w);
  return (
    <picture style={style} className={cn("block", className)}>
      <source type="image/avif" srcSet={srcset("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcset("webp")} sizes={sizes} />
      <img
        src={`${base}-${largest}.webp`}
        alt={alt}
        width={w}
        height={h}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className="block size-full object-cover"
        style={{ backgroundColor: meta.color }}
      />
    </picture>
  );
}

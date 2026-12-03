/**
 * Wayfinding symbols drawn on Lucide's 24 px grid with the same stroke
 * weight, for the signage meanings Lucide has no glyph for.
 */
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function frame(props: IconProps) {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...props,
  };
}

export function WheelchairIcon(props: IconProps) {
  return (
    <svg {...frame(props)}>
      <circle cx="10" cy="4" r="2" />
      <path d="M10 7v6h5.5l3 7" />
      <path d="M10 10.5h4.5" />
      <path d="M14 21a5.5 5.5 0 1 1-6.6-8.8" />
    </svg>
  );
}

export function RestroomIcon(props: IconProps) {
  return (
    <svg {...frame(props)}>
      <circle cx="7" cy="4.5" r="2" />
      <path d="M7 7.5v6.5" />
      <path d="M4.5 20.5 7 14l2.5 6.5" />
      <path d="M4.8 11h4.4" />
      <circle cx="17" cy="4.5" r="2" />
      <path d="m17 7.5-3 7h6z" />
      <path d="M17 14.5v6" />
    </svg>
  );
}

export function StairsIcon(props: IconProps) {
  return (
    <svg {...frame(props)}>
      <path d="M3 21h4.5v-4.5H12V12h4.5V7.5H21V3" />
      <path d="M3 16.5h4.5" />
    </svg>
  );
}

export function EscalatorIcon(props: IconProps) {
  return (
    <svg {...frame(props)}>
      <path d="M3 18h5l9-11h4" />
      <path d="M3 21h5l9-11h4" />
      <path d="M3 18v3" />
      <path d="M21 7v3" />
    </svg>
  );
}

export function LiftIcon(props: IconProps) {
  return (
    <svg {...frame(props)}>
      <rect x="4" y="3" width="16" height="18" />
      <path d="M12 3v18" />
      <path d="m9 9.5-2 2.5h4z" />
      <path d="m15 14.5 2-2.5h-4z" />
    </svg>
  );
}

export function FamilyIcon(props: IconProps) {
  return (
    <svg {...frame(props)}>
      <circle cx="8" cy="5" r="2.5" />
      <path d="M8 8v6" />
      <path d="m8 14-2.5 7" />
      <path d="m8 14 2.5 7" />
      <circle cx="17.5" cy="10.5" r="2" />
      <path d="M17.5 13v3.5" />
      <path d="m17.5 16.5-1.5 4.5" />
      <path d="m17.5 16.5 1.5 4.5" />
    </svg>
  );
}

export function ExitIcon(props: IconProps) {
  return (
    <svg {...frame(props)}>
      <path d="M10 3H4v18h6" />
      <path d="M9 12h12" />
      <path d="m17 8 4 4-4 4" />
    </svg>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <svg {...frame(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5z" />
    </svg>
  );
}

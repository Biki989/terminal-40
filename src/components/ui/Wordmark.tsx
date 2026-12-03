import type { ReactNode } from "react";
import { TransitionLink } from "@/components/ui/TransitionLink";

type Props = {
  href?: string;
  className?: string;
  /** Font size of the lockup; the tile scales with it. */
  style?: React.CSSProperties;
  children?: ReactNode;
  tabIndex?: number;
};

/**
 * Typographic wordmark: TERMINAL set wide and heavy in Archivo, closed by a
 * vermilion tile carrying the number — the way a transport terminal signs its
 * platform.
 */
export function Wordmark({ href = "/", className = "", style, tabIndex }: Props) {
  const lockup = (
    <>
      <span>Terminal</span>
      <span className="wordmark__tile" aria-hidden="true">
        40
      </span>
    </>
  );
  if (!href) {
    return (
      <span className={`wordmark ${className}`} style={style}>
        {lockup}
      </span>
    );
  }
  return (
    <TransitionLink
      href={href}
      label="Home"
      className={`wordmark ${className}`}
      style={style}
      tabIndex={tabIndex}
      aria-label="Terminal 40 — home"
    >
      {lockup}
    </TransitionLink>
  );
}

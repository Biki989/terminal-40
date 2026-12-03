"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { useTransition } from "@/components/layout/TransitionProvider";

type Props = Omit<ComponentProps<typeof Link>, "href" | "onClick"> & {
  href: string;
  /** Short destination name shown on the transition curtain. */
  label?: string;
  children?: ReactNode;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
};

/**
 * Internal link that plays the curtain transition. Modifier clicks, external
 * URLs and same-page hash links fall through to the browser / Next default.
 */
export function TransitionLink({ href, label, children, onClick, ...rest }: Props) {
  const { navigate } = useTransition();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;
    e.preventDefault();
    navigate(`${url.pathname}${url.search}${url.hash}`, label);
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { NAV_LINKS } from "@/data/site";
import { Wordmark } from "@/components/ui/Wordmark";
import { Button } from "@/components/ui/Button";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { useScrolled, useFocusTrap, useScrollLock } from "@/hooks";
import { MobileMenu } from "@/components/layout/MobileMenu";

type NavTheme = "dark" | "light";

/** Reads the `data-nav` theme of the section under the header so the nav stays legible over imagery and white sections alike. */
function useNavTheme(forceDark: boolean): NavTheme {
  const [theme, setTheme] = useState<NavTheme>("dark");

  useEffect(() => {
    if (forceDark) return;
    let frame = 0;
    const sample = () => {
      frame = 0;
      const y = 30;
      const points = [window.innerWidth * 0.5, 24];
      let found: NavTheme | null = null;
      for (const x of points) {
        for (const el of document.elementsFromPoint(x, y)) {
          if (el.closest("[data-header]")) continue;
          const themed = el.closest<HTMLElement>("[data-nav]");
          if (themed) {
            found = themed.dataset.nav === "light" ? "light" : "dark";
            break;
          }
        }
        if (found) break;
      }
      setTheme(found ?? "dark");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sample);
    };
    sample();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [forceDark]);

  return forceDark ? "dark" : theme;
}

export function SiteHeader() {
  const pathname = usePathname();
  const scrolled = useScrolled(24);
  const [open, setOpen] = useState(false);
  const theme = useNavTheme(open);
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(open, dialogRef);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const dark = theme === "dark";

  return (
    <header data-header className="fixed inset-x-0 top-0 z-50">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div
        className={cn(
          "absolute inset-0 border-b transition-[background-color,color,border-color] duration-[var(--d-base)] ease-out-quint",
          dark ? "text-arch" : "text-obsidian",
          scrolled ? cn("backdrop-blur-md", dark ? "bg-obsidian/85 border-arch/15" : "bg-arch/85 border-obsidian/15") : "border-transparent",
        )}
      >
        <div className="h-[var(--spacing-header)] gutter flex items-center justify-between gap-6">
          <Wordmark href="/" className="text-[1.25rem] sm:text-[1.45rem]" />

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-9">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <TransitionLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative py-2 font-mono text-[0.75rem] font-medium uppercase tracking-[0.12em] transition-opacity duration-[var(--d-fast)] hover:opacity-100",
                    active ? "opacity-100" : "opacity-75",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-1/2 top-0 size-1.5 -translate-x-1/2 bg-vermilion transition-transform duration-[var(--d-base)] ease-out-quint",
                      active ? "scale-100" : "scale-0 group-hover:scale-100",
                    )}
                  />
                  {link.label}
                </TransitionLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Button href="/explore" label="Explore" variant="primary" size="sm" arrow className="hidden sm:inline-flex">
              Explore terminal
            </Button>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
              className="-mr-2 inline-flex size-11 items-center justify-center transition-opacity hover:opacity-80 lg:hidden"
            >
              {open ? <X className="size-6" strokeWidth={1.5} aria-hidden="true" /> : <Menu className="size-6" strokeWidth={1.5} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      <MobileMenu ref={dialogRef} open={open} onClose={() => setOpen(false)} isActive={isActive} />
    </header>
  );
}

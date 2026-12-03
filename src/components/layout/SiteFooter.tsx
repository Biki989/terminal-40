"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { SITE, NAV_LINKS } from "@/data/site";
import { Wordmark } from "@/components/ui/Wordmark";
import { TransitionLink } from "@/components/ui/TransitionLink";
import { scrollToTarget } from "@/components/layout/SmoothScroll";

const SocialIcon = ({ label }: { label: string }) => {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (label === "Instagram")
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" {...common}>
        <rect width="20" height="20" x="2" y="2" />
        <circle cx="12" cy="12" r="4" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  if (label === "LinkedIn")
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" {...common}>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true" {...common}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
};

const Column = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div>
    <p className="t-micro accent m-0 mb-5">{title}</p>
    {children}
  </div>
);

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="theme-light" data-nav="light">
      <div className="gutter pt-[calc(var(--spacing-section)*0.7)] pb-16 md:pb-24">
        <div className="grid gap-y-12 gap-x-5 md:grid-cols-12">
          <div className="md:col-span-5 lg:col-span-4">
            <Column title="Visit">
              <address className="not-italic t-body">
                {SITE.location.line1}
                <br />
                {SITE.location.line2}
              </address>
              <p className="t-small muted mt-4 m-0">Mon–Fri {SITE.hours.weekday.open}–{SITE.hours.weekday.close} · Sat–Sun {SITE.hours.weekend.open}–{SITE.hours.weekend.close}</p>
              <p className="mt-6 m-0">
                <TransitionLink href="/visit" label="Visit" className="link-arrow t-micro text-obsidian">
                  Plan your visit <ArrowUpRight className="link-arrow__icon size-3.5" aria-hidden="true" />
                </TransitionLink>
              </p>
            </Column>
          </div>

          <div className="md:col-span-3 lg:col-span-3 lg:col-start-6">
            <Column title="Explore">
              <ul className="list-none m-0 p-0 flex flex-col gap-3">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                    <TransitionLink href={l.href} label={l.label} className="link-draw t-body">
                      {l.label === "Food" ? "Food directory" : l.label === "What's On" ? "What's on" : l.label}
                    </TransitionLink>
                  </li>
                ))}
                <li>
                  <TransitionLink href="/about" label="About" className="link-draw t-body">
                    About
                  </TransitionLink>
                </li>
              </ul>
            </Column>
          </div>

          <div className="md:col-span-4 lg:col-span-3">
            <Column title="Business">
              <p className="t-body m-0">Five units are available across the concourse, the mezzanine and the island kiosk.</p>
              <p className="mt-4 m-0">
                <TransitionLink href="/leasing" label="Leasing" className="link-arrow t-micro text-obsidian">
                  Commercial leasing <ArrowUpRight className="link-arrow__icon size-3.5" aria-hidden="true" />
                </TransitionLink>
              </p>
              <p className="mt-3 m-0">
                <a href={`mailto:${SITE.contact.leasing}`} className="link-draw t-body text-obsidian">
                  {SITE.contact.leasing}
                </a>
              </p>
              <p className="m-0">
                <a href={`tel:${SITE.contact.phone.replace(/\s/g, "")}`} className="link-draw t-body text-obsidian">
                  {SITE.contact.phone}
                </a>
              </p>
            </Column>
          </div>

          <div className="md:col-span-12 lg:col-span-2 lg:col-start-12 md:flex md:justify-end">
            <Column title="Follow">
              <ul className="list-none m-0 p-0 flex flex-col gap-3">
                {SITE.social.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 t-body text-obsidian">
                      <SocialIcon label={s.label} />
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Column>
          </div>
        </div>
      </div>

      <div className="gutter pb-6" aria-hidden="true">
        <Wordmark href="/" className="block w-full text-[min(13vw,15rem)]" />
      </div>

      <div className="gutter hairline-t py-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="t-micro muted m-0">© {year} Terminal 40 — fictional concept</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <TransitionLink href="/privacy" label="Privacy" className="link-draw t-micro text-obsidian">
            Privacy
          </TransitionLink>
          <TransitionLink href="/privacy#disclaimer" label="Privacy" className="link-draw t-micro text-obsidian">
            Concept disclaimer
          </TransitionLink>
          <button type="button" onClick={() => scrollToTarget(0)} className="inline-flex items-center gap-2 t-micro text-obsidian">
            Back to top <ArrowUp className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

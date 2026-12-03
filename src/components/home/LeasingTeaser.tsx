import { SectionLabel } from "@/components/ui/SectionLabel";
import { Picture } from "@/components/ui/Picture";
import { Button } from "@/components/ui/Button";
import { SplitLines } from "@/components/ui/Reveal";
import { UNITS } from "@/data/units";

/** 08 — Commercial leasing. A vacant unit, photographed empty, and a direct invitation. */
export function LeasingTeaser() {
  const picks = [UNITS[0], UNITS[2], UNITS[3]];
  return (
    <section data-nav="dark" className="theme-dark bg-obsidian">
      <div className="grid lg:grid-cols-12">
        <div className="relative lg:col-span-7 min-h-[60svh] lg:min-h-[88svh] overflow-hidden">
          <Picture
            id="arch/leasing-canvas"
            alt="An empty, unfinished commercial unit with a polished concrete floor and full-height glass facing the concourse"
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="absolute inset-0"
            style={{ width: "100%", height: "100%" }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent lg:bg-gradient-to-r" />
          <div className="absolute bottom-0 left-0 gutter pb-8 flex items-center gap-4">
            <span className="t-micro bg-arch text-obsidian px-2 py-1">Unit {UNITS[0].code}</span>
            <span className="t-micro text-arch">{UNITS[0].width} × {UNITS[0].depth} m · {UNITS[0].area} m² · available now</span>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between border-t border-arch/15 lg:border-t-0 lg:border-l">
          <div className="gutter py-[calc(var(--spacing-section)*0.7)] flex-1 flex flex-col justify-center">
            <SectionLabel index="08">Commercial leasing</SectionLabel>
            <div className="mt-10">
              <SplitLines
                as="h2"
                className="t-display-xl m-0 text-arch"
                lines={[<span key="a">Make your</span>, <span key="b">next move.</span>]}
              />
            </div>
            <p className="t-lead muted mt-10 m-0 max-w-[38ch]">
              Five units are available right now — from the corner unit every metro passenger walks past to the island kiosk under the skylight.
            </p>

            <ul className="mt-12 list-none p-0 m-0 border-t border-arch/15">
              {picks.map((u) => (
                <li key={u.code} className="grid grid-cols-[4.5rem_1fr_auto] items-baseline gap-4 py-4 border-b border-arch/15">
                  <span className="t-mono text-arch">{u.code}</span>
                  <span className="t-small text-concrete">{u.name.replace("The ", "")} · {u.position.split("·")[1]?.trim() ?? u.position}</span>
                  <span className="t-mono text-arch">{u.area} m²</span>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button href="/leasing" label="Leasing" variant="primary" size="lg" arrow>
                View available units
              </Button>
              <Button href="/leasing#enquiry" label="Leasing" variant="ghost" className="text-arch">
                Enquire now
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

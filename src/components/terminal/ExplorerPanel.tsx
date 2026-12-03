"use client";

/**
 * Side panel (desktop) / bottom sheet (mobile) of the explorer: search,
 * cuisine filters, the outlet list and the detail view of whatever is
 * selected on the model or the plan.
 */
import { useId, useMemo } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Route, Search, X } from "lucide-react";
import { UNIT_ZONES, type Zone } from "@/data/plan";
import { ACTIVE_CUISINES, RESTAURANTS, RESTAURANT_BY_SLUG } from "@/data/restaurants";
import { UNIT_BY_CODE } from "@/data/units";
import { CUISINE_MAP, DIETARY_LABEL, cuisineName } from "@/data/cuisines";
import { openState } from "@/lib/hours";
import { useNow } from "@/hooks/useNow";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { Picture } from "@/components/ui/Picture";
import { Button } from "@/components/ui/Button";
import { RestroomIcon, WheelchairIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";
import { useTerminal, selectedZone } from "./store";

const PRICE_BAND = ["", "₹", "₹₹", "₹₹₹"];

function Toggle({ pressed, onToggle, icon, label, hint }: { pressed: boolean; onToggle: () => void; icon: React.ReactNode; label: string; hint?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      aria-label={label}
      onClick={onToggle}
      className="group flex w-full items-center gap-3 border-b border-obsidian/10 py-3 text-left text-obsidian"
    >
      <span aria-hidden className="grid size-8 shrink-0 place-items-center bg-charcoal text-arch transition-colors duration-[var(--d-fast)] group-hover:bg-obsidian">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block t-small">{label}</span>
        {hint && <span className="block t-mono text-xs text-concrete-dark">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative block h-5 w-9 shrink-0 border transition-colors duration-[var(--d-base)]",
          pressed ? "border-vermilion bg-vermilion" : "border-obsidian/35 bg-transparent",
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] size-[12px] transition-transform duration-[var(--d-base)] ease-out-quint",
            pressed ? "translate-x-[19px] bg-obsidian" : "translate-x-[3px] bg-obsidian/60",
          )}
        />
      </span>
    </button>
  );
}

function ListRow({ zone }: { zone: Zone }) {
  const selected = useTerminal((s) => s.selected === zone.code);
  const hovered = useTerminal((s) => s.hovered === zone.code);
  const select = useTerminal((s) => s.select);
  const hover = useTerminal((s) => s.hover);
  const restaurant = zone.slug ? RESTAURANT_BY_SLUG.get(zone.slug) : undefined;
  const listing = !restaurant && zone.code ? UNIT_BY_CODE.get(zone.code) : undefined;
  const name = restaurant?.name ?? listing?.name ?? zone.label ?? zone.id;
  const meta = restaurant
    ? cuisineName(restaurant.cuisine)
    : listing
      ? `Available to let · ${listing.area} m²`
      : "Coming soon";
  const tag = restaurant?.status === "coming_soon" ? "Soon" : `L0${zone.floor}`;

  return (
    <li>
      <button
        type="button"
        onClick={() => select(zone.code ?? null)}
        onPointerEnter={(e) => e.pointerType === "mouse" && hover(zone.code ?? null)}
        onPointerLeave={() => hover(null)}
        onFocus={() => hover(zone.code ?? null)}
        onBlur={() => hover(null)}
        aria-pressed={selected}
        className={cn(
          "grid w-full grid-cols-[3.1rem_1fr_auto] items-center gap-3 border-b border-obsidian/10 px-5 py-3 text-left transition-colors duration-[var(--d-fast)]",
          selected ? "bg-vermilion text-obsidian" : hovered ? "bg-obsidian text-arch" : "text-obsidian",
        )}
      >
        <span className="t-mono text-xs">{zone.code}</span>
        <span className="min-w-0">
          <span className="block truncate t-body">{name}</span>
          <span className={cn("block truncate t-small", selected ? "text-obsidian/80" : "text-concrete-dark")}>{meta}</span>
        </span>
        <span className={cn("t-mono text-xs", selected ? "text-obsidian" : "text-concrete-dark")}>{tag}</span>
      </button>
    </li>
  );
}

function ExplorerList() {
  const query = useTerminal((s) => s.query);
  const setQuery = useTerminal((s) => s.setQuery);
  const cuisine = useTerminal((s) => s.cuisine);
  const setCuisine = useTerminal((s) => s.setCuisine);
  const showRoute = useTerminal((s) => s.showRoute);
  const toggleRoute = useTerminal((s) => s.toggleRoute);
  const showAccessible = useTerminal((s) => s.showAccessible);
  const toggleAccessible = useTerminal((s) => s.toggleAccessible);
  const showFacilities = useTerminal((s) => s.showFacilities);
  const toggleFacilities = useTerminal((s) => s.toggleFacilities);
  const inputId = useId();
  const cuisineId = useId();

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of RESTAURANTS) map.set(r.cuisine, (map.get(r.cuisine) ?? 0) + 1);
    return map;
  }, []);

  const q = query.trim().toLowerCase();
  const matches = (zone: Zone) => {
    const restaurant = zone.slug ? RESTAURANT_BY_SLUG.get(zone.slug) : undefined;
    const listing = !restaurant && zone.code ? UNIT_BY_CODE.get(zone.code) : undefined;
    if (cuisine && restaurant?.cuisine !== cuisine) return false;
    if (!q) return true;
    const hay = [restaurant?.name, restaurant && cuisineName(restaurant.cuisine), listing?.name, zone.code, zone.label].filter(Boolean).join(" ").toLowerCase();
    return hay.includes(q);
  };

  const filtered = useMemo(() => UNIT_ZONES.filter(matches).sort((a, b) => a.floor - b.floor || (a.code ?? "").localeCompare(b.code ?? "")), [q, cuisine]); // eslint-disable-line react-hooks/exhaustive-deps
  const level1 = filtered.filter((z) => z.floor === 1);
  const level2 = filtered.filter((z) => z.floor === 2);
  const hasFilters = Boolean(q) || cuisine !== null;
  const openCount = filtered.filter((z) => z.slug).length;
  const vacantCount = filtered.length - openCount;
  const summary = hasFilters
    ? `${filtered.length} of ${UNIT_ZONES.length}`
    : `${openCount} outlets · ${vacantCount} to let`;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 px-5 pb-5 pt-5 hairline-b">
        <p className="t-micro accent m-0">Explore</p>
        <h1 className="t-title m-0 mt-2">The terminal</h1>
        <p className="t-small muted mt-1 m-0">40 outlets on two levels · 5 units available to let</p>
        <label htmlFor={inputId} className="sr-only">
          Search outlets, cuisines or unit numbers
        </label>
        <div className="relative mt-5">
          <Search aria-hidden className="pointer-events-none absolute left-0 top-1/2 size-4 -translate-y-1/2 text-concrete-dark" />
          <input
            id={inputId}
            type="search"
            inputMode="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search outlets, cuisines, units"
            className="w-full border-0 border-b border-obsidian/30 bg-transparent py-3 pl-7 t-body text-obsidian placeholder:text-concrete-dark focus:border-vermilion focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-0 top-1/2 grid size-9 -translate-y-1/2 place-items-center text-obsidian hover:text-vermilion-ink"
            >
              <X aria-hidden className="size-4" />
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent>
        <section aria-labelledby={cuisineId} className="px-5 pt-5">
          <div className="flex items-baseline justify-between">
            <h2 id={cuisineId} className="t-micro m-0">
              Cuisine
            </h2>
            <button
              type="button"
              onClick={() => setCuisine(null)}
              disabled={cuisine === null}
              className="t-micro text-vermilion-ink hover:underline disabled:cursor-default disabled:text-concrete-dark disabled:no-underline"
            >
              Clear
            </button>
          </div>
          <div role="group" aria-label="Filter by cuisine" className="mt-2 grid grid-cols-2 gap-x-5">
            {ACTIVE_CUISINES.map((c) => {
              const on = cuisine === c;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={on}
                  aria-label={cuisineName(c)}
                  title={cuisineName(c)}
                  onClick={() => setCuisine(on ? null : c)}
                  className={cn(
                    "flex items-center justify-between gap-2 border-b border-obsidian/10 py-2 text-left t-small transition-colors duration-[var(--d-fast)]",
                    on ? "font-semibold text-obsidian" : "text-charcoal hover:text-obsidian",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span aria-hidden className={cn("size-1.5 shrink-0", on ? "bg-vermilion" : "bg-obsidian/15")} />
                    <span className="truncate">{CUISINE_MAP.get(c)?.short ?? c}</span>
                  </span>
                  <span className="t-mono text-xs text-concrete-dark">{counts.get(c) ?? 0}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-label="Outlets" className="pt-6">
          <div className="flex items-baseline justify-between px-5">
            <h2 className="t-micro m-0">Outlets</h2>
            <span className="t-mono text-xs text-concrete-dark" aria-live="polite">
              {summary}
            </span>
          </div>
          {filtered.length === 0 ? (
            <div className="px-5 py-10">
              <p className="t-title m-0">Nothing matches.</p>
              <p className="t-small muted mt-2 m-0">
                No outlet, cuisine or unit fits {q ? <span className="t-mono text-obsidian">“{query.trim()}”</span> : "that filter"}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCuisine(null);
                }}
                className="t-micro mt-5 text-obsidian underline underline-offset-4 hover:text-vermilion-ink"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              {level1.length > 0 && (
                <>
                  <p className="t-micro m-0 mt-4 px-5 text-concrete-dark">Level 01</p>
                  <ul className="m-0 list-none p-0">
                    {level1.map((z) => (
                      <ListRow key={z.id} zone={z} />
                    ))}
                  </ul>
                </>
              )}
              {level2.length > 0 && (
                <>
                  <p className="t-micro m-0 mt-4 px-5 text-concrete-dark">Level 02</p>
                  <ul className="m-0 list-none p-0">
                    {level2.map((z) => (
                      <ListRow key={z.id} zone={z} />
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </section>

        <section aria-label="Overlays" className="px-5 pt-6 pb-8">
          <h2 className="t-micro m-0 mb-1">Overlays</h2>
          <Toggle pressed={showRoute} onToggle={toggleRoute} icon={<Route className="size-4" />} label="Route from entrance" hint="Dashed vermilion line" />
          <Toggle
            pressed={showAccessible}
            onToggle={toggleAccessible}
            icon={<WheelchairIcon className="size-4" />}
            label="Step-free route"
            hint="Lifts at both cores"
          />
          <Toggle pressed={showFacilities} onToggle={toggleFacilities} icon={<RestroomIcon className="size-4" />} label="Facilities" hint="WC · family room · info · exits" />
        </section>

        {hasFilters && <p className="sr-only" aria-live="polite">{`Filters active. ${filtered.length} of ${UNIT_ZONES.length} units shown.`}</p>}
      </div>
    </div>
  );
}

function Spec({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="t-micro text-concrete-dark">{label}</dt>
      <dd className="t-body m-0 mt-1 text-obsidian">{children}</dd>
    </div>
  );
}

function UnitDetail({ zone }: { zone: Zone }) {
  const select = useTerminal((s) => s.select);
  const showRoute = useTerminal((s) => s.showRoute);
  const toggleRoute = useTerminal((s) => s.toggleRoute);
  const showAccessible = useTerminal((s) => s.showAccessible);
  const toggleAccessible = useTerminal((s) => s.toggleAccessible);
  const now = useNow();
  const restaurant = zone.slug ? RESTAURANT_BY_SLUG.get(zone.slug) : undefined;
  const listing = !restaurant && zone.code ? UNIT_BY_CODE.get(zone.code) : undefined;
  const close = () => select(null);
  const imageId = restaurant ? restaurant.images.space : listing?.image;

  const header = (
    <button type="button" onClick={close} className="t-micro inline-flex items-center gap-2 text-obsidian hover:text-vermilion-ink">
      <ArrowLeft aria-hidden className="size-3.5" />
      All outlets
    </button>
  );

  if (restaurant) {
    const state = now ? openState(restaurant.hours, now) : null;
    const opening = restaurant.openingDate ? new Date(restaurant.openingDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : null;
    return (
      <>
        <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-charcoal">
          <Picture id={imageId ?? ""} alt={`${restaurant.name}, unit ${zone.code} at Terminal 40`} sizes="(min-width: 1024px) 400px, 100vw" className="absolute inset-0 size-full" />
          <button
            type="button"
            onClick={close}
            aria-label="Close and return to the list"
            className="absolute right-4 top-4 grid size-10 place-items-center bg-arch text-obsidian transition-colors duration-[var(--d-fast)] hover:bg-vermilion"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8" data-lenis-prevent>
          <div className="pt-5">{header}</div>
          <p className="t-micro accent m-0 mt-5">
            {cuisineName(restaurant.cuisine)} · {zone.code} · Level 0{zone.floor}
          </p>
          <h2 className="t-title m-0 mt-2">{restaurant.name}</h2>
          <p className="t-lead muted mt-2 m-0">{restaurant.tagline}</p>
          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-obsidian/15 pt-4">
            <Spec label="Today">{restaurant.status === "coming_soon" ? `Opens ${opening}` : (state?.label ?? "Hours on outlet page")}</Spec>
            <Spec label="Price">{PRICE_BAND[restaurant.priceBand]}</Spec>
            <Spec label="Dietary">{restaurant.dietary.map((d) => DIETARY_LABEL.get(d)).join(", ") || "Ask in store"}</Spec>
            <Spec label="Format">{restaurant.category}</Spec>
          </dl>
          <p className="t-body mt-6 m-0">{restaurant.description[0]}</p>
          <div className="mt-6 flex flex-col gap-3">
            <Button href={`/outlets/${restaurant.slug}`} label={restaurant.name} variant="primary" arrow>
              Open outlet page
            </Button>
            <Button variant="outline" onClick={toggleRoute} aria-pressed={showRoute}>
              {showRoute ? "Hide route" : "Show route from entrance"}
            </Button>
          </div>
        </div>
      </>
    );
  }

  if (listing) {
    return (
      <>
        <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-charcoal">
          <Picture id={imageId ?? ""} alt={`${listing.name}, an empty unit available to let`} sizes="(min-width: 1024px) 400px, 100vw" className="absolute inset-0 size-full" />
          <button
            type="button"
            onClick={close}
            aria-label="Close and return to the list"
            className="absolute right-4 top-4 grid size-10 place-items-center bg-arch text-obsidian transition-colors duration-[var(--d-fast)] hover:bg-vermilion"
          >
            <X aria-hidden className="size-4" />
          </button>
          <span className="t-micro absolute bottom-4 left-5 bg-vermilion px-2 py-1 text-obsidian">Available to let</span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8" data-lenis-prevent>
          <div className="pt-5">{header}</div>
          <p className="t-micro accent m-0 mt-5">
            {zone.code} · Level 0{zone.floor}
          </p>
          <h2 className="t-title m-0 mt-2">{listing.name}</h2>
          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-obsidian/15 pt-4">
            <Spec label="Area">{listing.area} m²</Spec>
            <Spec label="Frontage">{listing.frontage} m</Spec>
            <Spec label="Condition">{listing.condition}</Spec>
            <Spec label="Rent">{listing.rent}</Spec>
          </dl>
          <p className="t-small muted mt-5 m-0">{listing.position}</p>
          <div className="mt-6 flex flex-col gap-3">
            <Button href={`/leasing?unit=${listing.code}`} label="Leasing" variant="primary" arrow>
              Enquire about this unit
            </Button>
            <Button variant="outline" onClick={toggleRoute} aria-pressed={showRoute}>
              {showRoute ? "Hide route" : "Show route from entrance"}
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-8" data-lenis-prevent>
      <div className="pt-5">{header}</div>
      <p className="t-micro accent m-0 mt-5">
        Facility · Level 0{zone.floor}
      </p>
      <h2 className="t-title m-0 mt-2">{zone.label ?? "Facility"}</h2>
      <p className="t-body mt-4 m-0">
        {zone.kind === "entrance" && "Step-free access from the boulevard. Lifts and escalators are in the core beside the hall."}
        {zone.kind === "core" && "Escalators, lifts and stairs connect both levels; the lift serves every floor without a step."}
        {(zone.kind === "restroom" || zone.kind === "family") && "Located off the hall, with an accessible WC, baby-change table and a nursing room."}
        {zone.kind === "concierge" && "Wheelchairs, strollers, lost property and accessibility information."}
        {zone.kind === "exit" && "Emergency exit to the service lane. Keep clear at all times."}
        {zone.kind === "bridge" && "The mezzanine bridge crosses the concourse under the skylight."}
      </p>
      <div className="mt-6 flex flex-col gap-3">
        <Button variant="outline" onClick={toggleAccessible} aria-pressed={showAccessible}>
          <span className="inline-flex items-center gap-2">
            <WheelchairIcon className="size-4" />
            {showAccessible ? "Hide step-free route" : "Show step-free route"}
          </span>
        </Button>
      </div>
    </div>
  );
}

export function ExplorerPanel() {
  const zone = useTerminal(selectedZone);
  const reduced = usePrefersReducedMotion();
  return (
    <div className="theme-light flex h-full min-h-0 flex-col bg-arch text-obsidian">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={zone ? `detail-${zone.id}` : "list"}
          className="flex min-h-0 flex-1 flex-col"
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {zone ? <UnitDetail zone={zone} /> : <ExplorerList />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

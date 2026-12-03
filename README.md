# TERMINAL 40 — premium immersive food destination

All cravings. One destination. A Next.js 16 App Router project for a fictional
premium food destination: forty outlets on two levels, events, visits and
commercial leasing. Built as a portfolio piece; every brand, unit, price and
event is invented.

## Status

This is a **partial build**, stopped for time. What exists and has been opened in
a browser is listed under "Done"; everything else under "Not built yet" is absent
from the source, not merely unfinished.

### Done

| Area | What works |
| --- | --- |
| Foundation | Next.js 16.5 (App Router, React 19, TypeScript, Tailwind v4), design tokens in `src/app/globals.css`, local variable fonts, rupee-sign fallback font. |
| Design system | `Wordmark`, `Button`, `Magnetic`, `SectionLabel`, `Reveal` / `SplitLines`, `Counter`, `Picture` (responsive AVIF/WebP), `Icons`. |
| Layout | Header with adaptive theme and active state, mobile menu, curtain page transitions, Lenis smooth scrolling, footer, `theme` switching by section. |
| Data | 40 restaurants (17 cuisines, dietary tags, menus, hours, offers), 45 plan zones (40 outlets + 5 vacant units) on two levels, facilities, routes, 7 events, 5 leasing units. `scripts/validate-data.ts` passes. |
| Media | 120 generated stills → 696 AVIF/WebP files with a typed manifest (`src/data/images.ts`); 4 cinematic clips transcoded to `public/videos` (MP4, hero also WebM, posters). |
| Homepage `/` | 01 arrival hero, 02 enter-the-terminal scroll journey, 03 destination with counters, 04 flavours gallery, 06 more than food, 07 what's happening, 08 leasing teaser. |
| Explorer `/explore` | Real-time 3D terminal model (Three.js / R3F / Drei) with orbit / zoom / pan, level and exploded modes, selectable storefronts, constant-size labels, available-to-let tags, facility tags, route and step-free overlays, guided first-person walkthrough, kitchen-sink directory panel (search, cuisine filters, overlays, outlet / vacant / facility detail), 2D SVG plan as base layer and no-WebGL fallback, deep links `?unit=`, keyboard shortcuts (R, 1 / 2 / 3 / E, W, P, Esc), mobile bottom sheet. |

### Not built yet

- Homepage section 05 "Explore the terminal" (photo → live 3D preview) and the homepage composition order check.
- `/outlets` directory and the 40 `/outlets/[slug]` pages (route folders exist but are empty).
- `/events`, `/events/[slug]`, `/visit`, `/about`, `/leasing` (including the enquiry form and API route), `/privacy`.
- Custom 404, loading and error states, favicons, OG images, sitemap, robots, manifest, JSON-LD.
- Supabase migration / seed, repository layer, `.env.example` review.
- Full QA pass: lint, production build, 360 px overflow (a horizontal overflow is present on the homepage at 1440 px), keyboard and reduced-motion audits.

## Run

```bash
bun install            # or npm install
bun run dev            # http://localhost:3000
bun run validate-data  # checks restaurants, plan and events for contradictions
```

Other scripts: `bun run typecheck`, `bun run lint`, `scripts/process-assets.ts`
(stills), `scripts/transcode-videos.sh` (clips), `scripts/make-rupee-fallback.py`.

## Structure

```
src/app            routes, layout, global styles
src/components/
  home/            homepage sections
  layout/          header, menu, footer, transitions, providers
  terminal/        3D explorer: scene, model, camera framing, store, 2D plan, panel
  ui/              design-system primitives
src/data           restaurants, plan, events, units, cuisines, image manifest
src/hooks          media queries, `useNow`
src/lib            hours, cn, validation
src/fonts          Archivo, Inter, JetBrains Mono (variable, Latin subset), rupee fallback
public/images      responsive stills (arch, outlets, events, gallery, life)
public/videos      hero, enter, concourse, mezzanine clips and posters
scripts            asset pipeline, data validation, one-off fix scripts (documented)
```

## Known limitations

- Images and clips are AI-generated placeholders styled as architectural
  photography; they are consistent within the set but not real photography.
- The 3D model is an abstract architectural maquette (no photoreal PBR assets).
- Fonts are Latin subsets; the rupee sign comes from a one-glyph fallback font.
- Visual QA was performed with a vision model on headless screenshots, not by eye.
- A harmless `THREE.Clock` deprecation warning is logged by React Three Fiber.

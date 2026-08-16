# Gemini Prototype Audit

## Scope and authority

The complete donor was inspected at
`references/gemini-prototype/cowboy_simulator_high_res_pixel_art_edition.html`
(2,126 lines, 112 KB) together with `Capture.PNG`. The file contains the page
markup, Tailwind utility styling, a small custom CSS block, seed data, audio
synthesis, a canvas renderer, interaction handlers, and a simulation loop.

The donor is presentation reference only. Cowboy Simulator's domain types,
validated commands, deterministic simulation, explicit `dataMode` boundaries,
persistence adapters, scene read models, React Three Fiber world, sprite
runtime, and existing approved assets remain authoritative.

## Page and layout structure

The donor uses a three-band document layout:

1. A full-width wooden top header containing identity, tutorial, clock, speed,
   resources, alerts, and settings.
2. A flexible center containing an absolute canvas plus tutorial, tooltip,
   inspector, construction, objective, and floating-feedback layers.
3. A full-width wooden bottom command bar containing eight management buttons
   and a construction action.

Management content opens as centered, blocking, dark-backdrop modals. Cattle,
tasks, resources, crops, staff/equipment, finances, scenario, alerts, and
settings each have a dedicated modal. The current project is stronger because
its ranch stays mounted beneath nonblocking side windows and continues to
accept world input outside those windows.

## HUD regions

| Region                  | Donor behavior                                            | Classification | Merge decision                                                                                                                                               |
| ----------------------- | --------------------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Identity                | Crest-like badge, ranch name, level, tutorial, day/time   | ADAPT          | Keep current ranch data and mode control; use the donor's compressed hierarchy and tactile frame.                                                            |
| Speed                   | Four small grouped controls with a visible selected speed | PORT           | Preserve current `setSpeed` command and real-mode restriction; adopt compact grouped presentation.                                                           |
| Resources               | Cash, cattle, water, and feed as dark capsules            | ADAPT          | Keep current six authoritative metrics and phone disclosure; use capsule composition and stronger value hierarchy.                                           |
| System                  | Alert count and settings as compact circular controls     | ADAPT          | Keep current alert, sound, quality, and settings behavior; group secondary controls behind disclosure on constrained profiles.                               |
| Bottom commands         | Eight chunky icon/label buttons plus build                | ADAPT          | Use a compact command dock/launcher without a permanent full-width footer and without obscuring contextual actions.                                          |
| Objectives              | Corner card with day progress and objective rows          | ADAPT          | Add a collapsible authoritative scenario panel; show at most three pending objectives and open the existing scenario window for detail.                      |
| Inspector               | Compact corner entity card with direct actions            | REFERENCE ONLY | Current inspector has broader entity coverage, authoritative validation, safe confirmations, and data-mode rules. Only its compact visual framing is useful. |
| Construction            | Direct top-center selector and cancel action              | ADAPT          | Keep current authoritative type/parcel validation and confirmation; reduce tray weight and remove browser-default styling.                                   |
| Tutorial                | Six-step capataz banner                                   | REFERENCE ONLY | Current onboarding remains the product mechanism. A future task can adapt the compact capataz voice without importing donor state.                           |
| Hover/floating feedback | Small tooltip and transient reward text                   | REFERENCE ONLY | Existing selection, notifications, markers, and local audio cover the useful feedback patterns.                                                              |
| Management modals       | Full-screen dimmer with themed centered panels            | REJECT         | Conflicts with persistent-ranch and nonblocking-window contracts.                                                                                            |
| Canvas world            | Custom 2D isometric canvas and generated sprites          | REJECT         | Mechanically and visually weaker than the current R3F world and approved V3 sprite pipeline.                                                                 |

## Visual system inventory

### CSS variables

The donor defines no CSS custom properties. All colors, spacing, radii, and
shadows are embedded in custom CSS or Tailwind classes. This makes asset
replacement and cross-component consistency difficult. The merge therefore
uses `app/game-hud-tokens.css` as the centralized token boundary.

### Palette

The donor palette is built from dark brown (`#201103`, `#3d2105`, `#5c350d`),
warm wood (`#8b5a2b`), amber/orange (`#d47a12`, `#f5a623`), bright green
(`#4a8c13`, `#7ed321`), blue (`#1e51a4`, `#4a90e2`), danger red (`#900010`,
`#d0021b`), and a dark green scene surround (`#0f1c08`). It has strong game
contrast but is more saturated and flatter than the approved whimsical
high-resolution art. The merge translates these roles into the established
V3 leather, parchment, turquoise, brass, rust, and cream family.

### Sizing and spacing

- Top identity badge: 48 px square; icon controls generally 28–40 px.
- Top resource icons: 24 px circles; capsules use roughly 12 px horizontal and
  6 px vertical padding.
- Navigation buttons: 70–80 px minimum width with icon above an 11 px label.
- Desktop modals: up to 768–1024 px wide and 85–90 viewport-height.
- Common gaps: 4, 8, 12, and 16 px; panel padding: 12–20 px.
- Text hierarchy: 10–12 px utility text, 14–16 px HUD values, and 20–24 px
  modal headings.

The source relies on Tailwind utility defaults rather than a documented scale.
The useful trait is compactness, not the exact measurements.

### Radius and depth rules

- Primary panels use 24 px radii with 3–4 px dark borders.
- Resource capsules and grouped controls use 16 px radii or pills.
- Small controls use 8–12 px radii.
- Buttons use a 4 px dark bottom shadow and move vertically on press.
- Panels combine an inner highlight with a broad dark drop shadow.

The merge keeps the tactile press depth, but centralizes radius, outline, and
shadow tokens so nine-slice art can replace the CSS surfaces.

### Button hierarchy

- Orange: default/primary game action.
- Green: selected, success, or primary progression action.
- Blue: construction or secondary operation.
- Red: pause, destructive, or cancel action.

The hierarchy is legible but occasionally conflates state and action. The
merged version retains semantic button tones from the current component
library and uses green only for selected/success state.

## Responsive behavior

The donor uses `flex-wrap`, horizontal scrolling, and Tailwind `sm`, `md`, and
`lg` visibility utilities. Water hides below `md`, feed below `lg`, build text
hides below `sm`, the objective panel hides below `sm`, and desktop modal grids
collapse to one column. The top and bottom bars still reserve layout space and
there is no landscape-only density engine, safe-area strategy, collision
measurement, portrait input gate, compact/expanded window width contract, or
protected-playfield rule.

The current five-profile `HudDensity` engine is therefore retained. Donor
ideas are expressed as profile-specific composition rather than generic
wrapping or uniformly smaller text.

## Useful interaction patterns

- Tactile controls with a clear pressed/selected state: PORT.
- Icon plus short label for management actions: ADAPT.
- Compact resource capsules with value-first hierarchy: ADAPT.
- One corner objective surface with collapse: ADAPT.
- Direct construction tray: ADAPT.
- Transient reward text and entity hover label: REFERENCE ONLY.
- Tutorial voice attributed to the foreman: REFERENCE ONLY.
- Full-screen modal for every management route: REJECT.

## Duplicated gameplay systems

The donor duplicates ranch cash, resources, cattle, workers, equipment,
facilities, gates, parcels, tasks, transactions, alerts, scenario objectives,
tutorial state, simulation speed, clock progression, six-hour consumption,
daily payroll, births, sales, land purchase, gate repair, vaccination,
pregnancy checks, crop harvesting, construction, and save/reset behavior.

These systems are incompatible with the product contract because they have no
`dataMode`, mutate shared objects directly, use `Math.random()` and `Date.now()`
inside gameplay, bypass validated commands, mix renderer and simulation state,
and include prototype-only crop mechanics that do not exist in the
authoritative domain.

## Strength comparison

### Donor strengths

- More immediately game-like top-level composition.
- Smaller resource and speed-control footprint.
- Stronger tactile button depth and active-state contrast.
- Clearer icon/value grouping.
- Compact, glanceable objective card.
- Management commands look like game verbs rather than application tabs.

### Current project strengths

- Deterministic, tested, explicit-mode simulation and persistence.
- Rich R3F ranch scene, approved sprites, stable world coordinates, and
  pathfinding.
- Nonblocking management windows over the mounted ranch.
- More complete entity inspectors and validated contextual actions.
- Real/simulation isolation, confirmations, save import/export, and Supabase
  boundaries.
- Five density profiles, safe areas, portrait gate, overlap diagnostics, and
  measured Playwright coverage.
- Local assets, accessible DOM text, keyboard focus restoration, and reduced
  motion support.

## Code and assets that must not be ported

- Tailwind CDN, Font Awesome CDN, Google Fonts, or any remote dependency.
- `PixelArtSpriteGenerator`, canvas map renderer, generated barn/house/cattle,
  map data, camera implementation, or hit detection.
- `gameState`, seed constants, resource/cattle/facility records, tasks,
  transactions, scenario state, or tutorial state.
- `setInterval` simulation, direct task completion callbacks, birth logic,
  random wandering, sale/build/purchase functions, or direct DOM mutation.
- Prototype crop/market mechanics.
- Web Audio oscillator synthesizer.
- Full-width header/footer layout and blocking modal navigation.
- Screenshot raster as runtime UI or world art.

## Final subsystem classification

| Subsystem                           | Classification |
| ----------------------------------- | -------------- |
| HUD information hierarchy           | PORT           |
| Tactile control depth               | PORT           |
| Resource/time/system grouping       | ADAPT          |
| Compact command navigation          | ADAPT          |
| Objective disclosure                | ADAPT          |
| Construction presentation           | ADAPT          |
| Inspector presentation              | REFERENCE ONLY |
| Tutorial/capataz voice              | REFERENCE ONLY |
| Hover and reward feedback           | REFERENCE ONLY |
| Blocking management modals          | REJECT         |
| Canvas world and procedural sprites | REJECT         |
| Embedded simulation and data        | REJECT         |
| Remote libraries/assets             | REJECT         |

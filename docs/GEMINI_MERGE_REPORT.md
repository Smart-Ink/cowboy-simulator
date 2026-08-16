# Gemini Prototype Merge Report

## Outcome

The experiment produced a presentation-only merged HUD that is now the local
default. The prior V3.2 HUD remains available at `/?hud=current`; the merged
composition is available explicitly at `/?hud=merged`. Switching the query
variant changes only DOM/CSS presentation and does not remount the persistent
React Three Fiber ranch.

The merged version is the recommended direction. It is more immediately
game-like, uses less top-edge space, gives time/resources/actions a stronger
hierarchy, and adds an authoritative scenario-objective surface while retaining
the existing responsive, accessibility, simulation, and data-mode contracts.

## Systems inspected

- The complete 2,126-line donor HTML, its custom CSS, Tailwind composition,
  embedded records, canvas renderer, event handlers, audio synthesizer, and
  simulation loop.
- The donor capture at desktop size.
- Current HUD density resolution, full-screen shell, management windows,
  contextual dock, build tray, orientation gate, scene adapters, persistent
  ranch mount, asset manifests, and Playwright layout diagnostics.
- Existing desktop, tablet, phone-landscape, and portrait-gate evidence.

The detailed source audit is in `docs/GEMINI_PROTOTYPE_AUDIT.md`.

## Ported, adapted, and rejected

### Ported

- Compact information hierarchy.
- Tactile control depth and explicit selected states.
- Strong icon/value grouping.

### Adapted

- Resource capsules now present authoritative values from the existing store.
- Time, speed, alert, and system controls use the current commands and
  restrictions in a tighter composition.
- Management commands became a compact bottom command dock instead of a
  full-width footer.
- The objective card became a collapsible view of the authoritative scenario
  record. It never advances or completes simulation state.
- Construction retained validated type/parcel selection and confirmation while
  gaining a lighter game-style tray.
- Existing nonblocking management windows received the same visual language
  without changing their interaction contract.

### Rejected

- Donor canvas/world rendering, procedural sprite generation, hit testing, and
  camera code.
- Embedded ranch records, tasks, finances, sales, construction, births,
  consumption, reset, and time progression.
- Direct DOM mutation, `setInterval` gameplay, `Date.now()`/`Math.random()`
  simulation behavior, and renderer-owned state.
- Blocking modal navigation, full-width page chrome, prototype crop systems,
  synthesized audio, and all remote fonts/icons/libraries.

## Architecture changes

- Added a two-value HUD variant boundary (`current` and `merged`) resolved from
  the query string. The default is `merged`.
- Added centralized game-HUD color, spacing, radius, shadow, semantic action,
  and replaceable-frame tokens in `app/game-hud-tokens.css`.
- Scoped every donor-inspired rule beneath
  `.v31-game-shell[data-hud-variant="merged"]` in
  `app/gemini-merged-hud.css`.
- Added semantic runtime slots for the command dock, objective panel, objective
  chip, and build tray. The V3.1 presentation manifest now contains 79 slots:
  58 UI and 21 environment.
- Added a presentation-only objective component using live Spanish DOM text and
  current scenario state.
- Kept the R3F scene, domain store, commands, simulation, persistence,
  `dataMode`, and scene read models unchanged.

## Responsive behavior

- Retained all five `HudDensity` profiles and safe-area behavior.
- Desktop keeps six resource values when space permits. Compact desktop/tablet
  collapses fuel values behind the existing disclosure before any clipping can
  occur.
- Phone landscape persistently shows the required four primary resources,
  compact identity/time/mode, compact system access, one management launcher,
  and a collapsed objective chip.
- Opening management at compact desktop/tablet widths moves the expanded
  objective panel below the top bar so it cannot cover command buttons.
- Nonblocking management windows remain below the command launcher in the input
  stack; true modals remain above both.
- The ranch continues to fill `100vw × 100dvh`, and portrait still gates input
  without unmounting the scene.

## Screenshot comparison

The current and merged HUDs were captured at 1920×1080, 1440×900, 1366×768,
932×430, 844×390, and 800×360. All twelve comparison targets preserve a
full-viewport ranch and report no critical HUD collision or out-of-bounds
cluster.

The merged screenshots show:

- a 48 px resource row instead of the prior 60 px desktop row;
- a centered desktop command dock and corner-safe phone commands;
- four persistent phone resources with secondary fuel disclosure;
- a compact objective surface that does not occupy the protected center or
  lower-middle playfield;
- consistent game styling across management and construction controls.

Evidence is stored under `.logs/screenshots/gemini-merge/`, with measured bounds
in `.logs/gemini-merge-layout-report.json`. The normal, inspector, management,
confirmation, build, phone, and portrait states are also refreshed under
`.logs/screenshots/v3.2/`.

## Regressions found and fixed

1. At 1366×768, the initial desktop resource composition clipped the gasoline
   capsule. The responsive rule now discloses secondary fuel before clipping.
2. A scenario with no materialized objectives initially read as fully complete.
   It now truthfully reports an active scenario whose goals appear as the turn
   advances.
3. At 1024×768, an expanded objective panel could intercept the last row of an
   open management launcher. The panel now relocates below the top HUD, with a
   geometric non-overlap assertion in Playwright.
4. A nonblocking management window could intercept the merged bottom launcher
   during the legacy V2 journey. The launcher now sits above nonblocking windows
   and below true modal surfaces.

## Asset requirements

All new surfaces have CSS/local semantic fallbacks and require no network
access. Approved production art is still missing for identity, resource ribbon
and capsules, time/system controls, command dock, objective panel/chip, build
tray, and the compact/expanded landscape management frame.

The exact IDs, target dimensions, nine-slice guidance, and art constraints are
recorded in `.logs/gemini-merge-missing-assets.md`.

Recommended next batch, in order:

1. `hud.frame.identity`
2. `hud.frame.resource-ribbon` and `ui.badge.resource`
3. `hud.frame.command-dock`
4. `hud.frame.objective-panel` and `hud.frame.objective-chip`
5. `hud.frame.time-controls` and `hud.frame.system-controls`
6. `hud.frame.build-tray`
7. `ui.frame.mobile-landscape-overlay`

## Validation results

- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run test`: 7 files and 91 tests passed.
- Changed-file Prettier check: passed.
- `npm run build`: passed; the existing >500 kB chunk advisory remains.
- V3 asset audit: pass-with-fallbacks, 33 decoded runtime files, 10 approved
  user assets, 23 fallbacks, and 0 errors.
- `npm run test:e2e:v3.2`: 3 passed and 3 project-specific skips.
- `npm run layout:report`: 12 profiles, 0 critical collisions, 0 out-of-bounds
  clusters, and 0 clipped resource values.
- V2 browser gate after the compatibility fixes: 2 passed and 2
  project-specific skips.
- Short headless frame sample: 59.7 FPS desktop and 58.8 FPS mobile, both within
  the existing target bands. This is a regression signal, not physical-device
  certification.

`npm run validate` and `npm run validate:v2` were both invoked. They stop at the
repository-wide Prettier check because 66 pre-existing, unrelated files do not
match the current formatter. The files changed by this experiment pass
Prettier, and the lint, typecheck, unit, build, asset, V2 browser, V3.2 browser,
layout, and performance stages were run directly instead of rewriting unrelated
project files.

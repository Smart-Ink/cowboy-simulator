# Cowboy Simulator V3.2 UI Slot Specification

## Presentation contract

The WebGL ranch occupies `100vw × 100dvh`. HUD roots do not participate in page layout and use `pointer-events: none`; individual controls restore `pointer-events: auto`. Functional names, values, dates, prices, status text, and controls remain live Spanish DOM content.

The approved `ui.frame.primary-overlay` raster is used as a border-only nine-slice. Its center is not raster-filled, allowing a translucent DOM background to preserve ranch context.

V3.2 plus the Gemini merge finalizes 58 manifest-backed UI slots. The detailed dimensions,
nine-slice requirements, breakpoint sharing rules, and phone-specific needs are
generated in `.logs/v3-ui-missing-assets.md`. Density mappings and active
component dimensions in
[`V3_2_RESPONSIVE_HUD_SPEC.md`](V3_2_RESPONSIVE_HUD_SPEC.md) supersede the
legacy V3.1 breakpoint summary below where they differ.

## Runtime dimensions

| Slot                |                       Desktop |               Landscape phone |              Tablet landscape | Missing asset ID                    |
| ------------------- | ----------------------------: | ----------------------------: | ----------------------------: | ----------------------------------- |
| Identity cluster    |                   285 × 62 px |                   145 × 52 px |                   250 × 58 px | `hud.frame.identity`                |
| Resource ribbon     |             up to 690 × 58 px |               360–510 × 50 px |             up to 620 × 56 px | `hud.frame.resource-ribbon`         |
| Time controls       |                   142 × 46 px |                   116 × 40 px |                   132 × 44 px | `hud.frame.time-controls`           |
| System controls     |                   164 × 46 px |               108–144 × 40 px |                   156 × 44 px | `hud.frame.system-controls`         |
| Launcher toggle     |                    52 × 52 px |                    46 × 46 px |                    52 × 52 px | `hud.frame.management-launcher`     |
| Expanded launcher   |            270 × up to 620 px |             218 × up to 88dvh |             270 × up to 74dvh | `hud.frame.management-launcher`     |
| Merged command dock |                  620 × 134 px |                  330 × 286 px |                  430 × 180 px | `hud.frame.command-dock`            |
| Objective panel     |                  292 × 190 px |         250 × 260 px expanded |                  292 × 190 px | `hud.frame.objective-panel`         |
| Objective chip      |                   292 × 76 px |                   218 × 72 px |                   250 × 72 px | `hud.frame.objective-chip`          |
| Build tray          |            up to 900 × 104 px |            up to 670 × 100 px |            up to 780 × 104 px | `hud.frame.build-tray`              |
| Context dock        |               content × 52 px |               content × 46 px |               content × 52 px | `hud.frame.contextual-dock`         |
| Inspector           | 330 × up to viewport − 105 px |  up to 280 × viewport − 64 px |       330 × viewport − 100 px | `hud.frame.inspector`               |
| Primary overlay     | up to 72vw × viewport − 96 px | up to 71vw × viewport − 60 px | up to 72vw × viewport − 86 px | approved `ui.frame.primary-overlay` |
| Rotate-device gate  |                100vw × 100dvh |                 portrait only |                 portrait only | `ui.frame.rotate-device-gate`       |

## Control and icon sizes

- Desktop icon controls: 38–42 px visual control, 18–21 px icon.
- Landscape phone icon controls: 34–46 px control, 17–20 px icon.
- Minimum touch target: 42 px when space permits; the compact 800 × 360 tier keeps primary controls at 34 px and preserves larger launcher/action targets.
- Primary buttons: 42–48 px tall.
- Tab rows: 42 px desktop/tablet, 31–36 px compact landscape.
- Resource icons: 27–30 px badge with 16–17 px live SVG icon.

## Primary frame metadata

- Source: 1536 × 1024 px.
- Nine-slice: left 190, top 170, right 190, bottom 160.
- Content-safe padding: left 215, top 190, right 215, bottom 185.
- CSS border width: 22 px desktop/tablet, 14 px compact landscape.
- Border center is omitted; the DOM surface uses 72% parchment with an 8 px performance-safe blur.

## Breakpoints and disclosure

- Desktop: width above 1180 px.
- Compact desktop/tablet/landscape: width at or below 1180 px.
- Compact landscape phone: height at or below 430 px while landscape.
- Portrait: any viewport where height exceeds width; only the orientation gate is interactive.
- The management launcher is closed by default and expands on explicit activation.
- One primary management window may be open. It is nonblocking and leaves outside world interaction available.
- Confirmations, onboarding, and the portrait gate are blocking.

## Safe areas

Every floating edge cluster uses the corresponding `env(safe-area-inset-*)` value with a 10 px minimum. The ranch remains full-bleed beneath safe areas; only interactive HUD content is inset.

## Opacity guidance

- Persistent HUD: 86% dark illustrated backing, 11 px blur.
- Inspector: 80% parchment, 10 px blur.
- Management window: 72% parchment, 8 px blur.
- Nonblocking overlay wash: maximum 20% at the window edge and transparent over the exposed ranch.
- Blocking modal/orientation gate: fully input-gating; opacity may exceed the nonblocking budget.

## Screenshot-to-slot annotation

| Evidence                                              | Required slots and asset IDs                                                                                                               |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `.logs/screenshots/v3.1/desktop-fullscreen-ranch.png` | `hud.frame.identity`, `hud.frame.resource-ribbon`, `hud.frame.time-controls`, `hud.frame.system-controls`, `hud.frame.management-launcher` |
| `.logs/screenshots/v3.1/desktop-cattle-overlay.png`   | approved `ui.frame.primary-overlay`, `ui.tab.active`                                                                                       |
| `.logs/screenshots/v3.1/desktop-worker-context.png`   | `hud.frame.inspector`, `hud.frame.contextual-dock`                                                                                         |
| `.logs/screenshots/v3.1/mobile-844-initial.png`       | landscape variants of all persistent HUD clusters                                                                                          |
| `.logs/screenshots/v3.1/mobile-844-overlay.png`       | `ui.frame.mobile-landscape-overlay`                                                                                                        |
| `.logs/screenshots/v3.1/portrait-rotate-gate.png`     | `ui.frame.rotate-device-gate`, `icon.ui.rotate-device`                                                                                     |

Portrait is not a playable layout. Returning to landscape reveals the same mounted ranch and authoritative store.

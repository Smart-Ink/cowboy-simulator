# V3.2 Responsive HUD Specification

## Purpose

V3.2 treats the ranch as the permanent primary surface and composes DOM HUD
clusters around a protected center and lower-middle playfield. It changes
presentation and disclosure only. Simulation, commands, persistence, selection
authority, and React Three Fiber scene read models remain unchanged.

## Gemini donor comparison

The Gemini-inspired merge is the default presentation after visual and
collision review. `?hud=current` preserves the original V3.2 shell for
development comparison and `?hud=merged` selects the merged shell explicitly.
There is no production-facing comparison control. Changing the query variant
only updates DOM composition and CSS; the mounted ranch scene and authoritative
store remain the same instances.

## Density engine

`src/ui/game-shell/hud-density.ts` resolves the available visual viewport into
one of five profiles. It listens to resize, orientation, browser zoom, and
`visualViewport` resize events, coalescing updates through one animation frame.
It does not measure during the renderer loop.

| Profile                   | Mapping                                    | Identity | Resources         | Actions |
| ------------------------- | ------------------------------------------ | -------- | ----------------- | ------- |
| `desktop-spacious`        | width ≥1600 and height ≥850                | full     | six               | three   |
| `desktop-compact`         | width ≥1180 and desktop-like aspect/height | compact  | six               | three   |
| `tablet-landscape`        | width ≥960 with tablet-like geometry       | compact  | four + disclosure | two     |
| `phone-landscape-wide`    | width 840–959 and height 381–500           | phone    | four + disclosure | two     |
| `phone-landscape-compact` | narrower than 840 or height ≤380           | phone    | four + disclosure | one     |

The 1180 × 820 target resolves to desktop compact. The same physical dimensions
cannot be both desktop and tablet without user-agent detection, which V3.2
explicitly avoids. The 1366 × 1024 tablet-like target resolves by aspect ratio.

## Cluster slots

| Slot        | Anchor        | Collapse priority | Compact behavior                                          |
| ----------- | ------------- | ----------------- | --------------------------------------------------------- |
| Identity    | top-left      | low               | hides subtitle, then ranch name; keeps crest, time, mode  |
| Resources   | top-center    | medium            | keeps cash, water, feed, cattle; discloses fuels          |
| Time/system | top-right     | medium            | keeps pause/play, speed, alerts, system menu              |
| Launcher    | left-middle   | low               | one button; expanded menu auto-closes after navigation    |
| Inspector   | right         | contextual        | collapses to entity chip; hidden under management windows |
| Actions     | bottom-center | contextual        | caps actions and places extras under `Más`                |
| Camera      | bottom-left   | high              | reset only; hidden on phone                               |
| Build tray  | lower-center  | contextual        | short selector/target/confirm/cancel tray                 |
| Objectives  | lower-right   | secondary         | three pending goals desktop; collapsed chip on phone      |

All cluster roots use `data-hud-slot`. Development diagnostics read these
bounds once after relevant state changes and report intersections among the
critical pairs defined in `HudLayoutDebug.tsx`.

## Protected playfield

- No permanent full-width toolbar or full-height rail is used.
- Ranch overview headings, pulse cards, and duplicate build/task actions are
  removed from normal world presentation.
- Interaction help hides while the contextual action dock is present.
- The foreman priority chip hides while a full inspector is open.
- Build mode hides the inspector and foreman so the placement tray has a single
  clear interaction priority.
- Unsupported quarter-turn camera controls are absent. Camera pan, zoom, focus,
  and reset remain available where useful.

## Themed component contract

`src/ui/windows/GameWindow.tsx` exports stable DOM primitives for surfaces,
headers, sections, toolbars, filter disclosure, list rows, data chips, button
tones, icon buttons, progress, modal actions, and themed native selects. CSS
fallbacks preserve the runtime dimensions required by future frame/icon art.
Text, values, focus, labels, and semantic input behavior remain live DOM.

## Accessibility

- Icon-only controls have Spanish accessible names.
- Disclosure uses native `details` where appropriate.
- Touch targets target 44 CSS pixels, with a 42-pixel constrained-phone floor.
- Escape closes the current `GameWindow`; focus restoration remains owned by
  the window component.
- The portrait orientation gate keeps scene and store instances mounted while
  gating input.
- Reduced-motion mode removes V3.2 disclosure transitions.

## Validation evidence

Playwright records required desktop, tablet, phone-landscape, and portrait
states under `.logs/screenshots/v3.2/`. Measured slot bounds and collisions are
written to `.logs/v3-2-layout-report.json`; `npm run layout:report` rejects a
missing report, an untested required viewport, or any critical collision.

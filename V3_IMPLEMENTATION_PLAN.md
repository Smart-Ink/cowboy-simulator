# Cowboy Simulator V3 Implementation Plan

## Goal

V3 is an in-place 2.5D presentation overhaul. It keeps the V1 deterministic ranch simulation and the V2 React Three Fiber world, coordinates, navigation, camera focus, interaction proxies, persistence, construction validation, finances, scenarios, and data-mode isolation. The game remains a local-first Spanish-language browser game with no runtime network dependency.

## Baseline findings

- `src/simulation/engine.ts` is the authoritative deterministic command and time-advancement layer. It owns task completion, resources, cattle lifecycle, sales, construction, finances, and scenario progress.
- `src/state/game-store.ts` validates UI actions through the simulation commands and owns persistence-facing orchestration.
- `src/data/local-repository.ts` and `src/data/supabase-repository.ts` share the explicit `dataMode` repository contract.
- `src/scene/adapters/scene-read-model.ts` produces immutable, mode-filtered scene projections.
- `src/scene/animation/presentation.ts` derives visual task phases and interpolated positions without mutating domain state.
- `src/scene/navigation/grid.ts` defines the coordinate contract: one logical cell is two world units, X increases east, Z increases south, and Y is up.
- `src/scene/camera/IsometricCameraRig.tsx` uses an orthographic isometric camera with panning, zooming, focus, and no free orbit.
- The pre-V3 production build passed. The original validation gate stopped at formatting because it included preserved Markdown files in the untracked user asset pack.

## Architecture

V3 adds the following presentation-only layers:

```text
src/
  scene/
    sprites/       atlas definitions, direction selection, frame playback
    interaction/   presentation-level world interaction helpers
  ui/
    game-shell/    persistent viewport and layered shell
    hud/           ranch identity, resources, time, launcher
    windows/       reusable framed windows and primitives
    overlays/      primary management window manager
    contextual/    selection inspector and action dock
    modals/        blocking surfaces
  assets/
    manifest/      V3 runtime records
    loaders/       runtime lookup and preload helpers
    validation/    validation contracts
    fallbacks/     semantic fallback registry
```

The existing compact repository does not require moving every V2 file immediately. New modules follow these boundaries, while mature V2 adapters and renderer components remain in place.

## Work streams

### 1. Asset integration

- Preserve `cowboy-simulator-v3-assets/` as source-owned input.
- Validate the 502-record canonical user manifest.
- Promote the ten explicitly approved production-usable source assets through a deterministic copy/index pipeline.
- Use approved neutral art only for idle presentation; retain directional atlases for action clips that lack user frames.
- Ship only runtime-index records marked both `runtime-ready` and `approved`.
- Use manifest-keyed illustrated SVG fallbacks for all current gaps.
- Generate `.logs/v3-asset-report.json` and `.logs/v3-missing-assets.md`.
- Keep approved user runtime copies under `public/assets/v3/user/` and generated fallbacks under `public/assets/v3/runtime/`.

### 2. Sprite runtime

- Support atlas and individual-frame descriptors.
- Use `ne`, `se`, `sw`, and `nw` direction selection from movement vectors.
- Preserve the last direction while stationary.
- Use bottom-center anchors and depth-tested world sprites.
- Advance UV frames inside `useFrame`, not React state.
- Respect pause, reduced motion, hidden tabs, quality tiers, culling, and distance throttling.
- Never call a domain command from an animation completion callback.

### 3. World presentation

- Replace worker, cattle, and vehicle primitive actors with illustrated sprite planes and invisible interaction proxies.
- Keep low-complexity terrain, collision/raycast proxies, fences, and detailed V2 structure assemblies.
- Add manifest-driven illustrated structure facades where available, with explicit fallbacks.
- Keep selection, routes, destination markers, pooled dust, work effects, day/night lighting, and build ghosts presentation-only.
- Keep the camera orthographic and prevent free orbit. Quarter-turn presentation rotation is permitted only because the runtime supports all four semantic directions.

### 4. Persistent game shell

- Mount the ranch scene once beneath all management surfaces.
- Convert route changes into one primary translucent management window.
- Keep contextual selection as a nonblocking inspector and action dock.
- Gate camera and world input beneath primary windows and blocking modals.
- Close the top surface with Escape and restore focus.
- Prevent duplicate primary windows by using the existing single `route` state.

### 5. HUD and window system

- Add the illustrated ranch identity, resource ribbon, time controls, alerts, quality, audio, and management launcher.
- Keep all functional copy and values as live DOM text.
- Add reusable `GameWindow`, `GameModal`, `GameButton`, `GameTab`, `ResourceBadge`, `StatusChip`, `ProgressBar`, `TooltipFrame`, `ContextActionButton`, and `NotificationFrame` primitives.
- Use nine-slice CSS border-image metadata when approved art exists, and CSS layered frames for fallbacks.

### 6. Responsive and accessible behavior

- Preserve the ranch center and lower-middle area on desktop.
- Use a horizontally scrollable resource ribbon and bottom controls on mobile.
- Convert management windows and inspectors to safe-area-aware bottom sheets.
- Preserve keyboard navigation, visible focus, labeled icon buttons, reduced motion, disabled reasons, and the DOM selection alternative.

### 7. Tests and evidence

- Add deterministic unit tests for direction, stationary direction retention, animation playback, anchors, stage-to-sprite mapping, task-phase clips, resource/gate variants, missing fallbacks, and manifest validation.
- Add React tests proving management overlays do not unmount the scene and blocking surfaces gate input.
- Add V3 Playwright desktop/mobile journeys and screenshots under `.logs/screenshots/v3/`.
- Record measured renderer diagnostics and screenshot-review findings.

## Release gates

1. Run focused V3 unit and scene tests.
2. Run format, lint, strict typecheck, and all unit/integration tests.
3. Run the original `validate` and `validate:v2` gates.
4. Run `assets:report`, V3 asset validation, and `validate:v3`.
5. Run the production build separately.
6. Review desktop and mobile screenshots for grounding, scale, occlusion, overlay weight, clipping, and placeholder disclosure.
7. Report real command results and unresolved art-production limitations.

## Non-goals

- No changes to simulation rules or save schema are required for V3 presentation.
- No candidate image is promoted or described as approved without user approval. The 2026-07-29 promotion is backed by the user's explicit integration instruction and repository-owned provenance.
- No animation event completes a task.
- No renderer-local value becomes authoritative for cash, inventory, condition, ownership, task state, or sale readiness.

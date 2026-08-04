# Cowboy Simulator Project Instructions

## Product contract

- User-facing copy is Spanish. Code, identifiers, comments, tests, and technical documentation are English.
- Local demo mode must remain fully playable without environment variables or network access.
- Simulation and real-ranch data are separate safety domains. Every ranch-owned record carries `dataMode`; all queries and commands require an explicit mode.
- Do not add fake real-ranch records. Never let reset, time advancement, automatic systems, task completion, or sale commands cross data modes.

## Architecture boundaries

- Keep `src/simulation` deterministic and pure. Pass timestamps and seeded randomness explicitly; never call `Math.random()` in simulation code.
- Domain mutations flow through validated commands/services. React components only present state and dispatch actions.
- React Three Fiber renders immutable scene read models and emits interaction intents; it does not own game state.
- Keep scene mapping in `src/scene/adapters`, camera behavior in `src/scene/camera`, renderer-local interpolation in `src/scene/animation`, and DOM HUD/menu code in `src/ui`.
- Never store cash, inventory, metrics, ownership, task progress, worker availability, gate state, structure/equipment condition, sale readiness, or scenario progress in renderer-local state.
- Renderer-local state is limited to camera, hover, selection presentation, animation interpolation, particles, build preview, and debug visibility.
- Repository adapters implement the same explicit-mode contract. Browser APIs stay inside `src/data` or `src/state`.
- Store stable IDs, ISO timestamps, a persisted schema version, immutable financial records, and clamped 0–100 metrics.
- Centralize gameplay constants in `src/domain/config.ts` and Spanish UI copy in `src/i18n/es.ts`.

## V2/V3 scene and asset conventions

- One logical grid cell equals two world units. X increases east, Z increases south, and Y is up.
- Gameplay pivots sit at ground center. Model forward is +Z. Camera rotation is presentation-only and never changes logical coordinates.
- Use stable semantic asset keys from `src/assets/manifest.ts`; do not scatter runtime file paths.
- Authored 3D files ship as GLB/glTF 2.0. Procedural fallback models must be reusable, detailed assemblies rather than raw placeholder primitives.
- Asset names use `category.subject.variant`; animation names use `entity.action` and map to explicit presentation states.
- Reuse geometries/materials, instance repeated props, limit shadow casters, pool effects, and keep quality tiers simulation-neutral.
- The persistent HUD protects the center and lower-middle playfield. Text-heavy menus remain accessible DOM UI and gate camera input while open.
- Audio is optional, local/original, persisted, and never starts audibly before user interaction.
- Do not add remote model, texture, font, icon, or audio dependencies.

## V3 sprite and shell conventions

- Keep the ranch scene mounted beneath management windows. Route changes open one primary DOM overlay; they do not replace or remount the WebGL viewport.
- World sprites use semantic manifest IDs, bottom-center anchors, authoritative entity IDs, and real 3D world coordinates.
- Supported sprite directions are `ne`, `se`, `sw`, and `nw`. Preserve the last direction while stationary and never mirror approved asymmetric art.
- Advance sprite frames inside the renderer loop without broad React state updates. Pause nonessential playback when the game is paused, the tab is hidden, reduced motion is active, or the quality/distance throttle applies.
- Sprite clips and effects are presentation-only. No animation callback may complete a task, consume a resource, change ownership, toggle a gate, or mutate any persisted domain record.
- Load user art only when the V3 manifest record is both `runtime-ready` and `approved`. Candidate, planned, rejected, and superseded files are not production art.
- Missing art resolves through a semantic fallback registry and must be recorded in `.logs/v3-missing-assets.md`.
- Preserve user asset sources and revision history. Optimized runtime copies belong under `public/assets/v3/runtime/`; approved user runtime copies belong under `public/assets/v3/user/`.
- Use live DOM text for all names, values, prices, dates, statuses, labels, and controls. Raster or SVG art may provide frames and decoration only.
- Blocking windows and modals gate camera, raycasting, and world keyboard input. Escape closes the top surface and focus returns to the launcher that opened it.
- Desktop and mobile layouts preserve substantial ranch visibility. Mobile uses safe-area-aware bottom sheets and no permanent sidebar.

## V3.1 full-screen and environment conventions

- The ranch viewport occupies `100vw × 100dvh` beneath all UI. No header, footer, navigation rail, or mobile navigation may reserve page-layout space.
- HUD roots are pointer-transparent; only individual clusters and controls receive pointer input.
- Phone gameplay is landscape-only. Portrait displays an accessible input-gating rotate-device surface while preserving the mounted scene and authoritative store.
- Landscape phone and tablet UI uses floating clusters, compact side windows, and short contextual trays rather than portrait bottom navigation or tall bottom sheets.
- Primary management windows are nonblocking unless the operation is explicitly modal; world interaction remains available outside nonblocking window bounds.
- Parcel, path, worn-ground, mud, decal, and contact-shadow treatments are renderer-only. They must never change ownership, adjacency, collision, pathfinding, build validity, or persistence.
- Normal terrain hides heavy parcel borders. Hover, selection, purchase, debug, and build modes may reveal thematic state outlines.
- V3.1 UI and environment gaps are reported separately in `.logs/v3-ui-missing-assets.md` and `.logs/v3-environment-missing-assets.md`.

## V3.2 responsive HUD conventions

- Resolve HUD composition through `HudDensity`, using viewport dimensions and aspect ratio rather than user-agent detection. Supported profiles are `desktop-spacious`, `desktop-compact`, `tablet-landscape`, `phone-landscape-wide`, and `phone-landscape-compact`.
- Treat the center and lower-middle ranch as protected playfield. Secondary resources, system controls, filters, and contextual actions must collapse before clusters can overlap.
- Phone landscape persistently shows only compact identity/time/mode, four primary resources, compact time/alerts/system access, and one management launcher. Diesel, gasoline, sound, quality, and settings use disclosure surfaces.
- The isometric camera stays at the sprite-supported presentation angle. Do not expose quarter-turn camera controls unless a future approved asset contract supplies every required direction.
- A standard phone management window is 42–48% wide and defaults compact; deliberate expanded roster/detail workflows may use 55–65%. Inspector and management window presentation are mutually exclusive.
- V3.2 layout checks measure on responsive-state changes, never in the render loop. Development diagnostics may outline safe areas and report critical collisions; production uses deterministic profile fallbacks.
- Responsive UI assets keep stable semantic slots and live DOM text. Targeted gaps belong in `.logs/v3-ui-missing-assets.md`, grouped by surface and breakpoint need.

## Commands

- `npm run dev`: local development server.
- `npm run build`: production Cloudflare-compatible build.
- `npm run start`: production preview.
- `npm run lint`: ESLint.
- `npm run typecheck`: strict TypeScript validation.
- `npm run test`: Vitest unit and integration suite.
- `npm run test:watch`: Vitest watch mode.
- `npm run test:e2e`: Playwright smoke and responsive checks.
- `npm run test:e2e:v2`: V2 desktop/mobile playtest and screenshot gate.
- `npm run test:e2e:v3`: V3 desktop/mobile overlay, sprite, and screenshot gate.
- `npm run test:e2e:v3.1`: V3.1 full-screen desktop, landscape-mobile, portrait-gate, and environment screenshot gate.
- `npm run test:e2e:v3.2`: V3.2 density, overlap, disclosure, overlay, build-tray, and responsive screenshot gate.
- `npm run layout:report`: validate the latest V3.2 measured layout report.
- `npm run assets:generate`: deterministically generate local V2 and V3 runtime assets.
- `npm run assets:optimize`: optimize generated assets without changing semantic keys.
- `npm run assets:validate`: verify the complete asset manifest and local outputs.
- `npm run assets:report`: generate the V3 asset audit and exact missing-asset report.
- `npm run performance:report:v3`: combine the latest desktop/mobile V3 frame-timing samples.
- `npm run format`: Prettier write.
- `npm run format:check`: Prettier check.
- `npm run validate`: noninteractive format, lint, typecheck, unit/integration, production build, and Playwright gate.
- `npm run validate:v2`: original gate plus V2 assets, integration tests, browser flows, screenshots, and production build.
- `npm run validate:v3`: V3 assets, focused tests, desktop/mobile flows, screenshots, and production build.
- `npm run validate:v3.1`: V3.1 assets, full-screen shell tests, landscape/portrait flows, screenshots, and production build.
- `npm run validate:v3.2`: V3.2 asset, unit, responsive Playwright, layout-report, performance, and production release gate.

## Testing expectations

- Add or update deterministic tests for every simulation rule.
- Prove data-mode isolation for time advancement, reset, task completion, and animal sales.
- Cover worker/equipment reservation, resource transfer, six-hour consumption, shortages, birth, sale history, adjacent land purchase, building validation, and save import/export.
- Browser tests must exercise the primary gameplay flow at desktop and mobile sizes and assert that primary routes render without console errors.
- V2 tests must prove scene adapters are immutable, interpolation cannot mutate domain coordinates, animation cannot complete tasks, mode changes clear incompatible selection, build confirmation stays authoritative, imports rebuild scene read models, and camera rotation preserves logical coordinates.
- V3 tests must additionally prove direction selection, stationary facing, stable anchors, stage/sex sprite selection, task-phase clips, state-driven structure variants, scene persistence under overlays, modal input gating, fallback resolution, and V3 manifest validity.
- V3.1 tests must prove the scene remains mounted across overlays and orientation changes, landscape HUD does not reserve viewport space, portrait gates input, nonblocking window regions preserve world input, and terrain presentation remains renderer-only.
- V3.2 tests must cover every required viewport, critical-cluster bounds, four-resource phone disclosure, overlay compact/expanded widths, inspector/window exclusivity, contextual overflow, compact build mode, absent unsupported camera rotation, safe areas, and the unchanged mounted ranch scene.
- Because V2 uses WebGL, capture and review the required desktop/mobile screenshots; DOM assertions alone are insufficient.
- Run the smallest relevant deterministic or scene test first, then `npm run validate` and `npm run validate:v2` before release.
- Never report a command as passing unless it was run successfully.

## Change discipline

- Preserve user-authored work and unrelated changes.
- Do not commit credentials, generated local saves, browser profiles, or service-role secrets.
- Avoid incomplete controls, placeholder business logic, TODO/FIXME markers, or dead routes.
- After gameplay changes, run the smallest relevant test first, then the full validation gate before release.

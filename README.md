# Cowboy Simulator

Cowboy Simulator is a Spanish-language ranch-management strategy game for the browser. V3.2 presents the ranch as an illustrated 2.5D React Three Fiber world with directional world-space sprites, a fixed orthographic isometric camera, a true full-viewport ranch, and five explicit responsive HUD density profiles. Secondary resources, system controls, filters, and actions disclose contextually rather than crowding the playfield. Phone gameplay is landscape-only; portrait orientation displays an accessible rotate-device gate without unmounting the ranch or resetting the authoritative store. It preserves the V1 deterministic mechanics, V2 coordinates and pathfinding, the guided **Primeros 30 días** scenario, local-first saves, and the optional Supabase cloud path.

The first launch includes Rancho La Frontera, a 12 × 10 parcel map, twelve individually tracked cattle, two corrals, four gates, ranch facilities, two workers, a tractor, a pickup, stocked resources, operational alerts, queued tasks, financial history, and a pregnant cow due within the first few simulation days.

## Run locally

Requirements:

- Node.js 22.13 or newer
- npm

```bash
npm install
npm run dev
```

Open the local URL printed by the development server, normally [http://localhost:3000](http://localhost:3000).

No environment variables are required. Without Supabase credentials, the game starts in local demo mode and persists a schema-versioned save in browser storage.

For a production build:

```bash
npm run build
npm run start
```

The production preview runs the compiled Cloudflare Worker and its static asset bundle at `http://localhost:3000`.

## Gameplay

The operating loop is:

1. Review the capataz alerts, cattle condition, supplies, and cash.
2. Select cattle, facilities, gates, workers, equipment, or parcels in the ranch or through the keyboard-accessible quick-selection list.
3. Create and assign tasks to one available worker.
4. Advance time at 1×, 4×, or 12×.
5. Refill feeders and troughs, move or treat cattle, maintain equipment, buy resources, sell animals, purchase adjacent land, and construct improvements.
6. Complete the First 30 Days objectives while keeping cash positive, herd health at or above 70, water under control, one optimal-window sale completed, and at least one ranch improvement finished.

At 1×, one real second equals ten simulation minutes. Cattle consume from their assigned feeder and trough every six simulation hours. Daily systems process health, weight, body condition, reproduction, wages, valuation, alerts, and scenario progress.

### 2.5D ranch controls

- Drag to pan, use the wheel or pinch to zoom, and use the explicit buttons to choose one of the four supported isometric directions or recenter.
- Select world entities to open the inspector and contextual action dock.
- Choose **Construir** to preview a validated world-space footprint and illustrated ghost, rotate it, and confirm or cancel the authoritative command.
- Management views open as custom-framed overlays without unmounting the ranch scene.
- Mobile uses the same canonical scene with bottom sheets, a collapsed launcher, safe-area spacing, and touch-sized controls.
- **Configuración** provides Auto/High/Medium/Low visual tiers and persisted, opt-in local audio controls.

All fonts, SVG sprite atlases, illustrated fallbacks, procedural models, effects, and WAV files required by the local demo ship in the repository. The game neither autoplays audio nor requests runtime art or fonts from a remote service.

## Data safety

Every ranch-owned domain record carries `dataMode: "simulation" | "real"`.

- Simulation mode enables seeded demo data, automatic time, deterministic systems, and safe reset.
- Real-data mode disables automatic ticks and never seeds fictitious ranch records.
- Queries and commands require an explicit mode.
- Reset, time advancement, task completion, and animal sales are covered by automated isolation tests proving they do not mutate real-mode records.

The settings screen makes the active mode persistent and obvious. Imported local saves are deeply validated with strict Zod schemas—including nested entities, metrics, histories, and settings—before they replace the active state.

## Supabase setup

The local game remains fully usable if these steps are skipped.

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Add the project URL and public anon key:

   ```dotenv
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
   ```

4. Apply [the initial migration](supabase/migrations/202607240001_initial_schema.sql) with the Supabase CLI or SQL editor:

   ```bash
   supabase db push
   ```

5. Enable email authentication in Supabase. The settings screen then exposes a magic-link sign-in form.
6. Follow the magic link, return to **Configuración**, and choose **Usar Supabase**. The app finds or creates the authenticated owner’s mode-specific ranch and saves the validated session snapshot under owner-only RLS. **Usar almacenamiento local** switches back without deleting either copy.

The migration creates relational tables for ranches, parcels, corrals, gates, structures, animals, resources, workers, equipment, tasks, financial transactions, alerts, simulation state, and scenario progress. It adds indexes, foreign keys, timestamps, strict `data_mode` values, and row-level-security policies that restrict authenticated users to ranches they own.

To run the optional simulation-only seed script, set the target auth user before executing `supabase/seed.sql`:

```sql
alter database postgres
set app.seed_owner_id = 'YOUR-AUTH-USER-UUID';
```

Never add a service-role key to a browser environment. Only the public anon key belongs in `NEXT_PUBLIC_*` configuration.

## Architecture

- `src/domain/` — entities, shared types, validation, and centralized balance constants.
- `src/simulation/` — deterministic pure simulation systems, seeded PRNG, task services, finance, alerts, scenario logic, and A* pathfinding.
- `src/scene/` — React Three Fiber scene composition, pure read-model adapters, camera, navigation, world-space sprite/facade rendering, presentation-only animation, and effects.
- `src/ui/` — manifest-driven game windows, buttons, tabs, badges, tooltips, progress, and notification primitives.
- `src/assets/` — stable semantic manifests, preferred-user-asset loader, atlas metadata, validators, and explicit illustrated fallbacks.
- `src/state/` — Zustand session orchestration and UI-facing actions.
- `src/data/` — seed data, schema-versioned local repository, Supabase client/repository, and import/export.
- `src/components/` — persistent responsive Spanish application shell and feature views.
- `supabase/` — PostgreSQL migration, indexes, foreign keys, RLS policies, and seed SQL.
- `scripts/assets/` — deterministic local asset generation, optimization, and manifest validation.
- `tests/` — unit, integration, persistence, isolation, scene-adapter, desktop, and mobile browser coverage.

React components do not own ranch business rules. React Three Fiber renders an immutable projection of canonical state and only emits interaction intents; it never completes tasks or mutates the simulation. The simulation engine receives state, elapsed time, mode, timestamp, and seed explicitly and never calls `Math.random()`.

## V3 asset pipeline

The supplied V3 handoff contains 502 canonical records. Ten explicitly approved, production-usable ChatGPT Work assets are integrated through a deterministic copy pipeline: the ranch crest, primary nine-slice window frame, two neutral worker sprites, and six neutral cattle sprites. Their repository-owned approval, runtime paths, anchors, coverage, and source provenance are declared in `public/assets/v3/user/V3_RUNTIME_INDEX.json`.

Neutral seeds cover idle presentation only. Directional action strips and 487 other planned art records have not been produced, so compatible generated atlases and facades remain active for those exact gaps. V3.2 declares 54 finalized responsive UI presentation slots and 21 renderer-only environment slots; all have local compatible fallbacks, while their exact approved-art gaps are isolated in `.logs/v3-ui-missing-assets.md` and `.logs/v3-environment-missing-assets.md`. Runtime fallbacks are generated under `public/assets/v3/runtime/`; source artwork is never overwritten. See [V3_ASSET_INTEGRATION.md](V3_ASSET_INTEGRATION.md), [V3_IMPLEMENTATION_PLAN.md](V3_IMPLEMENTATION_PLAN.md), [V3.1 asset integration](docs/V3_ASSET_INTEGRATION.md), [responsive HUD specification](docs/V3_2_RESPONSIVE_HUD_SPEC.md), [overlay behavior](docs/V3_2_OVERLAY_BEHAVIOR.md), [UI slot specification](docs/V3_UI_SLOT_SPEC.md), [environment specification](docs/V3_ENVIRONMENT_SPEC.md), `.logs/v3-asset-report.json`, and `.logs/v3-missing-assets.md`.

The procedural ranch art, SVG atlases, sound effects, ambience, and asset scripts are original project work. The in-world Inter font is bundled through Fontsource and distributed under the SIL Open Font License 1.1. See [ASSET_CATALOG.md](ASSET_CATALOG.md) for the V2 catalog and coordinate conventions.

## Commands

```bash
npm run dev          # local development server
npm run build        # production build
npm run start        # production preview
npm run lint         # ESLint
npm run typecheck    # strict TypeScript
npm run test         # Vitest unit and integration tests
npm run test:watch   # Vitest watch mode
npm run test:e2e     # Playwright desktop/mobile smoke tests
npm run test:e2e:v2  # V2 visual acceptance journeys
npm run test:e2e:v3  # V3 desktop/mobile visual acceptance journeys
npm run test:e2e:v3.1 # V3.1 full-screen landscape and orientation journeys
npm run test:e2e:v3.2 # V3.2 responsive density, overlap, and disclosure journeys
npm run layout:report # validate measured V3.2 slot bounds and collisions
npm run assets:generate
npm run assets:optimize
npm run assets:validate
npm run assets:report # refresh V3 asset and missing-asset reports
npm run format       # apply Prettier
npm run format:check # verify formatting
npm run validate     # full noninteractive quality gate
npm run validate:v2  # assets plus the complete V2 gate
npm run validate:v3  # V3 assets, tests, screenshots, and production build
npm run validate:v3.1 # V3.1 assets, shell, environment, browser, and build gate
npm run validate:v3.2 # V3.2 assets, responsive browser matrix, layout report, and build
```

Playwright uses the locally installed Google Chrome channel and writes its QA artifacts under `.logs/`. V3 evidence is written under `.logs/screenshots/v3/`; V3.1 evidence is written under `.logs/screenshots/v3.1/`; V3.2 evidence is written under `.logs/screenshots/v3.2/`, with measured bounds in `.logs/v3-2-layout-report.json`. The performance sample is written to `.logs/v3-performance.json`.

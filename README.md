# Cowboy Simulator

Cowboy Simulator is a Spanish-language ranch-management strategy game for the browser. V2 presents the ranch as a polished React Three Fiber isometric diorama while preserving the deterministic simulation, the guided **Primeros 30 días** scenario, local-first saves, and the optional Supabase cloud path.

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

The production preview runs the compiled Cloudflare Worker and its static asset
bundle at `http://localhost:3000`.

## Gameplay

The operating loop is:

1. Review the capataz alerts, cattle condition, supplies, and cash.
2. Select cattle, facilities, gates, workers, equipment, or parcels in the 3D ranch or through the keyboard-accessible quick-selection list.
3. Create and assign tasks to one available worker.
4. Advance time at 1×, 4×, or 12×.
5. Refill feeders and troughs, move or treat cattle, maintain equipment, buy resources, sell animals, purchase adjacent land, and construct improvements.
6. Complete the First 30 Days objectives while keeping cash positive, herd health at or above 70, water under control, one optimal-window sale completed, and at least one ranch improvement finished.

At 1×, one real second equals ten simulation minutes. Cattle consume from their assigned feeder and trough every six simulation hours. Daily systems process health, weight, body condition, reproduction, wages, valuation, alerts, and scenario progress.

### Diorama controls

- Drag to pan, use the wheel or pinch to zoom, and use the explicit buttons to rotate in 90° steps or recenter.
- Select world entities to open the inspector and contextual action dock.
- Choose **Construir** to preview a validated 3D footprint, rotate it, and confirm or cancel the command.
- Mobile uses the same canonical scene with a bottom inspector, compact navigation, and touch-sized controls.
- **Configuración** provides Auto/High/Medium/Low visual tiers and persisted, opt-in local audio controls.

All fonts, SVGs, procedural models, effects, and WAV files required by the local demo ship in the repository. The game neither autoplays audio nor requests runtime art or fonts from a remote service.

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
- `src/scene/` — React Three Fiber scene composition, pure read-model adapters, camera, navigation, procedural entities, presentation-only animation, and effects.
- `src/assets/` — stable semantic asset manifest and runtime metadata.
- `src/state/` — Zustand session orchestration and UI-facing actions.
- `src/data/` — seed data, schema-versioned local repository, Supabase client/repository, and import/export.
- `src/components/` — responsive Spanish application shell and all feature views.
- `supabase/` — PostgreSQL migration, indexes, foreign keys, RLS policies, and seed SQL.
- `scripts/assets/` — deterministic local asset generation, optimization, and manifest validation.
- `tests/` — unit, integration, persistence, isolation, scene-adapter, desktop, and mobile browser coverage.

React components do not own ranch business rules. React Three Fiber renders an immutable projection of canonical state and only emits interaction intents; it never completes tasks or mutates the simulation. The simulation engine receives state, elapsed time, mode, timestamp, and seed explicitly and never calls `Math.random()`.

## Asset source and license

The procedural ranch art, SVG atlas, sound effects, ambience, and asset scripts are original project work. The in-world Inter font is bundled through Fontsource and distributed under the SIL Open Font License 1.1. See [ASSET_CATALOG.md](ASSET_CATALOG.md) for the manifest, coordinate conventions, pivots, collision proxies, animation coverage, and runtime status.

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
npm run assets:generate
npm run assets:optimize
npm run assets:validate
npm run format       # apply Prettier
npm run format:check # verify formatting
npm run validate     # full noninteractive quality gate
npm run validate:v2  # assets plus the complete V2 gate
```

Playwright uses the locally installed Google Chrome channel and writes its QA artifacts under `.logs/`. The committed screenshots in `.logs/screenshots/` document the first playable frame, selection, worker and cattle movement, valid and invalid building, management, evening lighting, real-data safety state, and mobile layouts.

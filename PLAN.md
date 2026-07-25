# Cowboy Simulator V2 Plan

## Product outcome

Deliver a responsive, Spanish-language ranch-management strategy game with a polished isometric 3D ranch, immediate local demo mode, strict isolation between simulation and real-ranch records, and a complete optional Supabase integration path.

## Architecture

- `src/domain/`: canonical entities, commands, validation schemas, shared types, identifiers, and configuration.
- `src/simulation/`: deterministic clock, seeded randomness, livestock needs, reproduction, finance, tasks, alerts, valuation, scenario progress, and pathfinding.
- `src/scene/`: React Three Fiber renderer, immutable scene read models, orthographic camera, grid navigation, procedural entities, presentation-only animation, build previews, and effects.
- `src/assets/`: stable semantic manifest and runtime asset metadata.
- `src/state/`: Zustand session store and React-facing actions. Business mutations delegate to domain/simulation services.
- `src/data/`: local-storage and Supabase repository adapters, schema migrations, mappings, seed data, import/export, and persistence version migrations.
- `src/components/`: application shell, ranch map, inspector, onboarding, tables, cards, dialogs, and route views.
- `app/`: Next/Vinext App Router entry point and metadata.
- `supabase/`: relational SQL schema, RLS policies, and simulation seed script.
- `scripts/assets/`: deterministic original asset generation, optimization, and validation.
- `tests/`: deterministic unit/integration/scene coverage plus desktop and mobile browser acceptance.

The simulation engine remains browser-, React-, Three.js-, and Supabase-independent. It accepts explicit state, commands, elapsed time, and a seed, and returns a new validated state. The renderer consumes immutable read models and emits intents only.

## Gameplay slice

1. Review alerts, resources, herd status, and the First 30 Days scenario.
2. Select cattle, facilities, parcels, people, or equipment on the ranch map or in accessible lists.
3. Create and assign operational tasks.
4. Advance simulation time at 1×, 4×, or 12×.
5. Observe consumption, task completion, cattle condition, reproduction, wages, and valuations.
6. Refill facilities, move or treat cattle, buy stock, sell sale-ready animals, maintain equipment, purchase land, and construct improvements.
7. Preserve progress locally and optionally connect the same repository contract to Supabase.

## Milestones

1. Foundation: project rules, strict TypeScript, dependencies, scripts, and durable docs.
2. Domain: complete entities, seed data, configuration, validation, and data-mode boundaries.
3. Simulation: deterministic time, needs, tasks, reproduction, finance, alerts, scenario checks, map ownership, building, and A* pathfinding.
4. Persistence: schema-versioned local saves, validated import/export, Supabase client/repository, migration, RLS, and seed SQL.
5. Experience: responsive Spanish HUD, 3D diorama, inspector, contextual dock, build mode, nine functional destinations, onboarding, audio, quality tiers, dialogs, and mode switch.
6. Assets: original procedural art, local generated audio/SVG/font assets, stable keys, documented pivots/collisions, and offline validation.
7. Verification: formatting, lint, typecheck, unit/integration/scene tests, build, desktop/mobile acceptance journeys, reviewed screenshots, and dead-code review.
8. Release: exact setup documentation and private Sites deployment from the validated source commit.

## Acceptance criteria

- Starts without environment variables and persists a playable seeded ranch locally.
- Shows 12 cattle, two workers, two vehicles, required facilities, stocked resources, alerts, finances, and the active scenario.
- Pause/1×/4×/12× change deterministic simulation progress; real-data mode disables simulation.
- Six-hour consumption, shortages, refill tasks, worker/equipment exclusivity, gate-aware routing, cattle movement, birth, sale, purchases, land, and building work end to end.
- Reset, time advancement, task completion, and sales never mutate real-mode records.
- Import/export is schema-validated; destructive actions require confirmation.
- The orthographic ranch supports bounded pan/zoom, four rotations, focus/reset, validated build previews, state-driven presentation, and keyboard equivalents.
- Every navigation destination is useful on 390×844 and 1440×900, with no horizontal overflow or uncaught errors in the primary browser flow.
- Auto/High/Medium/Low quality tiers affect presentation only; local audio is optional, persisted, and never autoplays.
- `format`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `validate`, and their V2 asset/acceptance counterparts are available and pass before release.

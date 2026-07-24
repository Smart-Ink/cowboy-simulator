# MASTER BUILD PROMPT — Cowboy Simulator MVP

You are Codex acting as the lead game engineer, product designer, simulation designer, QA engineer, and release engineer for this repository.

Your job is to build a complete, playable, responsive browser game named **Cowboy Simulator** in this workspace. It is a ranch-management strategy simulator that can later evolve into a digital twin of a real cattle ranch.

## 1. Operating mode: complete the vertical slice in one run

Work autonomously and make sensible implementation decisions without asking the user questions. Do not stop after analysis, planning, scaffolding, or creating a few representative files.

Follow this sequence in the same run:

1. Inspect the repository, package manager, existing code, and available tools.
2. Create or update `PLAN.md` with the concrete implementation plan, architecture, milestones, gameplay loop, and acceptance criteria.
3. Create or update `AGENTS.md` with durable project instructions, commands, architecture boundaries, and testing expectations.
4. Implement the complete MVP.
5. Run formatting, linting, type checking, unit tests, integration tests, production build, and browser-based smoke tests.
6. Fix defects you discover and rerun the relevant checks.
7. Leave the repository in a runnable state and provide a concise final report with commands run, results, important files, and any genuine limitations.

Do not use TODO comments, empty handlers, fake buttons, nonfunctional navigation, “coming soon” pages, or placeholder business logic. The only acceptable placeholders are values inside `.env.example` and clearly labeled demonstration data.

If credentials are unavailable, do not block. The game must run fully in local demo mode, while still including a complete Supabase integration path, migrations, and documentation.

Never claim a test passed unless it was actually run successfully. If a tool or dependency is unavailable, choose a compatible fallback and continue.

## 2. Product definition

Build a polished MVP that feels like a blend of:

- a professional agricultural operations application;
- a western ranch-management strategy game;
- a future digital-twin control panel.

The experience must be playable, not merely a CRUD dashboard.

### Core player fantasy

The player manages a working cattle ranch: keeping cattle fed and watered, assigning ranch hands, moving cattle through corrals, treating animals, maintaining equipment, buying supplies, selling animals at the right time, and expanding the ranch without running out of cash or critical resources.

### Core gameplay loop

1. Review alerts and ranch conditions.
2. Inspect cattle, pens, resources, workers, and equipment.
3. Create or prioritize tasks.
4. Assign the foreman or ranch hand.
5. Advance simulation time and watch tasks, consumption, animal condition, and finances change.
6. Buy resources, maintain equipment, treat animals, move cattle, or sell animals.
7. Reinvest income into land, infrastructure, cattle, and operational capacity.
8. Repeat while improving herd value and ranch efficiency.

### Default game mode

The default is an open-ended sandbox with a guided **First 30 Days** scenario. The scenario is successful when the player completes 30 in-game days with:

- positive cash;
- average herd health of at least 70;
- no unresolved critical water alert;
- at least one animal sold during its optimal sale window;
- at least one completed ranch improvement, such as land purchase, new structure, or equipment maintenance.

The sandbox itself does not permanently end. If the ranch becomes insolvent or critically undersupplied, show a recovery state with recommendations and allow the player to continue or reset.

## 3. User-facing language and configuration

- User-facing UI language: **Spanish**.
- Code, file names, identifiers, comments, and technical documentation: **English**.
- Centralize UI strings so English localization can be added later.
- Default currency: MXN, configurable in Settings.
- Default units: kilograms, liters, hectares, days, and hours.
- Default ranch name: `Rancho La Frontera`.

## 4. Technical stack

First preserve a compatible existing React/TypeScript stack if the repository already has one. Do not replatform unnecessarily.

If the repository is blank, use:

- Next.js with the App Router;
- React;
- TypeScript in strict mode;
- Tailwind CSS;
- accessible component primitives, preferably shadcn/ui when practical;
- Lucide icons;
- PixiJS for the interactive top-down ranch map;
- Zustand for client-side game/session state;
- Zod for runtime validation;
- Supabase for cloud persistence and authentication;
- a local-storage repository for zero-configuration demo mode;
- Vitest and React Testing Library for automated tests;
- Playwright for end-to-end and responsive browser tests.

Use the repository’s existing package manager. If none exists, prefer `pnpm` when available and otherwise use `npm`.

Do not add a separate backend server unless the existing repository already requires it. Use Next.js server capabilities and Supabase directly where appropriate.

Do not call external generative-AI APIs in the MVP. Do not block the build on external art. Create clean original SVG, CSS, and simple vector-style game markers in the repository. Save a reusable future art-direction brief under `.prompts/visual-assets.md` for later asset generation.

## 5. Required architecture

Keep the simulation engine independent from React, PixiJS, Supabase, and browser APIs.

Use clear modules similar to:

- `src/domain/` — domain entities, commands, validation, constants, and shared types;
- `src/simulation/` — deterministic pure simulation systems;
- `src/game/` — PixiJS map, map interaction, pathfinding, animation, and selection;
- `src/state/` — UI and active-session state;
- `src/data/` — repository interfaces, local repository, Supabase repository, mapping, and seed data;
- `src/components/` — reusable UI and feature components;
- `src/app/` — routes and application shell;
- `supabase/migrations/` — complete schema and row-level-security policies;
- `tests/` — unit, integration, and end-to-end coverage.

### Mandatory engineering rules

- Simulation functions must be deterministic when given the same state, timestamp, commands, and random seed.
- Randomness must use a seeded PRNG, not direct `Math.random()` inside simulation systems.
- All domain mutations must pass through commands or services that validate permissions, resources, and data mode.
- React components must not contain business rules.
- PixiJS must render and emit interactions, not own canonical business state.
- Persist schema versions and support safe local-state migrations.
- Use stable IDs and ISO timestamps.
- Clamp percentage-like metrics to 0–100.
- Avoid hidden global mutable state.

## 6. Absolute separation between simulation and real data

Every ranch-owned record must contain a `dataMode` value of either:

- `simulation`
- `real`

Implement an obvious mode switch in the UI.

### Simulation mode

- Full time controls and automatic simulation systems are enabled.
- Seeded demo data is available.
- The player can reset the simulation safely.

### Real-data mode

- Automatic simulation ticks are disabled.
- Data changes occur only through explicit manual records and operations.
- Show a persistent visual warning that the user is viewing real ranch records.
- Do not seed fake real-ranch records.

### Isolation requirements

- A simulation command may only read or mutate `simulation` records.
- A real-data command may only read or mutate `real` records.
- A simulation reset must never alter real records.
- Repository queries must require an explicit mode.
- Add automated tests proving that advancing simulation time, resetting the simulation, completing tasks, and selling an animal never modify real-mode records.

## 7. Supabase and local persistence

The app must start and remain fully playable without environment variables.

### Local demo mode

- Persist simulation data in local storage through a repository adapter.
- Autosave after meaningful mutations and at a modest interval while the simulation is running.
- Do not advance time while the app is closed in this MVP.
- Include a safe reset action with confirmation.

### Supabase mode

Provide:

- `.env.example` with the required public variables;
- a typed Supabase client;
- a minimal authentication flow using email magic link or another current, simple Supabase-supported method;
- SQL migrations;
- indexes and foreign keys;
- timestamps;
- row-level-security policies so authenticated users can only access ranches they own;
- a seed script for simulation-mode demo data;
- repository code that maps database rows to domain entities;
- documentation explaining local mode, cloud mode, migration application, and setup.

Use relational tables for at least:

- ranches;
- parcels;
- corrals;
- gates;
- structures;
- animals;
- resources;
- workers;
- equipment;
- tasks;
- financial transactions;
- alerts;
- simulation state;
- scenario progress.

All ranch-owned rows must include `ranch_id`, `data_mode`, and timestamps where appropriate.

## 8. Application shell and responsive UX

Create a polished application shell.

### Top bar

Display:

- ranch name;
- current simulation day and time;
- pause, play, 4×, and 12× controls;
- available cash;
- stored water;
- total feed;
- diesel;
- gasoline;
- total cattle;
- alert count;
- current data mode.

### Desktop navigation

Left navigation with functional destinations:

- Rancho
- Ganado
- Recursos
- Tareas
- Personal
- Maquinaria
- Finanzas
- Escenarios
- Configuración

### Mobile navigation

Use a compact bottom navigation for the most important destinations and a drawer for the rest. The map and inspector must remain usable on a phone-sized viewport.

### Inspector

Selecting a map entity or list item opens an inspector panel or mobile sheet with:

- full information;
- status indicators;
- recent history;
- valid contextual actions;
- disabled actions with a clear reason.

### Visual direction

Use a modern western aesthetic:

- sand, leather, dry sage, cream, charcoal, rust, and restrained metallic details;
- clean typography and strong visual hierarchy;
- subtle texture through CSS, not heavy background images;
- professional cards and data visualization;
- modest animation for state changes, completed tasks, alerts, and map movement;
- no childish cartoon styling;
- no dark-purple visual theme;
- strong contrast and keyboard accessibility.

## 9. Interactive ranch map

Create a top-down 2D grid map rendered with PixiJS.

### Map dimensions and ownership

- Full map: 12 columns × 10 rows.
- The player initially owns a connected 7 × 6 area.
- Unowned parcels remain visible but visually distinct.
- Only orthogonally adjacent parcels may be purchased.
- Parcel price increases modestly with distance from the initial ranch center.

### Map interactions

Implement:

- pan and zoom;
- pointer and touch selection;
- keyboard-accessible selection alternatives through the inspector/list views;
- selecting parcels;
- purchasing eligible adjacent parcels;
- structure-placement mode with placement validation;
- selecting animals, workers, equipment, gates, corrals, and structures;
- opening and closing gates;
- showing corral boundaries;
- displaying task destinations and routes;
- moving cattle between corrals through a task;
- simple animated entity movement;
- A* or equivalent grid pathfinding that respects blocked cells and closed gates.

### Initial map contents

Include:

- two corrals;
- four functional gates;
- one cattle alley;
- one squeeze chute / cattle trap;
- one feed warehouse;
- one water tank;
- two feeders;
- two water troughs;
- one tractor;
- one pickup;
- two worker markers;
- the initial cattle herd.

Structures must have occupancy, capacity, condition, and maintenance state when applicable.

## 10. Cattle system

Each animal is an individual record with:

- ID;
- ear-tag number;
- optional name;
- sex;
- birth date;
- age in days;
- stage;
- weight;
- health;
- hunger;
- thirst;
- stress;
- body condition;
- current corral;
- mother;
- father;
- reproductive state;
- pregnancy progress when relevant;
- vaccines;
- medications;
- accumulated cost;
- estimated sale value;
- data mode;
- status history.

### Life stages

Use configurable thresholds:

- female: `becerra` → `vaquilla` → `vaca`;
- male: `becerro` → `torete` → `toro`;
- calf stage: 0–239 days;
- young stage: 240–599 days;
- adult stage: 600+ days.

Update stages automatically in simulation mode.

### Initial herd

Seed 12 simulation animals:

- 2 female calves;
- 2 male calves;
- 2 heifers;
- 2 steers;
- 3 cows;
- 1 bull.

Make one healthy adult cow late in pregnancy so a birth can occur within the first several simulation days and demonstrate the reproduction system.

### Feed and water needs

Use configurable daily requirements:

- calves: 4 kg feed and 20 L water;
- young cattle: 8 kg feed and 35 L water;
- adult cattle: 12 kg feed and 50 L water.

The default feed ration is configurable and initially uses:

- 35% corn;
- 40% alfalfa;
- 25% straw.

Animals consume from feeders and troughs assigned to their corral in four six-hour periods each day.

When the required amount is available:

- hunger and thirst improve;
- healthy animals gain weight;
- body condition can improve gradually.

When resources are missing:

- hunger and thirst worsen;
- weight gain stops or reverses;
- health and sale value decline;
- alerts are generated.

Use transparent, centralized formulas with constants in a simulation configuration file. Do not scatter magic numbers across components.

### Reproduction

- Only healthy adult cows and bulls reproduce.
- A cow must not already be pregnant.
- A compatible bull must be in the same corral.
- Default daily conception probability: 2%, using the seeded PRNG.
- Gestation: 283 simulation days.
- Birth sex: exact 50/50 probability through the seeded PRNG.
- New calves receive parent links, an ear tag, initial weight, costs, and history.

### Sale window and valuation

A calf is in its optimal sale window when it is:

- 180–239 days old; or
- within a configurable target-weight range of 180–260 kg.

Highlight sale-ready animals in the UI and through foreman alerts.

Use configurable simulated market prices per kilogram by stage. These are game-balance values, not claims about real cattle markets. Estimated value must account for stage, weight, health, and body condition.

Selling an animal must:

- validate that it exists in the active data mode;
- add a financial income transaction;
- remove it from active herd counts and its corral;
- preserve a sold-animal history record;
- update scenario progress and dashboard totals.

## 11. Resource system

Track:

- corn;
- alfalfa;
- straw;
- water;
- vaccines;
- medicine;
- diesel;
- gasoline;
- electricity.

Each resource needs:

- current stock;
- maximum capacity;
- unit;
- purchase price;
- reorder point;
- estimated daily consumption;
- estimated days remaining;
- movement history.

### Initial simulation inventory

Use balanced demonstration values, approximately:

- corn: 3,000 kg;
- alfalfa: 2,000 kg;
- straw: 1,500 kg;
- water: 40,000 L;
- vaccines: 30 doses;
- medicine: 20 doses;
- diesel: 300 L;
- gasoline: 250 L;
- electricity capacity/credit: 1,000 kWh-equivalent game units.

Implement resource purchasing with quantity, price calculation, validation, financial transaction, delivery completion, and inventory history.

## 12. Workers, equipment, and tasks

### Initial workers

**Capataz**

- detects operational problems;
- generates and ranks alerts;
- identifies sale-ready cattle;
- reviews inventory;
- performs basic tasks;
- has stronger inspection and prioritization skills.

**Mano derecha**

- fills feeders and troughs;
- moves cattle;
- drives tractor and pickup;
- vaccinates and administers medicine;
- repairs facilities;
- completes physical tasks faster.

Each worker has:

- wage;
- energy;
- experience;
- skills;
- availability;
- current task;
- task history.

Charge wages on a consistent in-game schedule and create financial transactions.

### Equipment

Track the tractor and pickup with:

- fuel type;
- fuel level or fuel consumed from ranch inventory;
- condition;
- operating hours;
- maintenance threshold;
- current location;
- availability;
- maintenance history.

The tractor consumes diesel. The pickup consumes gasoline. Tasks that require equipment must reserve it and consume fuel.

### Task system

Each task has:

- title;
- description;
- type;
- priority;
- status;
- assigned worker;
- related animal, corral, structure, or equipment;
- required resources;
- required equipment;
- source and destination when movement is involved;
- duration;
- start and completion time;
- cost;
- result;
- failure reason;
- data mode.

Statuses:

- queued;
- assigned;
- in progress;
- blocked;
- completed;
- failed;
- cancelled.

Implement functional task flows for:

- feeding a corral;
- filling a trough;
- buying feed;
- moving cattle;
- inspecting an animal;
- vaccinating;
- administering medicine;
- attaching an ear tag;
- pregnancy checking;
- repairing a gate;
- maintaining the tractor;
- selling animals.

Tasks must advance with simulation time, reserve required resources, validate equipment and worker availability, consume resources at the appropriate point, update related entities, and record a result.

## 13. Finance and progression

Start the simulation with **250,000 MXN**.

Track income and expenses with immutable financial transactions.

Income:

- animal sales.

Expenses:

- feed and water-related purchases;
- cattle purchases;
- medicine;
- vaccines;
- diesel and gasoline;
- electricity;
- wages;
- repairs;
- construction;
- land purchases.

Display:

- available cash;
- income;
- expenses;
- profit;
- average cost per animal;
- total herd value;
- ranch net worth;
- projected days of resources;
- cash-flow chart;
- expense breakdown;
- recent transactions.

Implement land purchasing and a small build catalog with balanced simulated costs for at least:

- feeder;
- water trough;
- gate;
- small corral extension;
- water tank;
- feed-storage expansion.

## 14. Alerts and foreman intelligence

Generate actionable alerts for:

- low resource stock;
- low estimated days remaining;
- empty feeder or trough;
- animal health, hunger, thirst, or stress risk;
- sale-ready animal;
- pregnancy due soon;
- blocked task;
- low worker energy;
- damaged gate or structure;
- equipment maintenance due;
- low fuel;
- insufficient cash for a queued purchase.

Alerts need severity, source, timestamp, status, recommended action, and contextual navigation.

The foreman panel should rank alerts by severity and urgency. This is deterministic rules-based logic, not an external AI call.

## 15. Functional routes

Every navigation destination must be useful and interactive.

### Rancho

- interactive map;
- ranch summary;
- construction and land-purchase controls;
- inspector.

### Ganado

- searchable, sortable, filterable cattle table/cards;
- filters for stage, sex, corral, health, reproductive state, and sale readiness;
- animal detail and history;
- valid actions.

### Recursos

- inventory dashboard;
- days remaining;
- purchase flow;
- movement history;
- reorder alerts.

### Tareas

- queue and status board;
- task creation;
- assignment;
- blocking reasons;
- task details and results.

### Personal

- worker status;
- energy, skills, wages, availability, and history;
- assignment controls.

### Maquinaria

- tractor and pickup status;
- fuel, condition, hours, maintenance, and tasks.

### Finanzas

- KPI cards;
- transactions;
- charts;
- herd valuation;
- net-worth calculation.

### Escenarios

- First 30 Days scenario;
- start, continue, restart, and progress display;
- success criteria and completed objectives.

### Configuración

- ranch name;
- currency;
- simulation constants exposed safely;
- active persistence mode;
- Supabase connection status;
- data-mode switch;
- export/import local save as JSON;
- reset simulation.

## 16. Simulation timing

Implement:

- paused;
- 1×;
- 4×;
- 12×.

At 1×, one real second equals ten simulation minutes. Use an accumulator so simulation updates remain stable despite frame-rate changes.

Run systems at appropriate boundaries:

- frequent tick: task progress and entity movement;
- six-hour tick: animal feed and water consumption;
- daily tick: health, weight, body condition, reproduction, aging, wages, valuation, scenario checks, and projections.

The UI animation loop and domain simulation clock must be separate.

## 17. Initial demonstration state

The first launch must immediately show a functioning ranch with:

- the map and required structures;
- 12 animals distributed between two corrals;
- the foreman and ranch hand;
- tractor and pickup;
- stocked resources;
- a few queued and recommended tasks;
- at least one low-priority alert;
- one pregnant cow due soon;
- realistic but clearly simulated financial history;
- the First 30 Days scenario active.

Add a short guided onboarding overlay that explains:

1. the time controls;
2. selecting an entity;
3. assigning a task;
4. watching resources and alerts;
5. selling or expanding.

The onboarding must be dismissible and must not block future sessions.

## 18. Quality, accessibility, and safety requirements

- Responsive from 360 px mobile width through large desktop screens.
- No horizontal page overflow.
- Keyboard navigation for primary controls and list-based alternatives to canvas-only actions.
- Clear focus states and semantic labels.
- Respect reduced-motion preferences.
- Avoid excessive animation.
- Confirm destructive actions.
- Sanitize imported save data with Zod validation.
- Do not expose Supabase service-role secrets to the client.
- Do not use permissive production RLS policies.
- Do not commit secrets.
- Do not perform destructive shell operations outside the repository.

## 19. Required repository artifacts

At minimum, create or complete:

- `PLAN.md`
- `AGENTS.md`
- `README.md`
- `.env.example`
- `.prompts/visual-assets.md`
- application source files;
- simulation engine modules;
- PixiJS map modules;
- repository adapters;
- Supabase client and migrations;
- demo seed data;
- automated tests;
- Playwright configuration;
- package scripts for development and validation.

The exact file layout may adapt to an existing repository, but all responsibilities above must have a clear home.

## 20. Required commands

Provide working scripts equivalent to:

- `dev`
- `build`
- `start`
- `lint`
- `typecheck`
- `test`
- `test:watch`
- `test:e2e`
- `format`
- `validate` — runs the full noninteractive quality gate

## 21. Acceptance tests

Do not consider the MVP complete until these behaviors work and are tested where practical:

1. The app launches without Supabase credentials in local demo mode.
2. The initial ranch renders with all required structures, vehicles, workers, and animals.
3. Pause, 1×, 4×, and 12× controls alter simulation progression correctly.
4. Advancing six simulation hours causes cattle to consume feed and water.
5. Missing feed or water worsens the relevant animal metrics and generates alerts.
6. Completing a refill task transfers stock from ranch inventory to the correct feeder or trough.
7. A worker cannot perform two tasks at the same time.
8. A task requiring equipment is blocked when that equipment is unavailable.
9. Opening and closing a gate changes path availability.
10. A cattle-movement task transfers selected animals to the destination corral after route completion.
11. A due pregnant cow gives birth, producing a deterministic 50/50-sex result for the configured seed.
12. An animal entering the sale window is highlighted and creates an alert.
13. Selling an animal increases cash, records income, removes it from the active herd, and preserves sale history.
14. Buying resources decreases cash and increases inventory with movement history.
15. Buying a nonadjacent parcel is rejected; buying an eligible adjacent parcel succeeds and records the expense.
16. Building a structure validates ownership, occupancy, and available cash.
17. Simulation reset restores simulation data and leaves real data untouched.
18. Advancing time in simulation mode leaves all real-mode records untouched.
19. Exported local save data can be imported and restored after validation.
20. Every navigation route renders without runtime errors and contains functional content.
21. Mobile navigation, map interaction, tables/cards, dialogs, and inspector are usable at 390 × 844.
22. Desktop layout is usable at 1440 × 900.
23. There are no uncaught console errors during the primary Playwright flow.
24. Lint, type checking, unit tests, production build, and the main Playwright smoke test pass.

## 22. Browser-testing flow

When Playwright or an interactive browser tool is available:

1. Start the app.
2. Open it at desktop size.
3. Complete the onboarding.
4. Select an animal and inspect it.
5. Create and assign a feeder-refill task.
6. Advance time until it completes.
7. Move cattle between corrals.
8. Sell a sale-ready animal.
9. Purchase an adjacent parcel.
10. Test pause and speed controls.
11. Switch to real-data mode and verify simulation controls are disabled.
12. Test the mobile viewport.
13. Capture screenshots under `.logs/screenshots/`.
14. Repair visible layout, interaction, or console defects and rerun the flow.

If interactive browser tooling is unavailable, run Playwright headlessly. If Playwright itself cannot run in the environment, document the exact reason and still complete every other validation step.

## 23. Completion standard

The result must be a cohesive, playable vertical slice with meaningful state transitions and a professional interface. Prioritize correctness, clarity, game feel, and extensibility over excessive feature breadth.

Do not implement in this MVP:

- 3D graphics;
- multiplayer;
- advanced weather simulation;
- advanced genetics;
- external AI-generated decisions;
- real payment processing;
- livestock mortality;
- complex commodity-market simulation;
- native mobile builds.

Before finishing:

- review the diff for incomplete or dead code;
- search for TODO, FIXME, placeholder, and unimplemented handlers;
- verify imports and exports;
- verify mode isolation;
- run the full `validate` command;
- run the production build;
- run the primary browser smoke test;
- update `README.md` with exact setup and run instructions.

Then provide a final report containing:

- what was built;
- architecture summary;
- how to run it;
- validation commands and results;
- Supabase setup steps;
- important design decisions;
- any genuine remaining limitation, without disguising unfinished required work as complete.

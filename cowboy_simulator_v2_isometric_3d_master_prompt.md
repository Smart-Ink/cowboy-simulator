# MASTER UPGRADE PROMPT — Cowboy Simulator V2: Isometric 3D Visual Overhaul

You are Codex acting as the lead game engineer, technical artist, 3D pipeline engineer, UI/UX designer, animation engineer, performance engineer, QA engineer, and release engineer for this repository.

Your task is to upgrade the existing **Cowboy Simulator** MVP into a polished isometric 3D ranch-management game while preserving its existing mechanics, simulation rules, persistence, finances, tasks, data-mode isolation, and business logic.

This is a graphical and interaction overhaul, not a redesign of the underlying game.

The target experience belongs to the same broad category as polished isometric base-building and management games such as FarmVille or Clash of Clans, but all art, characters, UI, layouts, models, icons, animations, effects, and branding must be original. Do not copy their characters, buildings, user interface, color systems, silhouettes, icons, sound effects, animations, trade dress, or screen layouts.

Create an original visual identity called **Modern Frontier Miniature**: a premium stylized ranch diorama with warm western materials, readable proportions, expressive low-poly characters and cattle, modern game HUD graphics, and satisfying state-change animations.

---

## 1. Operating mode: complete the V2 upgrade in one run

Work autonomously. Do not stop after analysis, visual mockups, scaffolding, a static 3D scene, or a few representative assets.

Follow this sequence in the same run:

1. Inspect the entire repository and understand the current architecture.
2. Run the existing validation suite before changing code and record the baseline.
3. Identify the authoritative simulation, domain, persistence, task, finance, and data-mode modules.
4. Create or update `V2_VISUAL_PLAN.md` with:
   - the migration strategy;
   - architecture boundaries;
   - art direction;
   - camera and interaction model;
   - asset list and production method;
   - animation state machines;
   - HUD layout;
   - performance budgets;
   - responsive strategy;
   - acceptance criteria.
5. Update `AGENTS.md` with durable V2 architecture and asset-pipeline rules.
6. Implement the full isometric 3D presentation layer and game HUD.
7. Create all required custom runtime assets or reproducible asset-generation scripts.
8. Integrate every visible animation with real simulation state.
9. Run formatting, linting, type checking, unit tests, integration tests, production build, browser tests, screenshot reviews, and performance checks.
10. Repair defects and repeat the relevant checks.
11. Leave the project runnable in local demo mode without external credentials.
12. Provide a concise final report with what changed, commands run, results, performance observations, screenshots, asset pipeline, and genuine limitations.

Do not:

- replace the working simulation with mocked scene state;
- maintain a second independent game state inside the renderer;
- remove features merely because they are difficult to visualize;
- leave TODOs, fake buttons, empty panels, static workers, static cattle, or placeholder cubes;
- ask the user to provide assets;
- require external generative-art APIs;
- claim tests passed without running them;
- stop because Blender, Supabase, or another optional tool is unavailable.

When a preferred tool is unavailable, use the fallback strategy defined below and continue.

---

## 2. Preservation contract: mechanics must remain the same

The existing V1 simulation is authoritative.

Preserve:

- cattle lifecycle and individual records;
- hunger, thirst, health, weight, stress, body condition, reproduction, pregnancy, and sale readiness;
- resource inventories and consumption;
- workers, worker availability, energy, skills, and wages;
- task creation, assignment, progress, blocking, completion, and failure;
- gates, corrals, path availability, and cattle movement;
- vehicles, fuel, condition, operating hours, and maintenance;
- finances, purchases, sales, construction, and land expansion;
- First 30 Days scenario;
- save/import/export behavior;
- local repository and Supabase repository behavior;
- deterministic simulation and seeded randomness;
- strict separation between `simulation` and `real` data modes;
- all existing automated tests unless a test must be updated solely because a presentation-layer selector changed.

The V2 renderer may interpolate, animate, decorate, and visualize state. It may not independently decide simulation outcomes.

### Explicit prohibition

Do not create parallel renderer-owned values for:

- cash;
- inventory;
- animal health;
- animal position ownership;
- task progress;
- worker availability;
- gate state;
- structure condition;
- vehicle condition;
- sale readiness;
- scenario progress.

The renderer consumes read models derived from authoritative state and emits validated player commands back to the existing command/service layer.

---

## 3. Primary technical migration

Replace the V1 top-down 2D/PixiJS ranch map with a React-hosted isometric 3D runtime.

Use:

- `three`;
- `@react-three/fiber`;
- `@react-three/drei`;
- `@react-three/postprocessing` only for restrained, performance-safe effects;
- `@react-three/a11y` or equivalent accessible DOM alternatives for scene interactions;
- `@react-three/rapier` only where collision or movement support materially benefits the implementation;
- the existing application framework, state manager, domain layer, persistence layer, and test framework;
- DOM-based HUD and menus in the normal React tree;
- GLB or glTF 2.0 for shipped authored 3D assets;
- TypeScript strict mode.

Do not force text-heavy menus into the WebGL canvas.

Do not route high-frequency animation updates through broad React application state. Use:

- authoritative simulation snapshots;
- a narrow scene read-model adapter;
- refs or isolated frame-local animation state;
- explicit command dispatch back to the game layer.

### Required module boundaries

Adapt the existing layout rather than creating unnecessary duplication, but establish clear responsibilities equivalent to:

- `src/domain/` — authoritative entities, commands, validation, and rules;
- `src/simulation/` — deterministic simulation;
- `src/data/` — repositories and persistence;
- `src/state/` — app/session/UI state;
- `src/scene/` — React Three Fiber scene composition;
- `src/scene/adapters/` — authoritative-state-to-render-model mapping;
- `src/scene/camera/` — isometric camera rig and controls;
- `src/scene/entities/` — workers, cattle, vehicles, structures, parcels, props;
- `src/scene/animation/` — clip mapping, animation state machines, interpolation;
- `src/scene/navigation/` — world-space path visualization and movement interpolation;
- `src/scene/effects/` — selection, particles, feedback, and time-of-day presentation;
- `src/ui/game-hud/` — persistent HUD clusters;
- `src/ui/menus/` — build, management, settings, and modal surfaces;
- `src/assets/` — asset manifest, loaders, materials, and metadata;
- `scripts/assets/` — reproducible model, texture, icon, and audio generation;
- `public/assets/` — optimized runtime assets;
- `tests/` — domain regression, scene integration, browser, and visual checks.

Retire unused PixiJS code and dependencies only after the R3F experience has full feature parity and all references are removed. Do not keep two active map renderers.

---

## 4. Visual target: Modern Frontier Miniature

The game should look like a living tabletop ranch diorama rendered with premium stylized 3D art.

### Art characteristics

- isometric miniature-world presentation;
- stylized low-poly geometry with softened bevels;
- readable, slightly exaggerated silhouettes;
- clean but tactile materials;
- warm sunlit ranch atmosphere;
- modern western design rather than a historical cowboy costume theme;
- expressive but not childish characters and animals;
- buildings that are recognizable at a glance from the isometric camera;
- consistent proportions across structures, characters, vehicles, and cattle;
- hand-authored color variation that avoids procedural visual noise;
- subtle wear, dust, painted metal, wood, concrete, leather, canvas, galvanized steel, and water materials;
- clear gameplay color coding without making the world look like a debug visualization.

### Core palette

Create design tokens around:

- sun-baked sand;
- warm cream;
- saddle leather;
- dry sage;
- denim blue;
- rust red;
- turquoise accent;
- charcoal;
- galvanized steel;
- brass highlights;
- alert amber;
- danger red;
- success green.

Use accessible contrast in the HUD. Do not create a dark-purple SaaS-dashboard theme.

### Lighting

Use a performant stylized lighting setup:

- one main directional sun;
- soft ambient or hemisphere fill;
- contact grounding or baked-style ambient occlusion;
- restrained soft shadows;
- warm highlights and cooler shadows;
- subtle visual time-of-day changes driven by simulation time;
- no advanced weather mechanics;
- no excessive bloom;
- no realism-heavy physically expensive lighting configuration.

The time-of-day presentation may change sky, light angle, color temperature, window lights, and shadow softness. It must not alter V1 gameplay mechanics.

---

## 5. Isometric camera and world controls

Use an **orthographic camera** as the default camera.

### Default composition

- yaw near 45 degrees;
- pitch near 50–60 degrees;
- no horizon-dominant perspective;
- ranch centered as a readable diorama;
- enough vertical depth to distinguish fences, structures, workers, vehicles, and cattle;
- camera bounds based on owned and visible parcels.

### Camera controls

Implement:

- pointer drag or middle/right drag to pan on desktop;
- wheel zoom;
- pinch zoom on touch devices;
- one-finger world selection and two-finger pan/zoom on mobile;
- 90-degree camera rotation in both directions;
- smooth focus-on-selection;
- reset-camera action;
- optional edge pan on desktop, disabled by default on mobile;
- clamped zoom and world bounds;
- input gating when menus, dialogs, drawers, or build cards are active;
- reduced-motion-safe instant alternatives.

Camera movement must feel smooth and game-like but never float endlessly or disorient the user.

### Occlusion and readability

Implement a practical strategy so selected entities remain visible:

- temporarily fade or dither obstructing roofs or tall foreground props;
- emphasize selected entities with outline, rim light, or selection ring;
- keep contextual markers readable at all four camera rotations;
- use billboarded world-space labels sparingly;
- do not render permanent labels above every entity.

---

## 6. Terrain, parcels, and environmental presentation

Convert the existing ranch grid into a 3D modular terrain while preserving parcel ownership and adjacency rules.

### Terrain requirements

- every parcel remains addressable by its existing logical coordinates;
- owned, purchasable, unavailable, and selected parcels have distinct visual states;
- blend tile edges visually so the ranch does not look like disconnected square platforms;
- retain enough grid readability for placement and planning;
- add subtle terrain height variation without breaking navigation;
- use instancing or merged geometry for repeated ground and fence elements;
- include paths, compacted dirt, dry grass clusters, rocks, trough mud, tire marks, and sparse ranch vegetation;
- keep decorative props nonblocking unless explicitly represented in navigation data.

### Parcel purchase feedback

When a parcel is purchased:

1. validate through the existing command layer;
2. animate the boundary becoming owned;
3. show a short celebratory dust/spark effect;
4. update fence or boundary visualization;
5. display the actual financial deduction;
6. preserve transaction history.

Do not change parcel pricing or adjacency mechanics.

---

## 7. Custom 3D asset production

Create an original, coherent asset set. Do not finish with generic primitive placeholders.

Primitives may be used as an authoring technique, but they must be assembled, beveled, proportioned, colored, and detailed into recognizable finished models.

### Preferred asset pipeline

When Blender is available:

1. create source-generation scripts under `scripts/assets/blender/`;
2. run Blender headlessly through Python;
3. generate or assemble low-poly source models;
4. assign meaningful object, bone, material, and animation names;
5. apply transforms;
6. set gameplay-oriented pivots;
7. export GLB;
8. optimize with glTF Transform;
9. use Meshopt and texture compression when supported;
10. validate output and load it in the game.

### Fallback asset pipeline

When Blender is unavailable:

- create polished procedural R3F/Three.js models from reusable geometry modules;
- optionally export reusable glTF/GLB with a script;
- create textures, gradients, normal-like details, decals, and icons programmatically;
- preserve the same asset manifest and stable asset keys;
- do not leave raw boxes, capsules, and spheres presented as final art;
- document the fallback and keep the source procedural components reproducible.

### Runtime asset rules

- shipping format for authored models: GLB or glTF 2.0;
- no runtime dependency on remote model or texture CDNs;
- no copied marketplace assets;
- no unverified-license assets;
- stable manifest keys rather than scattered file paths;
- consistent units, up axis, forward axis, pivots, and scale;
- shared materials and texture atlases where practical;
- LODs for repeated or visually complex entities;
- collision proxies separate from render meshes where needed;
- asset loading progress and graceful error states;
- preload the initial ranch set;
- lazy-load secondary menu illustrations when useful.

### Required environment assets

Create finished visual representations for:

- modular ranch ground;
- owned and unowned parcel borders;
- wood and metal fence sections;
- four functional gates with opening animation;
- cattle alley;
- squeeze chute / cattle trap;
- feed warehouse;
- water tank;
- feeders;
- water troughs with visible water;
- tractor;
- pickup;
- corral signs;
- small equipment props;
- feed sacks or bales;
- medicine/vaccine crate;
- fuel containers;
- repair/construction props;
- build-placement ghost;
- navigation destination marker;
- selection ring;
- task marker;
- sale-ready marker;
- alert marker.

### Required character assets

Create two visually distinct original ranch workers:

**Capataz**

- mature, observant silhouette;
- hat or practical ranch headwear;
- clipboard, radio, tablet, or inspection accessory;
- visually associated with alerts and oversight;
- not a caricature.

**Mano derecha**

- more action-oriented work silhouette;
- gloves, tool belt, practical ranch clothing;
- visually suited to feeding, repairs, vaccines, and vehicle operation.

Use a coherent stylized character rig or procedural articulation system.

### Required worker animations

At minimum:

- idle;
- look around;
- walk;
- carry;
- inspect;
- fill feeder;
- fill trough;
- repair;
- vaccinate/treat;
- operate chute;
- enter vehicle;
- drive pose;
- celebrate or acknowledge task completion.

Animation clips may share a rig. Use crossfades and state transitions rather than hard popping.

### Required cattle assets

Create visually distinct cattle presentations for:

- female calf;
- male calf;
- heifer;
- steer;
- cow;
- bull.

Differences must be readable through scale, proportions, silhouette, and optional restrained markings rather than only through a text label.

### Required cattle animations

At minimum:

- idle breathing;
- head turn;
- walk;
- eat;
- drink;
- rest/lie down or relaxed idle;
- stress/agitation;
- chute/inspection idle;
- birth presentation using a tasteful, non-graphic sequence.

Use animation instancing or efficient shared rigs where practical.

---

## 8. Living-ranch character and animal behavior

The ranch must feel alive even when the player is not actively issuing a command.

### Worker behavior

Workers should:

- idle at sensible locations when unassigned;
- walk to task sources and destinations;
- face the target while working;
- play a task-appropriate animation;
- remain visibly busy for the authoritative task duration;
- return to a sensible idle point after completion;
- visually indicate blocked, exhausted, or unavailable states;
- never appear to complete tasks remotely.

### Task-to-animation mapping

Implement a renderer-side task presentation state machine such as:

- `idle`;
- `planning`;
- `walkingToSource`;
- `collecting`;
- `walkingToTarget`;
- `working`;
- `driving`;
- `waiting`;
- `blocked`;
- `completed`.

This state machine visualizes the existing authoritative task state. It must not change completion outcomes.

Examples:

**Fill feeder**
1. worker walks to warehouse or feed source;
2. collects or visually loads feed;
3. walks or drives to feeder;
4. plays fill animation;
5. feed appears in the feeder when the authoritative task applies the resource transfer;
6. completion effect and result appear.

**Fill trough**
1. worker travels to water source or target;
2. performs hose/valve/fill animation;
3. visible water level rises when authoritative stock changes.

**Repair gate**
1. worker travels to the actual gate;
2. plays tool/repair loop;
3. gate condition visualization improves on completion.

**Vaccinate**
1. animal is routed or represented at the chute when required by the task;
2. worker travels to it;
3. short treatment animation plays;
4. status badge and history update on authoritative completion.

**Move cattle**
1. path is previewed;
2. worker travels to the source gate;
3. gate opens;
4. selected cattle move as a readable group through valid routes;
5. destination gate or corral receives them;
6. authoritative corral ownership changes at the correct task phase;
7. gates return to the intended state.

### Cattle ambient behavior

Within their current corral, cattle may:

- wander within valid boundaries;
- maintain light separation from one another;
- seek feeders or troughs when hunger/thirst presentation warrants it;
- idle, graze, rest, turn heads, and reposition;
- become more visibly agitated under stress;
- avoid fences and closed gates.

Ambient visual wandering is renderer-level presentation. It must not rewrite the authoritative corral assignment or simulation coordinates.

### Vehicles

The tractor and pickup must:

- appear at their authoritative location;
- move along valid ranch routes when assigned;
- show wheel rotation and body movement;
- emit restrained dust;
- show engine/fuel/maintenance state visually;
- support worker enter/exit presentation;
- avoid teleporting except when loading a save or using an explicit debug action.

---

## 9. Structure state visualization

Every important structure must visually reflect its state.

Examples:

- feeder fill level changes;
- trough water level changes;
- water tank level has a readable gauge;
- warehouse stock is reflected through restrained prop density or a gauge;
- damaged gates sag, spark, or show a repair marker;
- maintained equipment appears cleaner or loses warning effects;
- low-fuel vehicles show a fuel icon;
- occupied chute visibly contains the selected animal;
- under-construction structures show scaffolding or build stages;
- selected structures show outline and footprint;
- unavailable actions display a concise reason.

The renderer reads these values from authoritative state.

---

## 10. Building and land-expansion mode

Create a polished base-building interaction.

### Entering build mode

- open the build catalog from a thematic HUD button;
- pause or reduce conflicting camera interactions;
- show categories and actual costs;
- display owned cash;
- present a 3D ghost of the selected structure;
- show its footprint and orientation;
- show valid placement in success color;
- show invalid placement in danger color;
- show the precise invalid reason;
- allow 90-degree rotation;
- support cancel, confirm, and mobile touch controls.

### Placement validation

Use the existing build and finance command layer to validate:

- parcel ownership;
- occupied cells;
- required adjacency;
- sufficient money;
- allowed terrain;
- structure-specific rules.

Do not duplicate validation solely in the scene. Client preview validation may mirror rules for responsiveness, but final placement must execute through the authoritative command.

### Construction feedback

On successful construction:

- deduct the real game cost;
- create the structure through existing state;
- play a short staged construction animation;
- add dust, hammer, or sparkle effects;
- update navigation obstacles;
- update scene bounds if needed;
- show a concise completion banner.

Do not introduce new construction timers unless V1 already has them. A short visual build animation is acceptable without changing the gameplay duration.

---

## 11. Clickable world and contextual interaction

Every important on-screen entity must be selectable.

### Pointer behavior

- hover: subtle highlight and cursor feedback;
- click/tap: select;
- double click or dedicated action: focus camera;
- click empty terrain: clear selection;
- long press on mobile: open contextual actions when appropriate;
- drag after a small threshold: pan rather than select;
- raycasting must remain reliable across camera rotations.

### Selection feedback

Use a combination of:

- ground selection ring;
- outline or rim-light effect;
- short name/type chip;
- contextual action dock;
- inspector card alongside the playfield;
- world-space status icon only when useful.

Do not open a full blocking modal for ordinary selection.

### Contextual actions

Actions depend on the selected entity and existing rules.

Examples:

- animal: inspect, move, vaccinate, medicate, tag, pregnancy check, sell;
- worker: inspect, assign task, focus;
- feeder: refill, inspect inventory link;
- trough: refill;
- gate: open, close, repair;
- vehicle: assign, maintain, refuel, focus;
- corral: inspect herd, feed, water, move cattle;
- parcel: purchase or build;
- structure: inspect, repair, maintain.

Disabled actions must explain why.

---

## 12. Modern illustrated game HUD

Replace the V1 dashboard-like navigation with a game HUD that feels authored for Cowboy Simulator.

Keep text-heavy menus in DOM for clarity and accessibility.

### Playfield protection

During normal play:

- keep most of the center visible;
- keep the lower-middle world clear;
- use one primary HUD cluster and a small number of secondary clusters;
- collapse deep management information until requested;
- avoid surrounding the scene with equally weighted cards;
- avoid a permanent full-width header plus permanent sidebars plus footer.

### Persistent HUD layout

Design a responsive composition equivalent to:

**Top-left**
- ranch crest or original logo mark;
- ranch name;
- simulation day and time;
- current `simulation` or `real` mode indicator.

**Top-center**
- compact illustrated resource ribbon for:
  - cash;
  - water;
  - total feed;
  - diesel;
  - gasoline;
  - cattle count.
- each resource is clickable and opens its relevant management view;
- animate numerical changes and shortages;
- avoid huge text.

**Top-right**
- pause/play/1×/4×/12× controls;
- alert bell with severity state;
- settings/pause menu.

**Left edge or lower-left**
- compact management/tool rail:
  - build;
  - ranch;
  - cattle;
  - resources;
  - tasks;
  - workers;
  - machinery;
  - finances;
  - scenarios.
- icons must be original or custom-styled;
- labels appear on hover/focus or when expanded.

**Bottom contextual dock**
- appears when an entity is selected;
- contains the highest-value actions;
- uses large touch-friendly illustrated buttons;
- changes by entity type;
- never duplicates every inspector field.

**Right contextual inspector**
- closed by default;
- slides in when an entity is selected or a management surface is opened;
- shows portrait/render, name, key status, and valid actions;
- supports tabs for details, history, tasks, and related entities;
- collapses into a bottom sheet on mobile.

**Notifications**
- small transient banners or toasts;
- severity-specific visuals;
- click navigates to the source;
- no permanent wall of cards.

### Full management surfaces

The existing destinations remain available, but present them as thematic game menus/drawers rather than generic SaaS pages.

Required management surfaces:

- ranch overview;
- cattle roster;
- resources;
- tasks;
- workers;
- machinery;
- finances;
- scenarios;
- settings.

Use full-screen or large overlay menus only when the user explicitly opens them. Pause or gate world input while they are active.

### HUD art direction

Create custom:

- panel frames;
- corner treatments;
- resource badges;
- button states;
- tabs;
- dividers;
- progress bars;
- status chips;
- build cards;
- portraits or portrait renders;
- alert emblems;
- tooltips;
- menu illustrations;
- loading screen;
- empty states;
- cursor states where browser-compatible;
- selection and hover indicators.

Visual materials may suggest painted metal, leather, canvas, enamel signage, wood, or brass, but remain modern and readable. Avoid excessive fake wood textures and western clichés.

### Typography

Package fonts locally through a licensed package such as `@fontsource`.

Use a distinctive but readable pairing:

- an original-feeling slab or western-adjacent display face for titles and short labels;
- a modern sans-serif for numbers, tables, tooltips, and body copy.

Do not use novelty western fonts for paragraphs or dense data.

Define a complete type scale and numeric styles. Resource numbers must remain stable-width where practical.

---

## 13. UI motion and interaction polish

Use a restrained animation system such as Motion/Framer Motion or carefully structured CSS transitions.

Required motion includes:

- HUD panel entrance/exit;
- contextual dock changes;
- selection response;
- resource-number gain/loss;
- task completion;
- alert arrival;
- build placement confirmation;
- parcel purchase;
- sale confirmation;
- scenario milestone completion;
- menu navigation;
- mobile sheet transitions.

Strong motion is reserved for:

- success;
- danger;
- purchase;
- sale;
- task completion;
- milestone completion;
- onboarding.

Respect `prefers-reduced-motion`.

Camera motion and HUD motion must not compete.

---

## 14. Effects and game feel

Create original, performance-conscious visual effects.

At minimum:

- dust puffs on walking, driving, building, and cattle movement;
- restrained vehicle dust trails;
- selection ring pulse;
- path preview;
- destination marker;
- task-progress indicator;
- water ripple/fill effect;
- feed particle or fill effect;
- repair sparks or tool effect;
- construction dust and small debris;
- sale-ready shimmer or badge;
- alert pulse;
- task-completion burst;
- floating cash/resource delta;
- subtle ambient grass and wind motion;
- subtle day/night lighting transition;
- soft hover and click feedback.

Use pooled particles and avoid unbounded emitters.

Avoid:

- heavy bloom;
- constant screen shake;
- excessive confetti;
- opaque effects that hide interactions;
- expensive full-screen effects on mobile.

---

## 15. Audio layer

Add a lightweight original audio layer that enhances interaction without blocking completion.

Create or synthesize local audio for:

- UI click;
- menu open/close;
- selection;
- task assigned;
- task completed;
- purchase;
- sale;
- warning;
- construction;
- gate;
- water fill;
- feed fill;
- vehicle start/idle;
- subtle ambient ranch loop.

Preferred approach:

- generate simple original WAV/OGG assets through scripts;
- or use Web Audio synthesis for concise UI sounds;
- do not rely on copyrighted or unverified audio;
- do not autoplay audible sound before user interaction;
- provide master, music/ambient, and SFX volume controls;
- include mute;
- persist settings;
- stop or reduce audio when the tab is hidden.

Audio must be optional and must not be required for gameplay comprehension.

---

## 16. Loading and onboarding presentation

Create a polished V2 loading experience.

### Loading

- ranch-branded loading screen;
- visual progress for critical assets;
- concise loading status;
- recoverable asset-load error state;
- no blank white screen;
- no prolonged fake progress after assets are ready.

### First V2 onboarding

Update onboarding so it demonstrates:

1. pan, zoom, and rotate;
2. click a world entity;
3. use the contextual dock;
4. assign a worker;
5. observe the worker walk and interact;
6. open build mode;
7. use management menus;
8. understand alerts and time controls.

Keep onboarding short, dismissible, and replayable from settings.

---

## 17. Responsive and mobile design

The game must remain playable on desktop, tablet, and modern mobile browsers.

### Desktop

Target at least:

- 1440 × 900;
- 1366 × 768;
- 1920 × 1080.

### Mobile

Target at least:

- 390 × 844;
- 360 × 800;
- landscape mobile where practical.

### Mobile interaction rules

- touch-friendly hit targets;
- one-finger selection;
- two-finger pan/zoom;
- optional two-finger rotate or explicit rotate buttons;
- contextual actions in a bottom dock;
- inspector as a draggable/collapsible bottom sheet;
- management tool rail collapsed behind one button;
- resource ribbon horizontally scrollable only when necessary;
- respect safe areas and notches;
- do not cover most of the playfield with persistent UI;
- use quality scaling for GPU-constrained devices.

Provide a visible low-power mode or automatic quality setting.

---

## 18. Performance budgets and optimization

The visual upgrade must be suitable for a browser management game.

### Performance targets

Aim for:

- 60 FPS on a typical modern desktop at the default ranch size;
- stable 30 FPS or better on a representative mid-range mobile device;
- responsive selection and camera input;
- no recurring long tasks during ordinary play;
- no memory leak when opening/closing menus or resetting the simulation.

### Required optimization practices

- instancing for repeated fences, vegetation, markers, and similar props;
- shared geometries and materials;
- texture atlases where useful;
- LODs or simplified distant models;
- frustum culling;
- limited shadow casters;
- adaptive device pixel ratio;
- compressed GLB/glTF;
- Meshopt or another appropriate geometry compression path;
- compressed textures when supported;
- pooled particles;
- memoized scene read models;
- avoid broad React rerenders on animation frames;
- lazy load noncritical menu art;
- suspend and show progress during critical asset loading;
- pause or reduce rendering when the tab is hidden;
- clean disposal of textures, geometries, materials, mixers, and audio.

### Quality tiers

Implement at least:

- Auto;
- High;
- Medium;
- Low.

Quality settings may control:

- device pixel ratio;
- shadow resolution;
- shadow enablement;
- vegetation density;
- particle count;
- postprocessing;
- antialiasing;
- animation update distance.

Do not change simulation accuracy by quality tier.

### Debug tools

Create a development-only debug overlay showing:

- FPS;
- frame time;
- draw calls;
- triangles;
- texture count or approximate asset state;
- active animated entities;
- simulation speed;
- current quality tier;
- selected entity ID;
- camera position/zoom;
- pathfinding visualization toggle;
- nav grid toggle;
- parcel grid toggle.

Do not expose developer debug UI in production by default.

---

## 19. Accessibility and input safety

Because the world is WebGL, provide equivalent DOM access to important entities and actions.

Required:

- keyboard-accessible HUD;
- clear focus states;
- Escape closes overlays or cancels build mode;
- Enter/Space activates focused controls;
- accessible labels for icon-only controls;
- management lists can select and focus scene entities;
- color is not the only status indicator;
- reduced-motion support;
- text scaling remains usable;
- camera input is disabled while typing or using dialogs;
- no destructive action without confirmation;
- world actions expose reasons when unavailable.

---

## 20. Asset manifest and source deliverables

Create an explicit asset manifest with stable semantic keys.

Example categories:

- `environment.ground.*`;
- `environment.fence.*`;
- `structures.warehouse`;
- `structures.waterTank`;
- `structures.feeder`;
- `structures.trough`;
- `structures.gate`;
- `structures.chute`;
- `vehicles.tractor`;
- `vehicles.pickup`;
- `characters.foreman`;
- `characters.ranchHand`;
- `cattle.femaleCalf`;
- `cattle.maleCalf`;
- `cattle.heifer`;
- `cattle.steer`;
- `cattle.cow`;
- `cattle.bull`;
- `ui.icons.*`;
- `audio.sfx.*`;
- `audio.ambient.*`;
- `fx.*`.

For each authored 3D asset, track when relevant:

- source-generation script or source file;
- runtime output path;
- scale;
- pivot convention;
- animation clips;
- material names;
- LODs;
- collision proxy;
- approximate triangle count;
- texture memory;
- license/source status, which should normally be `original`.

Create `ASSET_CATALOG.md` with thumbnails or generated preview references, asset purpose, implementation status, and runtime key.

---

## 21. Required regression and integration tests

Retain and pass the V1 mechanics test suite.

Add tests for:

1. the scene adapter maps authoritative entities without mutating them;
2. renderer interpolation does not change simulation coordinates or ownership;
3. selecting a world object resolves to the correct domain entity;
4. contextual actions dispatch existing commands;
5. gate animation reflects authoritative gate state;
6. feeder and trough visuals reflect actual inventory levels;
7. worker visual state reflects task state;
8. task completion is not caused by animation completion;
9. animation completion cannot bypass task validation;
10. simulation reset clears renderer-local transient state and preserves real records;
11. switching data mode clears incompatible scene selection;
12. build preview may be local, but confirmed placement uses authoritative validation;
13. the selected entity remains consistent between roster menus and the world;
14. camera rotation does not change logical grid coordinates;
15. importing a save rebuilds the scene correctly;
16. renderer errors do not corrupt persisted simulation state;
17. all V1 navigation and management capabilities remain reachable.

---

## 22. Browser playtest and screenshot requirements

Use Playwright or the repository’s browser automation.

Because this is a WebGL game, screenshots are mandatory. DOM assertions alone are not sufficient.

### Required desktop flow

1. load the local demo game;
2. complete or dismiss onboarding;
3. pan, zoom, and rotate the camera;
4. select each major entity type;
5. open and close the contextual inspector;
6. assign a feeder-refill task;
7. observe the worker travel and interact;
8. advance time until completion;
9. verify the feeder visual level changes;
10. assign a cattle-movement task;
11. verify gate, worker, cattle, and destination presentation;
12. select and sell a sale-ready animal;
13. purchase an adjacent parcel;
14. place a structure in build mode;
15. open each management menu;
16. switch to real-data mode and verify simulation controls are disabled;
17. switch back without losing simulation state;
18. test pause, 1×, 4×, and 12×;
19. test quality settings;
20. verify no uncaught console errors.

### Required mobile flow

At 390 × 844:

1. load the ranch;
2. select an entity;
3. use the bottom contextual dock;
4. open and collapse the inspector sheet;
5. pan and zoom;
6. rotate with the mobile control;
7. enter and cancel build mode;
8. open the management menu;
9. verify safe areas;
10. verify the HUD does not obscure most of the ranch.

### Screenshot states

Save screenshots under `.logs/screenshots/v2/` for:

- first playable desktop view;
- selected animal;
- worker performing a task;
- cattle movement;
- build mode valid placement;
- build mode invalid placement;
- expanded management menu;
- night or evening visual state;
- real-data mode warning;
- first playable mobile view;
- mobile inspector;
- mobile build mode.

Review screenshots for:

- playfield obstruction;
- silhouette readability;
- scale consistency;
- object overlap;
- selection clarity;
- HUD hierarchy;
- camera framing;
- color contrast;
- UI clipping;
- low-quality placeholder art;
- excessive empty space;
- excessive visual noise.

Repair issues found and rerun the relevant flow.

---

## 23. Visual acceptance criteria

Do not consider V2 complete until all of the following are true:

1. The ranch is rendered as an isometric 3D world with an orthographic camera.
2. The original V1 mechanics and saves remain functional.
3. No second renderer-owned simulation exists.
4. All required structures have recognizable original 3D art.
5. Both workers have distinct finished appearances.
6. Cattle stages and sex categories are visually distinguishable at gameplay zoom.
7. Workers visibly travel to and interact with task targets.
8. Cattle visibly move during cattle-movement tasks.
9. Vehicles visibly travel when used.
10. Gates visibly open and close and path presentation responds.
11. Feeders, troughs, tank, equipment, and damaged structures reflect actual state.
12. World entities are clickable and open correct contextual information.
13. Build mode has a 3D ghost, footprint, rotation, validation, and confirmation.
14. The HUD feels like a modern game interface rather than a business dashboard.
15. The center and lower-middle playfield remain mostly unobstructed during normal play.
16. Menus and text remain accessible DOM UI.
17. The interface works at desktop and mobile target sizes.
18. Original UI icons, frames, buttons, markers, and effects are present.
19. Selection, task, construction, sale, alert, and resource-change feedback are animated.
20. Asset loading has progress and graceful failure handling.
21. Audio can be muted and never autoplays before interaction.
22. Quality tiers work without changing mechanics.
23. The primary desktop and mobile browser flows have no uncaught console errors.
24. V1 domain, isolation, and persistence tests still pass.
25. Lint, typecheck, unit tests, integration tests, production build, and primary Playwright tests pass.
26. Screenshots show a cohesive finished art direction rather than primitive placeholders.
27. `README.md`, `V2_VISUAL_PLAN.md`, `AGENTS.md`, and `ASSET_CATALOG.md` are complete.

---

## 24. Required scripts and documentation

Keep or add working scripts equivalent to:

- `dev`;
- `build`;
- `start`;
- `lint`;
- `typecheck`;
- `test`;
- `test:watch`;
- `test:e2e`;
- `test:e2e:v2`;
- `assets:generate`;
- `assets:optimize`;
- `assets:validate`;
- `format`;
- `validate`;
- `validate:v2`.

Update `README.md` with:

- V2 overview;
- local setup;
- browser requirements;
- controls;
- quality settings;
- local and Supabase modes;
- asset generation;
- Blender path when available;
- fallback procedural asset path;
- optimization;
- tests;
- common WebGL issues;
- how to reset or import a save.

Create `V2_VISUAL_PLAN.md` and `ASSET_CATALOG.md`.

Update `AGENTS.md` with:

- renderer/simulation boundaries;
- asset naming;
- coordinate system;
- pivot conventions;
- animation naming;
- performance budgets;
- HUD rules;
- test requirements;
- prohibition against renderer-owned mechanics.

---

## 25. Non-goals

Do not add these unless they already exist and are required for compatibility:

- new cattle economy mechanics;
- new resource types;
- new reproduction rules;
- combat;
- multiplayer;
- social clans;
- premium currency;
- loot boxes;
- real-money purchases;
- advanced weather;
- advanced genetics;
- complex terrain deformation;
- first-person or free third-person controls;
- fully physics-driven cattle;
- realistic gore, injury, or birth;
- copyrighted characters, assets, music, UI, or brand imitation.

---

## 26. Completion standard

The finished product must feel like the same Cowboy Simulator mechanically, but as a substantially more polished, living, isometric 3D base-management game.

The upgrade is not complete when the world merely renders. It is complete when:

- the ranch visually communicates its operating state;
- characters and animals make tasks understandable without reading every log;
- the player can manage the ranch through the clickable world and themed HUD;
- movement, construction, selection, resource changes, alerts, sales, and task completion have satisfying feedback;
- the experience is readable and performant on desktop and mobile;
- the authoritative simulation remains correct and isolated from rendering.

Before handing back control:

1. run the original validation suite;
2. run the V2 validation suite;
3. run the production build;
4. run desktop and mobile browser flows;
5. inspect required screenshots;
6. search for TODO, FIXME, placeholders, dead PixiJS references, missing asset keys, failed loaders, and unimplemented handlers;
7. verify no renderer code mutates authoritative state directly;
8. verify no remote or unlicensed asset dependency exists;
9. verify local demo mode works without credentials;
10. update documentation.

Then provide a final report with:

- visual systems implemented;
- architecture and migration summary;
- asset-generation approach;
- animation coverage;
- HUD and responsive behavior;
- performance observations;
- commands and actual results;
- screenshots created;
- any genuine remaining limitation.

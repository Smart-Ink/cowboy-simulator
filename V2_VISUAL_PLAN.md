# Cowboy Simulator V2 Visual Plan

## Objective

Upgrade the existing presentation into **Modern Frontier Miniature**, a polished
isometric 3D ranch diorama, while treating the V1 domain, simulation,
persistence, finance, task, and data-mode behavior as immutable product
contracts.

## Migration strategy

1. Keep `src/domain`, `src/simulation`, `src/data`, and the command-facing parts
   of `src/state` authoritative.
2. Retire the former 2D renderer and use a React Three Fiber scene.
3. Map authoritative state into immutable scene read models under
   `src/scene/adapters`.
4. Keep interpolation, animation phases, camera state, hover, selection effects,
   and build previews renderer-local.
5. Route confirmed actions through existing Zustand actions and simulation
   commands.
6. Preserve every management destination as accessible DOM UI, opened explicitly
   from a compact game tool rail.
7. Preserve V1 saves by adding migration defaults for new visual/audio settings
   without changing the schema's simulation collections.

## Architecture boundaries

- `src/domain`: authoritative records and validation.
- `src/simulation`: deterministic outcomes; never imports Three.js or browser
  APIs.
- `src/data`: repositories, import/export, Supabase, and local persistence.
- `src/state`: app orchestration and validated command dispatch.
- `src/scene`: R3F composition only.
- `src/scene/adapters`: pure, immutable state-to-read-model mapping.
- `src/scene/camera`: orthographic camera, bounds, pan, zoom, rotation, focus.
- `src/scene/entities`: procedural finished models for cattle, workers,
  vehicles, structures, parcels, fences, and props.
- `src/scene/animation`: visual state machines and interpolation that never
  complete domain tasks.
- `src/scene/navigation`: world/grid conversion and path presentation.
- `src/scene/effects`: selection, pooled feedback, lighting, and markers.
- `src/ui/game-hud`: DOM HUD, contextual dock, build controls, and mobile sheet.
- `src/assets`: stable manifest and runtime metadata.
- `scripts/assets`: deterministic generation and validation of local assets.

The renderer receives `GameState` as input and emits `Selection` or command
intents. It never writes cash, inventory, animal metrics, ownership, task
progress, availability, gate state, structure condition, vehicle condition,
sale readiness, or scenario progress.

## Coordinate and camera model

- One logical grid cell equals two world units.
- X increases east; Z increases south; Y is up.
- Gameplay pivots sit at ground center.
- The default orthographic view uses 45-degree yaw and approximately 55-degree
  pitch.
- Camera rotation is quantized to four 90-degree orientations.
- Pan and zoom are clamped to the visible parcel bounds.
- Selection focus changes camera target only.
- DOM overlays and build panels gate scene controls.
- Mobile uses one-finger selection and explicit rotate buttons; two-finger
  gestures are handled by the orbit control.

## Art direction

Modern Frontier Miniature uses warm cream, sun-baked sand, saddle leather, dry
sage, denim blue, rust red, turquoise, galvanized steel, charcoal, and brass.
Models are assembled from beveled reusable forms with authored proportions,
layered details, shared materials, and recognizable silhouettes. Lighting uses
one warm sun, hemisphere fill, restrained shadows, and simulation-time color
changes.

## Asset production

Blender is not available in the current environment, so the documented fallback
pipeline is authoritative:

- reusable procedural Three/R3F geometry modules;
- generated local SVG icon/preview assets;
- generated original WAV assets for UI and ranch feedback;
- stable semantic keys in `src/assets/manifest.ts`;
- deterministic generation under `scripts/assets`;
- validation of every manifest key and runtime path;
- no remote runtime assets or external art APIs.

If Blender is later available, authored replacements must preserve keys, scale,
pivots, material families, and animation names before GLB export and glTF
Transform optimization.

## Animation state machines

Worker visual states:

`idle -> planning -> walkingToSource -> collecting -> walkingToTarget -> working
-> completed -> idle`

Alternative states are `driving`, `waiting`, and `blocked`. The phase is derived
from authoritative task status and normalized progress. Visual animation cannot
advance or complete a task.

Cattle visual states are derived from movement tasks and animal needs:
`idle`, `look`, `walk`, `eat`, `drink`, `rest`, `agitated`, `chute`, and
`birth`. Ambient offsets stay inside the assigned corral and never update domain
coordinates.

Vehicles derive movement and wheel rotation from the assigned task's route and
progress. Loading or explicit debug state is the only presentation teleport.

## HUD layout

- Top-left: ranch crest, ranch name, day/time, data-mode chip.
- Top-center: compact interactive resource ribbon.
- Top-right: pause/1x/4x/12x, alerts, settings.
- Left edge: compact management rail.
- Bottom: contextual dock only while an entity is selected.
- Right: contextual inspector, closed by default; mobile bottom sheet.
- Build mode: lower-edge catalog and placement controls.
- Management destinations: large DOM overlay/surface opened explicitly.

The center and lower-middle playfield remain clear during ordinary play.

## Performance budgets

- Desktop target: 60 FPS at the default ranch.
- Mobile target: stable 30 FPS or better.
- Adaptive DPR by Auto/High/Medium/Low tier.
- Shared geometry/materials and instancing for ground detail, vegetation,
  fences, and repeated markers.
- Limited shadow casters and shadow resolution by quality tier.
- Pooled transient effects and distance-aware animation updates.
- No simulation changes by quality tier.
- Development-only diagnostics for FPS, frame time, draw calls, triangles,
  animation count, quality, speed, selection, and camera.

## Responsive strategy

- Desktop targets: 1366x768, 1440x900, and 1920x1080.
- Mobile targets: 360x800 and 390x844.
- Safe-area padding, touch targets of at least 44px, compact resource scrolling,
  collapsed tool rail, contextual bottom dock, and inspector bottom sheet.
- Explicit mobile rotation controls and visible low-power quality selection.
- Reduced-motion mode removes decorative looping and uses instant camera focus.

## Acceptance criteria

Completion requires:

1. Orthographic isometric 3D ranch and no legacy 2D renderer dependency.
2. Recognizable original procedural art for every required environment,
   structure, worker, cattle stage, and vehicle.
3. State-driven worker, cattle, gate, vehicle, inventory, damage, task, and
   build presentation.
4. Clickable world with accessible DOM equivalents and validated actions.
5. Four camera rotations, bounded pan/zoom, focus, reset, mobile controls, and
   overlay input gating.
6. Build ghost, footprint, rotation, validation reason, confirm, and cancel.
7. Game HUD and all V1 management destinations on desktop and mobile.
8. Optional local audio, persisted mute/volume, and no autoplay.
9. Auto/High/Medium/Low quality tiers and development diagnostics.
10. V1 tests plus the 17 V2 integration guarantees.
11. Required V2 browser flows and twelve reviewed screenshots.
12. Passing original and V2 validation gates, production build, and private
    Sites deployment from the exact validated commit.

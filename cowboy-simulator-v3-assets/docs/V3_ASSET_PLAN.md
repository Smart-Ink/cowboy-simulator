# Cowboy Simulator V3 Asset Plan

Version: 0.1  
Production model: gated, revision-safe, seed-first

## 1. Scope

This package replaces unfinished primitive visuals with illustrated 2D assets while preserving the existing 3D ranch, simulation, world coordinates, pathfinding, selection, pan, zoom, and orthographic camera.

Included:

- art direction and production specifications;
- branding, HUD, UI frames, icons, actors, structures, vehicles, props, effects, and textures;
- source and runtime separation;
- machine-readable manifests;
- contact sheets and animation previews;
- integration instructions for Codex.

Excluded:

- simulation redesign;
- gameplay task completion driven by animation;
- pathfinding or 3D-world code;
- functional UI text baked into images;
- unapproved large animation production.

## 2. Production gates

| Phase | Deliverable | Exit criterion |
| --- | --- | --- |
| 0. Inventory | screenshots, repository assets, camera and scale samples | references catalogued; conflicts noted |
| 1. Art system | art bible, palette, dimensions, naming, manifests | technical and visual contract documented |
| 2. Style lock | direction board plus representative candidate assets | user approves one coherent direction |
| 3. Seed lock | neutral and four directional seeds for each actor | identity, direction, scale, lighting approved |
| 4. Strip production | complete action strip per approved directional seed | identity and action pass at source scale |
| 5. Normalization | fixed frames, shared scale, bottom-center anchor | preview and in-engine placement pass |
| 6. Runtime packaging | optimized runtime files and final manifest | no gaps mislabeled; Codex handoff verified |

Current production stops at Phase 2 until explicit approval.

## 3. First style-lock batch

The first batch tests the widest possible design range with the fewest assets.

### Branding

- ranch crest;
- compact HUD crest;
- loading emblem.

### UI foundation

- primary overlay;
- compact modal;
- inspector;
- tooltip;
- title plate;
- button family in default, hover, pressed, disabled, and selected states;
- tabs;
- resource badge;
- status chip;
- progress bar;
- notification frame.

### Icons

- resource family;
- time controls;
- management launcher;
- confirm/cancel/navigation controls.

### Actor seeds

- Capataz neutral seed;
- Mano derecha neutral seed;
- female calf, male calf, heifer, steer, cow, and bull neutral seeds.

### World seeds

- warehouse;
- water tank;
- feeder;
- trough;
- gate;
- fence;
- cattle chute;
- tractor;
- pickup;
- ranch dirt;
- compacted path.

### Review outputs

- complete direction board;
- isolated candidate contact sheet;
- HUD composition over a ranch-scene placeholder or supplied screenshot;
- 100%, 50%, and intended-size checks.

Style-lock candidates are not runtime-ready assets.

## 4. Controlled production batches after approval

### Batch A — Branding and HUD foundation

Finalize the three branding marks, UI frames, state families, nine-slice metadata, and HUD layout previews.

### Batch B — Navigation and state icons

Finalize resource, time, launcher, contextual action, marker, and status icons. Validate at 16, 24, 32, and 48 px.

### Batch C — Worker seeds

For each worker:

1. approve neutral 512 px source;
2. create and approve `ne`, `se`, `sw`, `nw` idle seeds;
3. confirm identical clothing, equipment, light direction, and proportions;
4. lock source IDs in manifest.

### Batch D — Worker motion

Generate one complete strip at a time from its approved directional seed. Suggested order:

1. idle;
2. walk;
3. carry;
4. inspect/work;
5. fill feeder and trough;
6. repair and treatment;
7. chute;
8. vehicle transitions;
9. completion, blocked, and low energy.

Each strip must be reviewed before the next action family.

### Batch E — Cattle seeds and motion

Lock silhouettes in age order: calves, heifer/steer, cow/bull. Then create idle and walk before resource interactions and state animations.

### Batch F — Structures, vehicles, and props

Finalize world scale against supplied camera captures. Create fill/damage/open states from one approved base asset rather than unrelated generations.

### Batch G — Effects and textures

Effects are tested over light dirt, dark UI, cattle, and metal. Textures pass 3 × 3 repeat and mip-distance tests.

### Batch H — Runtime optimization

Create atlases only after all child assets in a family are approved. Preserve standalone files in `source/`.

## 5. Sprite workflow

For each worker, animal, or animated vehicle:

1. Generate one neutral seed on a flat removable background.
2. Remove the background and validate alpha edges.
3. Refine until the user marks it `approved-source`.
4. Produce four directional idle seeds.
5. Build a larger transparent edit canvas around each approved directional seed.
6. Generate the full animation strip in one edit request.
7. Detect the union of visible bounds across all slots.
8. Normalize with one scale and bottom-center anchor.
9. Optionally lock frame 01 to the exact approved directional seed.
10. Render a preview sheet and an animated preview.
11. Review in the live isometric ranch.
12. Promote to `runtime-ready` only after approval.

No frame-by-frame generation is permitted unless the user explicitly accepts the consistency risk.

## 6. Dimensions

| Asset family | Source | Runtime target |
| --- | --- | --- |
| Actor seed | 512 × 512 RGBA PNG | 256 × 256 PNG/WebP |
| Actor strip | `frames × 512` by 512 | individual 256 × 256 frames or atlas |
| Portrait | 512 × 512 RGBA PNG | 256 × 256 WebP |
| Structure seed | 1024 × 1024 RGBA PNG | 512–1024 px long edge |
| Vehicle seed | 768 × 768 RGBA PNG | 384–512 px frame |
| Icon | 256 × 256 RGBA PNG master | 24–128 px or atlas |
| UI frame | 512–1024 px RGBA PNG | nine-slice source |
| Tile texture | 1024 × 1024 seamless | 256–512 px WebP/PNG |
| Effect frame | 512 × 512 RGBA PNG | 128–256 px frame |

Runtime size is validated in-engine rather than inferred solely from pixels.

## 7. Direction and anchor metadata

Every directional sprite record includes:

- `direction`: `ne`, `se`, `sw`, or `nw`;
- `anchor`: `bottom-center (0.5,1.0)`;
- source and runtime dimensions;
- exact frame count;
- source revision;
- approval and normalization status.

Animation sheets cannot combine directions.

## 8. UI window plan

The following surfaces share scalable frame families:

- ranch overview;
- cattle roster;
- animal detail;
- resources;
- task board;
- worker detail;
- machinery;
- finances;
- scenarios;
- build catalog;
- settings;
- save import/export;
- confirmation;
- warning.

Each frame family receives:

- source image;
- nine-slice JSON;
- safe-padding measurement;
- small, medium, and large stretch preview;
- light and dark content contrast review;
- mobile breakpoint example.

## 9. Runtime optimization targets

- Prefer lossless WebP for opaque or clean illustrated assets when browser support and decode performance are validated.
- Keep PNG for assets where alpha-edge behavior or tooling requires it.
- Use atlases by update cadence and material family; do not put every game asset into one atlas.
- Leave 2–4 px extrusion around atlas sprites to avoid filtering bleed.
- Generate 1× and optional 2× HUD assets for device-pixel-ratio testing.
- Record atlas coordinates in generated metadata; the manifest remains the stable semantic lookup.

## 10. Status and approval policy

Production status:

- `planned`: specified but not generated;
- `concept`: exploratory visual not suitable as a source;
- `candidate`: generated and awaiting review;
- `approved-source`: exact source approved for derivation;
- `normalized`: fixed dimensions, shared scale, and anchor validated;
- `runtime-ready`: integration file validated;
- `rejected`: kept for audit but not used;
- `superseded`: replaced by a newer approved revision.

Approval status:

- `not-reviewed`;
- `needs-revision`;
- `approved`;

Only the user can move a visual candidate to `approved`.

## 11. Revision handling

- Approved files are immutable.
- A changed generation becomes a new revision.
- Source and runtime revisions remain traceable.
- Manifest rows are appendable; do not destroy rejected or superseded history.
- Contact sheets label asset ID and revision outside the source artwork.

## 12. Validation checklist

### Visual

- same identity and markings;
- stable silhouette and proportions;
- correct light direction;
- correct isometric angle;
- readable at runtime size;
- no text, watermark, poster layout, or scenery;
- no close imitation of genre references.

### Technical

- expected dimensions and frame count;
- RGBA where required;
- clean transparent corners and edges;
- equal strip slots;
- shared scale;
- bottom-center anchor;
- correct filename and revision;
- manifest source/runtime paths exist where status requires them.

### UI

- live ranch remains visible;
- center and lower-middle playfield remain clear;
- no camera/world interaction beneath modals;
- touch, keyboard, pointer, and reduced-motion behavior defined;
- no functional text baked into art.


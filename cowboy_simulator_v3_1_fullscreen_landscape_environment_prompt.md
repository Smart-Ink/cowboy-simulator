# COWBOY SIMULATOR V3.1 — FULL-SCREEN GAME SHELL, LANDSCAPE MOBILE, AND ILLUSTRATED ENVIRONMENT PASS

You are Codex acting as the lead browser-game engineer, React Three Fiber engineer, game UI engineer, sprite-integration engineer, technical artist, performance engineer, QA engineer, and release engineer for this repository.

The repository already contains:

- a functional Cowboy Simulator V1 simulation;
- a V2 isometric 3D ranch world;
- a V3 2.5D sprite and asset-integration system;
- authoritative cattle, workers, tasks, resources, vehicles, structures, finances, scenarios, persistence, and real/simulation data isolation;
- a generated V3 missing-assets report;
- a small set of approved user-provided assets already integrated.

This task is the next corrective pass.

The current implementation still looks too much like a web application containing a game canvas because:

- the desktop header occupies permanent layout space above the ranch;
- the desktop navigation rail occupies permanent layout space beside the ranch;
- the mobile header and resource row occupy permanent space;
- the mobile navigation occupies permanent space below the ranch;
- management windows remain too opaque and app-like;
- the floor and parcel tiles do not visually match the approved illustrated sprites.

Correct these issues now.

Do not wait for the entire missing-asset library to be generated.

The intended result is:

- one full-screen live ranch camera;
- all HUD elements floating over the ranch;
- all management surfaces opening over the ranch;
- landscape-only mobile gameplay;
- a cohesive illustrated 2.5D terrain and environment matching the sprites;
- no change to authoritative mechanics.

---

## 1. Operating mode

Work autonomously and complete this pass in the current repository.

Follow this sequence:

1. Inspect the repository and current V3 implementation.
2. Run the current validation suite and production build.
3. Inspect:
   - the current desktop shell;
   - the current mobile shell;
   - the current ranch viewport mounting behavior;
   - current overlay and modal behavior;
   - current terrain materials;
   - current asset manifest;
   - the V3 missing-assets report;
   - approved user-provided UI and sprite assets.
4. Create or update:
   - `docs/V3_UI_SLOT_SPEC.md`;
   - `docs/V3_ENVIRONMENT_SPEC.md`;
   - `docs/V3_ASSET_INTEGRATION.md`;
   - `AGENTS.md`.
5. Refactor the game shell.
6. Implement landscape-only mobile gameplay.
7. Implement the illustrated terrain/environment harmonization pass.
8. Produce targeted UI and environment missing-asset reports.
9. Run tests, Playwright, screenshot review, and production build.
10. Repair issues found.
11. Leave the repository runnable without external credentials.
12. Report actual results and genuine limitations.

Do not stop after planning, mockups, CSS sketches, or one viewport.

Do not alter authoritative mechanics, persistence, task logic, finance rules, or real/simulation isolation.

---

## 2. Preservation contract

Preserve all existing working game systems:

- cattle lifecycle;
- health, hunger, thirst, stress, weight, condition, reproduction, pregnancy, and sale readiness;
- resources and consumption;
- workers, skills, energy, availability, and wages;
- tasks, task validation, task progression, blocking, completion, and failure;
- gates, corrals, paths, cattle movement, and worker movement;
- vehicles, fuel, condition, and maintenance;
- finances, purchases, construction, sales, and parcel expansion;
- scenarios;
- save/import/export;
- local persistence;
- Supabase persistence;
- deterministic simulation;
- seeded randomness;
- `simulation` versus `real` data isolation.

The renderer and UI may visualize and interpolate state. They may not independently decide gameplay outcomes.

Opening or closing a HUD element, overlay, modal, or orientation gate must never reset or remount the authoritative game state.

---

## 3. Full-screen ranch architecture

The ranch viewport must occupy the complete browser viewport.

Use:

```css
width: 100vw;
height: 100dvh;
position: absolute;
inset: 0;
```

The ranch must extend beneath every HUD, menu, window, inspector, notification, and modal.

Implement a persistent shell equivalent to:

```tsx
<GameShell>
  <PersistentRanchViewport />
  <HudLayer />
  <OverlayWindowLayer />
  <ContextualLayer />
  <NotificationLayer />
  <ModalLayer />
  <OrientationGate />
</GameShell>
```

### Mandatory shell rules

1. `PersistentRanchViewport` remains mounted while menus open or close.
2. The ranch viewport uses the entire viewport.
3. No permanent header, footer, sidebar, rail, or navigation surface may reduce the ranch width or height.
4. The HUD root may cover the viewport, but should use `pointer-events: none`.
5. Individual interactive HUD clusters must use `pointer-events: auto`.
6. Camera/world input must remain active in unobstructed areas.
7. Camera/world input must be disabled behind blocking modals.
8. The center and lower-middle ranch area must remain mostly clear during normal play.
9. Opening management surfaces must not navigate to a separate page that replaces the ranch.
10. Existing route logic may remain for deep-linking only if the same persistent scene stays mounted.

Remove layout space currently reserved for:

- desktop top header;
- desktop left navigation rail;
- mobile top application header;
- mobile resource row;
- mobile bottom navigation.

Convert them into floating game-HUD clusters.

---

## 4. Desktop HUD composition

Create a game-like desktop HUD over the ranch.

### Top-left cluster

Display:

- ranch crest;
- ranch name;
- current day and time;
- `simulation` or `real` mode;
- optional compact scenario progress.

This should be a compact illustrated cluster, not a full-width header section.

### Top-center resource ribbon

Display clickable resource counters for:

- cash;
- water;
- total feed;
- diesel;
- gasoline;
- cattle count.

Requirements:

- compact;
- visually grouped;
- live DOM text;
- resource increases/decreases animate;
- shortages show an alert treatment;
- clicking a resource opens the relevant overlay window;
- no permanent horizontal block spanning the full screen.

### Top-right controls

Display:

- pause/play;
- 1×;
- 4×;
- 12×;
- alerts;
- sound;
- quality;
- settings.

### Management launcher

Replace the current full-height navigation rail with a compact floating launcher positioned at the left edge or lower-left.

It must open:

- ranch;
- cattle;
- resources;
- tasks;
- workers;
- machinery;
- finances;
- scenarios;
- settings;
- build mode.

Use icon-first illustrated controls with labels on hover/focus or when expanded.

### Contextual action dock

When a world entity is selected, show only relevant high-value actions.

Possible actions:

- inspect;
- focus;
- assign;
- move;
- feed;
- refill;
- vaccinate;
- medicate;
- tag;
- pregnancy check;
- sell;
- open/close gate;
- repair;
- maintain;
- refuel;
- build;
- purchase parcel.

Place the dock near the lower edge without covering the lower-middle world excessively.

### Inspector

Use a collapsible translucent inspector on the right.

It should:

- open only when needed;
- preserve ranch visibility;
- provide details, history, status, and valid actions;
- not become a permanent opaque sidebar.

---

## 5. Overlay window system

Replace app-style management screens with translucent illustrated game windows over the live ranch.

Required windows:

- ranch overview;
- cattle roster;
- animal details;
- resources;
- task board;
- worker details;
- machinery;
- finances;
- scenarios;
- build catalog;
- settings;
- import/export;
- confirmations;
- warnings.

### Overlay rules

1. The ranch remains visible behind the window.
2. Use custom frame hooks and nine-slice support.
3. Use the approved primary overlay frame where available.
4. Do not stretch an entire raster frame as one image.
5. Keep functional text as live DOM text.
6. Avoid full opaque white, black, or beige backgrounds.
7. Use translucent internal fills with stronger readable borders.
8. Use backdrop blur only when performance-safe.
9. The user must still understand the ranch context behind the window.
10. World input is allowed beside nonblocking windows.
11. Blocking dialogs disable world and camera input.
12. Escape closes the topmost surface.
13. Focus must restore correctly.
14. Prevent duplicate copies of the same management window.
15. Do not open every panel at once.

Preferred hierarchy:

1. persistent HUD;
2. one primary management window;
3. optional contextual inspector;
4. transient notifications;
5. blocking modal.

---

## 6. Landscape-only mobile gameplay

Treat Cowboy Simulator as a landscape-oriented mobile game.

Do not optimize the playable interface for portrait mode.

### Primary mobile targets

- 844 × 390;
- 800 × 360;
- 896 × 414;
- 932 × 430;
- similar modern landscape phone dimensions.

### Tablet landscape targets

- 1024 × 768;
- 1180 × 820;
- 1366 × 1024.

### Landscape requirements

1. Ranch viewport occupies `100vw × 100dvh`.
2. No permanent header, footer, sidebar, or navigation reduces the ranch viewport.
3. All HUD surfaces float over the ranch.
4. Respect:
   - `safe-area-inset-left`;
   - `safe-area-inset-right`;
   - `safe-area-inset-top`;
   - `safe-area-inset-bottom`.
5. Use compact horizontal HUD clusters.
6. Do not use portrait-style stacked cards.
7. Do not use the previous portrait bottom navigation.
8. Do not use tall portrait bottom sheets as the primary management surface.
9. Use:
   - compact side panels;
   - centered translucent windows;
   - anchored popovers;
   - short bottom trays;
   - collapsible inspectors.
10. Preserve visible ranch space while menus are open.
11. Use touch-friendly hit targets.
12. Support one-finger selection and two-finger pan/zoom.
13. Keep the isometric camera fixed or limited according to the sprite-direction contract.
14. Gate camera input when interacting with overlays.
15. Avoid accidental selection while panning through a drag threshold.

### Recommended mobile-landscape composition

- top-left: crest, ranch name, day/time, and data mode;
- top-center: compact or horizontally compressible resource ribbon;
- top-right: pause/play, speed, alerts, sound, and settings;
- left edge or lower-left: compact management launcher;
- bottom-center or bottom-right: contextual action dock;
- right side: collapsible inspector or management window.

### Portrait behavior

When viewport height exceeds viewport width:

1. Show a polished full-screen rotate-device gate.
2. Use ranch branding and an illustrated rotate-device icon.
3. Do not attempt to render the playable HUD in portrait.
4. Pause or gate world input while the orientation message is visible.
5. Preserve simulation and save state.
6. Resume the same ranch scene when landscape returns.
7. Do not remount or reset the simulation.
8. Request landscape orientation only where supported and after an appropriate user interaction.
9. Handle denied orientation-lock requests gracefully.

Create reusable orientation hooks/components for:

- orientation detection;
- viewport changes;
- browser chrome resizing;
- safe-area updates;
- input gating;
- optional landscape lock.

---

## 7. Environment harmonization goal

The approved illustrated sprites currently appear visually disconnected from the terrain.

The existing floor reads as:

- dark;
- flat;
- highly repetitive;
- strongly divided into square tiles;
- more like a prototype board than a ranch landscape.

Correct the environment so sprites, terrain, structures, shadows, and effects belong to one illustrated 2.5D world.

Keep the existing:

- terrain geometry;
- grid coordinates;
- parcel ownership;
- parcel adjacency;
- pathfinding;
- construction footprints;
- navigation rules;
- interaction logic.

Replace only the unfinished visual treatment.

---

## 8. Illustrated terrain material system

Integrate approved user-provided environment textures when available.

Support and request manifest IDs equivalent to:

- `texture.ranch-dirt.base`;
- `texture.ranch-dirt.variant-01`;
- `texture.ranch-dirt.variant-02`;
- `texture.compacted-path`;
- `texture.dry-grass-transition`;
- `texture.corral-worn-ground`;
- `texture.trough-mud`;
- `decal.tire-tracks`;
- `decal.hoof-marks`;
- `decal.dry-grass-small`;
- `shadow.worker`;
- `shadow.cattle`;
- `shadow.vehicle`;
- `shadow.structure-small`.

### Terrain requirements

1. Connected owned parcels should read as one continuous ranch landscape.
2. Do not show a permanent heavy checkerboard.
3. Logical parcel boundaries must remain available for interaction.
4. Strong parcel boundaries should appear only during:
   - hover;
   - selection;
   - land purchase;
   - build mode;
   - placement validation.
5. Unowned terrain should be distinguished through:
   - restrained desaturation;
   - subtle darkening;
   - edge treatment;
   - sparse boundary markers.
6. Do not make unowned land nearly black.
7. Use subtle material variation to avoid obvious repeated tiles.
8. Add compacted paths.
9. Add worn corral ground.
10. Add mud treatment around troughs and water infrastructure.
11. Add restrained decals:
    - dry grass;
    - small rocks;
    - hoof marks;
    - tire tracks.
12. Decorative decals must not affect pathfinding unless explicitly represented by gameplay.
13. Selection rings and task markers must remain readable on every terrain variant.
14. Avoid expensive displacement or dense terrain geometry.
15. Use atlases, shared materials, instancing, decals, and batching efficiently.

### Contact grounding

Add illustrated or procedural contact shadows beneath:

- workers;
- cattle;
- vehicles;
- sprite-based structures;
- small props.

Shadows must:

- match the sprite lighting direction;
- remain soft;
- be performance-conscious;
- avoid obvious floating;
- avoid looking like unrelated black ellipses.

### Lighting match

Align:

- ground brightness;
- sprite brightness;
- saturation;
- color temperature;
- shadow softness;
- light direction;
- ambient shadow color.

Do not apply lighting that makes the sprites look pasted onto the scene.

---

## 9. Parcel and build-mode treatment

Normal play:

- hide heavy grid borders;
- use subtle terrain continuity;
- preserve interaction through invisible or low-visibility proxies.

Parcel hover:

- show a restrained outline or glow.

Parcel selection:

- show a clear but thematic selected treatment.

Purchase mode:

- owned, purchasable, unavailable, and selected parcels must be clearly distinguishable.

Build mode:

- show:
  - footprint;
  - valid placement;
  - invalid placement;
  - exact invalid reason;
  - ownership boundaries;
  - collision/occupancy conflict;
  - rotation state.

The environment treatment must not obscure placement validation.

---

## 10. Asset workflow for this pass

Do not wait for all missing worker, cattle, or animation assets.

Use asset priority:

1. approved user-provided assets;
2. approved existing assets;
3. coherent CSS/SVG/procedural fallbacks;
4. minimal temporary fallback.

Preserve originals.

Write optimized or converted files to:

```text
public/assets/v3/runtime/
```

Create targeted reports:

```text
.logs/v3-ui-missing-assets.md
.logs/v3-environment-missing-assets.md
.logs/v3-asset-report.json
```

The UI report must list exact missing IDs for:

- HUD frames;
- resource badges;
- time-control frame;
- management launcher;
- contextual dock;
- inspector;
- overlay windows;
- mobile-landscape variants;
- rotate-device gate;
- buttons;
- tabs;
- notifications;
- icons.

The environment report must list exact missing IDs for:

- terrain textures;
- paths;
- corral ground;
- trough mud;
- decals;
- parcel treatments;
- build-mode treatments;
- contact shadows;
- structure materials.

Do not mix these targeted reports with the large animation backlog.

---

## 11. Documentation deliverables

Create `docs/V3_UI_SLOT_SPEC.md` with:

- desktop HUD cluster dimensions;
- landscape-mobile HUD cluster dimensions;
- tablet landscape dimensions;
- icon runtime sizes;
- button runtime sizes;
- frame sizes;
- nine-slice corner sizes;
- content-safe padding;
- overlay opacity guidance;
- breakpoints;
- safe-area behavior;
- screenshots annotated with required asset IDs;
- portrait behavior documented only as the rotate-device gate.

Create `docs/V3_ENVIRONMENT_SPEC.md` with:

- material palette;
- texture IDs;
- runtime tiling scales;
- terrain variation rules;
- parcel-state presentation;
- path and corral-ground rules;
- decal density;
- contact-shadow sizes;
- light direction;
- performance constraints;
- asset gaps.

Update `docs/V3_ASSET_INTEGRATION.md` and the runtime manifest.

---

## 12. Accessibility and input

Provide:

- keyboard-accessible HUD;
- keyboard-accessible overlays;
- clear focus states;
- Escape behavior;
- accessible labels for icon-only controls;
- color-independent status signals;
- reduced-motion behavior;
- DOM alternatives to canvas-only selection;
- disabled-action explanations;
- correct focus restoration;
- safe modal input gating.

Portrait orientation gate must be accessible and explain that landscape orientation is required.

---

## 13. Performance requirements

Target:

- 60 FPS on a typical modern desktop;
- stable 30 FPS or better on a representative mid-range mobile device in landscape.

Use:

- shared materials;
- texture atlases;
- instancing;
- decal pooling;
- adaptive device pixel ratio;
- frustum culling;
- limited dynamic shadows;
- sprite contact shadows;
- reduced animation/update rates for distant objects;
- lazy loading for noncritical UI art;
- cleanup and disposal;
- reduced rendering when the tab is hidden.

Do not use:

- expensive terrain displacement;
- dense grass geometry;
- unbounded transparent planes;
- broad React rerenders every frame;
- heavy full-screen postprocessing;
- giant uncompressed textures.

Quality tiers may alter visual density but not mechanics.

---

## 14. Browser testing

Use Playwright.

Because the game uses WebGL and illustrated overlays, screenshot review is mandatory.

Save screenshots under:

```text
.logs/screenshots/v3.1/
```

### Desktop screenshots

Capture:

1. full-screen ranch with floating HUD;
2. cattle overlay with ranch visible;
3. right-side inspector;
4. management launcher expanded;
5. selected worker and contextual dock;
6. normal illustrated terrain;
7. unowned terrain;
8. parcel selection;
9. valid build placement;
10. invalid build placement;
11. corral ground and trough mud;
12. sprites grounded with contact shadows;
13. evening or alternate lighting state;
14. blocking confirmation modal.

### Mobile-landscape screenshots

Capture:

1. 844 × 390 initial ranch HUD;
2. 844 × 390 selected animal;
3. 844 × 390 contextual action dock;
4. 844 × 390 cattle management window;
5. 844 × 390 inspector with visible ranch;
6. 844 × 390 management launcher;
7. 844 × 390 build mode;
8. 800 × 360 compact HUD;
9. 1024 × 768 tablet landscape.

### Portrait gate screenshot

Capture:

- 390 × 844 rotate-device gate.

### Screenshot review criteria

Review for:

- ranch filling the viewport;
- no reserved header/sidebar/footer space;
- HUD clusters floating correctly;
- ranch visibility behind overlays;
- excessive opacity;
- frame stretching;
- UI clipping;
- safe-area issues;
- sprite grounding;
- alpha halos;
- terrain/sprite palette mismatch;
- heavy checkerboard appearance;
- dark unowned land;
- unreadable parcel states;
- unreadable icons;
- mobile obstruction;
- camera input leaking through blocking modals;
- scene remounting or flicker during orientation changes.

Repair critical findings and rerun.

---

## 15. Required automated tests

Preserve all V1, V2, and V3 tests.

Add tests proving:

1. the ranch scene remains mounted while overlays open and close;
2. the desktop HUD does not reduce the ranch viewport dimensions;
3. the mobile-landscape HUD does not reduce the ranch viewport dimensions;
4. portrait orientation shows the rotation gate;
5. returning to landscape preserves the same simulation state;
6. orientation changes do not reset or remount the authoritative simulation;
7. blocking modals gate camera input;
8. nonblocking overlays allow world interaction outside their bounds;
9. management actions still dispatch authoritative commands;
10. parcel logic is unchanged by the terrain material pass;
11. build validation is unchanged;
12. unowned/owned states remain logically correct;
13. texture and decal presentation do not mutate simulation state;
14. missing UI assets resolve to compatible fallbacks;
15. missing environment assets resolve to compatible fallbacks;
16. manifest paths validate;
17. local demo mode still works without credentials;
18. real/simulation isolation remains intact.

---

## 16. Required commands

Keep or add scripts equivalent to:

- `dev`;
- `build`;
- `start`;
- `lint`;
- `typecheck`;
- `test`;
- `test:e2e`;
- `test:e2e:v3.1`;
- `assets:validate`;
- `assets:report`;
- `format`;
- `validate`;
- `validate:v3.1`.

---

## 17. Acceptance criteria

Do not consider this pass complete until:

1. The ranch occupies the complete viewport on desktop.
2. The ranch occupies the complete viewport on mobile landscape.
3. The desktop header no longer reserves vertical layout space.
4. The desktop navigation rail no longer reserves horizontal layout space.
5. The mobile header/resource row no longer reserves vertical layout space.
6. The mobile bottom navigation no longer reserves vertical layout space.
7. All HUD elements float over the ranch.
8. All management surfaces open over the persistent ranch.
9. The ranch scene does not remount when overlays open.
10. Mobile gameplay is designed for landscape.
11. Portrait only shows a rotate-device gate.
12. Orientation changes preserve simulation state.
13. Overlay windows look like game UI rather than app pages.
14. Functional text remains live DOM text.
15. The floor visually matches the approved illustrated sprites.
16. Owned terrain reads as a continuous ranch rather than a dark checkerboard.
17. Unowned terrain is distinct but not nearly black.
18. Parcel boundaries remain clear during hover, selection, purchase, and build mode.
19. Paths, corral wear, trough mud, and restrained decals are present.
20. Sprites have convincing contact grounding.
21. Lighting and saturation are harmonized.
22. Desktop and mobile-landscape screenshots pass review.
23. Existing mechanics and persistence tests still pass.
24. Real/simulation isolation still passes.
25. Production build passes.
26. Local demo mode works without credentials.
27. Targeted UI and environment missing-asset reports are generated.
28. No required interaction is fake or unfinished.

---

## 18. Final report

Before handing back control:

1. run the original validation suite;
2. run `validate:v3.1`;
3. run the production build;
4. run desktop browser flows;
5. run mobile-landscape browser flows;
6. run portrait orientation-gate flow;
7. inspect screenshots;
8. search for TODO, FIXME, dead page navigation, layout space reserved outside the ranch, broken asset IDs, and direct renderer mutations;
9. verify the scene does not remount;
10. verify authoritative state survives orientation changes;
11. update documentation.

Then report:

- shell changes;
- desktop HUD architecture;
- landscape-mobile architecture;
- overlay-window behavior;
- portrait orientation behavior;
- environment/material changes;
- assets integrated;
- fallbacks created;
- targeted missing-asset reports;
- commands run and actual results;
- screenshots created;
- performance observations;
- genuine remaining limitations.

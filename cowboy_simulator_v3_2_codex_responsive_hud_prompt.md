# COWBOY SIMULATOR V3.2 — RESPONSIVE GAME HUD, OVERLAY COMPOSITION, AND CLUTTER REMOVAL

You are Codex acting as the lead browser-game UI engineer, React Three Fiber integration engineer, responsive-layout engineer, accessibility engineer, performance engineer, QA engineer, and release engineer for this repository.

The repository already contains:

- the authoritative Cowboy Simulator mechanics;
- a persistent isometric 2.5D ranch scene;
- V3 sprite and asset-manifest infrastructure;
- a full-screen ranch shell;
- landscape-only mobile gameplay;
- translucent management overlays;
- an illustrated terrain/environment pass;
- a missing-assets reporting system.

This task is a focused **V3.2 interface composition and responsive-layout correction**.

The current build is functionally closer to the intended game, but the HUD still has several problems:

- some desktop clusters overlap or compete for the same screen region;
- mobile-landscape HUD clusters are crowded and sometimes overlap;
- management windows can occupy too much of the ranch view;
- several controls still resemble app or website components;
- button, table, filter, and card spacing is not consistently game-like;
- the same visual density is being used across very different landscape widths;
- fallback UI elements do not always respect the future asset-slot contract;
- camera and build controls compete with contextual actions;
- some low-priority controls remain permanently visible when they should collapse.

Correct those problems without changing authoritative mechanics.

---

## 1. Operating mode

Work autonomously in the current repository.

Follow this sequence:

1. Inspect the current V3.1 desktop, tablet-landscape, and phone-landscape layouts.
2. Run the existing validation suite and production build.
3. Review current screenshots and reproduce all visible overlap and clutter issues.
4. Inspect:
   - `docs/V3_UI_SLOT_SPEC.md`;
   - `docs/V3_ENVIRONMENT_SPEC.md`;
   - `docs/V3_ASSET_INTEGRATION.md`;
   - the runtime asset manifest;
   - `.logs/v3-ui-missing-assets.md`;
   - `.logs/v3-environment-missing-assets.md`;
   - current HUD, overlay, modal, inspector, build-mode, and camera-control components.
5. Create or update:
   - `docs/V3_2_RESPONSIVE_HUD_SPEC.md`;
   - `docs/V3_2_OVERLAY_BEHAVIOR.md`;
   - `AGENTS.md`.
6. Implement the responsive layout system and overlap prevention.
7. Preserve user-provided assets and existing nine-slice integration.
8. Run Playwright at all required viewports.
9. Capture screenshots and inspect them visually.
10. Fix all critical and high-severity layout issues.
11. Run the full validation and production build.
12. Report actual results and genuine limitations.

Do not stop after creating CSS tokens or one viewport fix.

Do not change game rules, simulation timing, persistence, finances, task outcomes, cattle behavior, or data-mode isolation.

---

## 2. Preservation contract

Preserve:

- the persistent ranch scene;
- the authoritative domain and simulation layers;
- all existing commands and validation;
- local and Supabase persistence;
- real/simulation isolation;
- V3 sprite runtime;
- asset manifest IDs;
- terrain and parcel logic;
- build validation;
- current approved user assets.

UI state may control:

- visibility;
- expanded/collapsed state;
- selected overlay;
- focus;
- responsive density mode;
- local menu animation;
- temporary placement of non-authoritative HUD clusters.

UI state may not independently modify gameplay data.

---

## 3. Core layout principle

The ranch is the primary visual surface.

Every HUD element must justify the amount of ranch it obscures.

During normal play:

- keep the center clear;
- keep the lower-middle mostly clear;
- avoid permanent full-width bars;
- avoid permanent full-height rails;
- avoid equal-weight clusters around every edge;
- do not show every possible control simultaneously;
- reveal secondary controls contextually or through expansion.

The interface must look like a management game HUD, not a responsive admin dashboard.

---

## 4. Responsive layout engine

Implement explicit responsive layout profiles instead of relying on one fluid layout.

Required profiles:

```ts
type HudDensity =
  | "desktop-spacious"
  | "desktop-compact"
  | "tablet-landscape"
  | "phone-landscape-wide"
  | "phone-landscape-compact";
```

Recommended viewport mapping:

- `desktop-spacious`: width >= 1600 and height >= 850;
- `desktop-compact`: width >= 1180;
- `tablet-landscape`: width 960–1179 or larger tablet aspect ratios;
- `phone-landscape-wide`: width 840–959 and height <= 500;
- `phone-landscape-compact`: width < 840 or height <= 380.

Use actual available dimensions and aspect ratio, not user-agent detection.

Support browser zoom and dynamic viewport changes.

### Required layout-system behavior

1. Every HUD cluster declares:
   - preferred anchor;
   - minimum width;
   - preferred width;
   - maximum width;
   - collapse priority;
   - compact variant;
   - hidden/overflow-menu behavior.
2. HUD clusters must never overlap each other.
3. HUD clusters must stay within safe-area bounds.
4. Overlays must avoid critical persistent HUD regions.
5. The system must recompute on resize and orientation changes.
6. Avoid layout thrashing and frame-by-frame React reflow.
7. Use CSS grid/flex/container queries where appropriate.
8. Do not solve overlap by shrinking text below readable sizes.
9. Do not solve overlap by covering the ranch with one opaque container.

Create a development-only HUD slot overlay that shows:

- safe areas;
- active density profile;
- cluster bounds;
- overlap warnings;
- overlay bounds;
- protected playfield area.

Do not expose it in production by default.

---

## 5. Desktop composition

### Desktop spacious

Use:

- top-left: ranch identity cluster;
- top-center: resource ribbon;
- top-right: time/system cluster;
- left/lower-left: collapsed management launcher;
- right: optional inspector;
- bottom-center or bottom-right: contextual actions;
- bottom-left: camera controls only when useful;
- bottom-right: performance/debug only in development.

### Desktop compact

When the three top clusters cannot fit safely:

1. reduce decorative padding;
2. hide redundant labels while retaining icons and values;
3. collapse low-priority resource detail;
4. move scenario/mode secondary text into a tooltip or expandable identity panel;
5. combine sound, quality, and settings behind one system button;
6. never overlap the top-center and top-right clusters.

### Desktop overlap corrections

- The identity cluster must not collide with construction controls.
- Construction controls should appear contextually below or near the identity cluster, not as a competing permanent top row.
- The foreman/priorities chip must not compete with the inspector.
- When the inspector is open, the foreman chip should collapse or move to a notification area.
- Camera controls and contextual actions must occupy separate slots.
- The context action dock must not cover interaction hints.
- Performance/debug controls must not be visible in production unless explicitly enabled.

---

## 6. Landscape-phone composition

The current landscape-phone implementation is too dense. Redesign it around priority and disclosure.

### Persistent phone-landscape HUD budget

During normal play, persist only:

- compact identity/time cluster;
- compact resource summary;
- compact time/alerts cluster;
- one management launcher button;
- contextual actions only when selected.

Everything else must be collapsible or contextual.

### Phone-landscape layout

Recommended structure:

- top-left: compact crest + day/time; hide full ranch subtitle by default;
- top-center: 3–4 highest-priority resource values, with a `+` or expand control for the rest;
- top-right: pause/play, speed, alerts, and one system menu;
- left-middle or lower-left: one management launcher button;
- bottom-right or bottom-center: contextual action dock;
- right side: one compact inspector or management window, never both at full size;
- build mode: one compact horizontal tray, not a large centered form covering the ranch.

### Mobile priority rules

1. Cash, water, feed, and cattle count are primary.
2. Diesel and gasoline may move into the expanded resource panel on compact widths.
3. Sound, quality, and settings combine behind one system button.
4. Ranch name may reduce to crest + abbreviated label.
5. Data mode remains visible but compact.
6. Build controls appear only in build mode.
7. Camera reset may appear in a compact camera popover rather than three permanent buttons.
8. 90-degree camera rotation must not remain visible if the sprite asset contract does not support it.
9. Remove or disable unsupported camera rotation instead of keeping misleading controls.
10. Performance controls are development-only.

### Phone-landscape overlays

- Use a maximum of roughly 42–48% viewport width for a standard side management window.
- Use roughly 55–65% only for deep roster/detail workflows when intentionally expanded.
- Provide compact and expanded states.
- Default to compact.
- Preserve a usable world-interaction region.
- Avoid tall portrait-derived form layouts.
- Filters should collapse into a filter popover or drawer on compact widths.
- Tables should become condensed rows/cards with horizontal priority, not desktop tables scaled down.

---

## 7. Tablet-landscape composition

Tablet landscape must not simply reuse desktop or phone layout.

Use:

- compact desktop-like top clusters;
- collapsible management launcher;
- side inspector around 30–36% width;
- management window around 55–70% width depending on content;
- condensed filters;
- larger touch targets;
- no overlapping top clusters.

Test both 1024 × 768 and 1180 × 820.

---

## 8. HUD component behavior

### Ranch identity cluster

Support:

- full variant;
- compact variant;
- phone variant.

Full:

- crest;
- Cowboy Simulator label;
- ranch name;
- day/time;
- mode.

Compact:

- crest;
- ranch name or abbreviated name;
- day/time;
- mode indicator.

Phone:

- crest;
- day/time;
- compact mode dot/chip;
- ranch name in tooltip or expanded state.

### Resource ribbon

Support:

- full six-resource variant;
- compact four-resource variant;
- expandable resource drawer/popover.

Requirements:

- no wrapping into multiple uncontrolled rows;
- no clipped values;
- no overlap with system controls;
- stable-width numbers;
- live values;
- asset-compatible slots for icons and badge frames.

### Time/system controls

Support:

- expanded desktop;
- compact desktop/tablet;
- phone compact.

Phone compact should retain:

- pause/play;
- current speed;
- alerts;
- system menu.

### Management launcher

Support:

- collapsed single-button state;
- expanded vertical or radial/stacked state;
- auto-close after selecting a menu on phone;
- accessible focus behavior;
- no full-height permanent rail.

### Contextual action dock

- show only valid/relevant actions;
- cap visible actions by viewport;
- overflow additional actions behind `More`;
- prioritize the primary action;
- do not overlap the inspector or build tray;
- use icon + short label where space allows;
- use icon + tooltip on compact phone widths.

### Inspector

- desktop: right-side translucent panel;
- tablet: narrower right panel;
- phone: compact right panel or anchored popover;
- never cover more than necessary;
- allow collapse to a small entity chip;
- coordinate with management windows so both do not dominate the screen simultaneously.

---

## 9. Overlay and modal visual correction

Current windows may have an illustrated border but still contain website-style internals.

Refactor the internal design system so it can accept the upcoming asset pack.

Create reusable visual primitives:

- `GameSurface`;
- `GameWindowHeader`;
- `GameSection`;
- `GameToolbar`;
- `GameFilterPopover`;
- `GameListRow`;
- `GameDataChip`;
- `GamePrimaryButton`;
- `GameSecondaryButton`;
- `GameDangerButton`;
- `GameIconButton`;
- `GameProgress`;
- `GameModalActions`.

Requirements:

1. Use game-theme tokens rather than generic form defaults.
2. Avoid plain white form fields and default browser-looking selects.
3. Preserve semantic HTML and accessibility.
4. Create custom select/button appearances without breaking keyboard behavior.
5. Use live DOM text.
6. Keep frame assets separate from internal content layout.
7. Use nine-slice frames only where appropriate.
8. Confirmation modals should be compact and centered.
9. Roster windows should not use excessive dead beige space.
10. Filter controls should not dominate the roster.
11. Use clear visual hierarchy: title, summary, controls, content, actions.

### Asset-slot compatibility

Every themed component must expose manifest-backed slots for:

- background/frame;
- left/right cap if needed;
- icon;
- hover/pressed/disabled state;
- selected tab state;
- status badge;
- progress frame.

Fallback CSS must preserve the same dimensions as future art.

---

## 10. Build-mode cleanup

The current phone-landscape build tray is too large and app-like.

Redesign it as a compact game tray.

Desktop/tablet:

- compact anchored panel near lower center or lower side;
- structure selector;
- cost;
- rotation only if supported;
- target cell;
- confirm/cancel;
- validity message.

Phone landscape:

- short horizontal tray;
- one structure selector button opening a catalog popover;
- current cost;
- selected cell;
- confirm;
- cancel;
- concise validity indicator;
- preserve most of the ranch.

Do not show unsupported rotation controls if camera/world asset rotation is locked.

---

## 11. Collision and overlap prevention

Implement automated or runtime overlap detection for critical HUD clusters in development.

At minimum, detect collisions between:

- identity and resource ribbon;
- resource ribbon and system controls;
- identity and construction controls;
- inspector and foreman chip;
- inspector and contextual action dock;
- contextual dock and interaction hint;
- camera controls and contextual dock;
- management launcher and camera controls;
- overlay window and persistent HUD clusters.

Development behavior:

- log a warning with component IDs and bounds;
- display an optional red debug outline;
- include collisions in `.logs/v3-2-layout-report.json`.

Production behavior:

- use deterministic responsive fallback states;
- never leave components overlapping.

---

## 12. Targeted asset report

Update `.logs/v3-ui-missing-assets.md` to reflect the finalized slots after this responsive pass.

Group by:

- desktop HUD;
- phone-landscape HUD;
- tablet HUD;
- overlay windows;
- modal frames;
- buttons;
- tabs;
- badges/chips;
- progress bars;
- resource icons;
- launcher icons;
- action icons;
- system icons;
- responsive variants.

For each missing asset, include:

- manifest ID;
- target component;
- source recommendation;
- runtime size;
- nine-slice metadata requirement;
- whether one asset can be shared across breakpoints;
- whether a phone-specific variant is required.

Do not add worker/cattle animation gaps to this report.

---

## 13. Testing viewports

Use Playwright at:

### Desktop

- 1920 × 1080;
- 1600 × 900;
- 1440 × 900;
- 1366 × 768;
- 1180 × 820.

### Tablet landscape

- 1024 × 768;
- 1180 × 820;
- 1366 × 1024.

### Phone landscape

- 932 × 430;
- 896 × 414;
- 844 × 390;
- 800 × 360.

### Portrait gate

- 390 × 844.

---

## 14. Required screenshots

Save under:

```text
.logs/screenshots/v3.2/
```

Capture at minimum:

### Desktop

1. normal ranch HUD;
2. selected structure with inspector;
3. cattle roster overlay;
4. confirmation modal;
5. build mode;
6. management launcher expanded;
7. compact desktop at 1366 × 768.

### Tablet

1. normal HUD;
2. roster overlay;
3. inspector;
4. build mode.

### Phone landscape

1. normal HUD at 844 × 390;
2. compact HUD at 800 × 360;
3. management launcher expanded;
4. selected animal and contextual actions;
5. compact inspector;
6. cattle roster compact state;
7. cattle roster expanded state;
8. filter popover;
9. confirmation modal;
10. build tray.

### Portrait

1. rotate-device gate.

---

## 15. Screenshot review criteria

Review for:

- any overlap;
- clipped text;
- clipped controls;
- unreadable values;
- clusters touching unsafe screen edges;
- excessive ranch obstruction;
- app-like default form controls;
- inconsistent padding;
- frame stretching;
- inspector/menu conflict;
- build tray obstruction;
- unsupported rotation controls;
- too many permanent buttons;
- mobile controls smaller than touch targets;
- hidden important actions;
- ranch scene remount/flicker;
- keyboard focus loss;
- camera input leaking through blocking windows.

Repair all critical and high-severity findings.

---

## 16. Automated tests

Preserve all existing tests and add tests for:

1. critical HUD clusters do not overlap at every required viewport;
2. clusters remain within safe-area bounds;
3. the ranch viewport remains full-size;
4. overlays do not remount the ranch scene;
5. phone compact profile hides/collapses low-priority controls;
6. resource values do not wrap or clip;
7. management launcher auto-closes correctly on phone;
8. inspector and management window obey exclusivity rules;
9. contextual actions overflow safely;
10. blocking modals gate camera input;
11. nonblocking overlays allow interaction outside their bounds;
12. build tray does not cover the selected cell focus area where avoidable;
13. portrait gate preserves simulation state;
14. unsupported camera rotation is absent or disabled;
15. asset fallback dimensions match final slots;
16. real/simulation isolation remains intact.

---

## 17. Performance and accessibility

- Do not add continuous expensive layout measurement.
- Use ResizeObserver sparingly and debounce where appropriate.
- Keep layout changes out of the render loop.
- Preserve 60 FPS desktop and stable 30 FPS mobile targets.
- Maintain keyboard access.
- Provide focus states.
- Respect reduced motion.
- Keep icon-only buttons labeled.
- Do not encode status through color alone.
- Maintain touch targets of at least approximately 44 CSS pixels where practical.

---

## 18. Required commands

Keep or add scripts equivalent to:

- `dev`;
- `build`;
- `start`;
- `lint`;
- `typecheck`;
- `test`;
- `test:e2e`;
- `test:e2e:v3.2`;
- `layout:report`;
- `assets:report`;
- `format`;
- `validate`;
- `validate:v3.2`.

---

## 19. Acceptance criteria

Do not consider V3.2 complete until:

1. No critical HUD clusters overlap at any required viewport.
2. Phone landscape no longer feels crowded by permanently visible controls.
3. The ranch remains the dominant visual surface.
4. The top clusters adapt through explicit density modes.
5. Resource values remain readable without uncontrolled wrapping.
6. Desktop construction controls no longer collide with identity or map information.
7. Inspector and foreman/priorities surfaces do not compete.
8. Contextual actions do not collide with camera controls or hints.
9. Phone roster filters collapse appropriately.
10. Confirmation modals are compact and game-like.
11. Build mode is compact and preserves ranch visibility.
12. Generic website-style controls have been replaced by game-theme primitives.
13. Future art can replace CSS fallbacks without changing layout dimensions.
14. Unsupported camera rotation controls are removed or disabled.
15. Required screenshots pass visual review.
16. Existing mechanics and persistence still pass.
17. Real/simulation isolation still passes.
18. Production build passes.
19. Local demo mode still works without credentials.
20. The targeted UI asset report reflects the finalized responsive slots.

---

## 20. Final report

Before finishing:

1. run the original validation suite;
2. run `validate:v3.2`;
3. run production build;
4. run all required Playwright viewports;
5. inspect screenshots;
6. inspect `.logs/v3-2-layout-report.json`;
7. search for TODO, FIXME, overflow hacks, unsupported camera controls, and dead app-style navigation;
8. verify the ranch scene remains mounted;
9. update documentation and targeted asset reports.

Then report:

- responsive architecture;
- density profiles;
- overlap fixes;
- desktop changes;
- tablet changes;
- phone-landscape changes;
- overlay and modal changes;
- build-mode changes;
- removed or collapsed controls;
- asset slots finalized;
- commands run and actual results;
- screenshots created;
- performance observations;
- genuine remaining limitations.

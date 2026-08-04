# Cowboy Simulator V3 Art Bible

Version: 0.1  
Art direction: **Modern Frontier Illustrated**  
Current gate: documentation and style-lock candidates

## 1. Product fantasy

Cowboy Simulator V3 is a capable, welcoming ranch-management game shown through a fixed orthographic isometric camera. The player should feel like a working ranch operator: planning land use, reading animal condition, assigning workers, maintaining machinery, and responding to shortages without losing sight of the ranch.

The presentation combines:

- a real 3D ranch, coordinates, navigation, pathfinding, and selection;
- illustrated 2D actors and objects positioned in that 3D world;
- a low-chrome DOM HUD and translucent illustrated windows over the live ranch;
- functional text, numbers, prices, dates, and status values rendered as live HTML.

This is not a nostalgic Wild West caricature. It is a contemporary ranch with durable equipment, modern workwear, radios, tablets, steel, leather, painted metal, canvas, and sun-worn surfaces.

## 2. Visual pillars

### Warm competence

Characters look observant and physically capable. Equipment is used but maintained. Shapes are friendly and readable without becoming toy-like.

### Illustrated clarity

Forms use clean painted clusters, controlled outlines, and selective texture. Details reinforce category and function. Avoid noisy micro-detail that disappears at runtime size.

### Practical western material language

Leather edge binding, cream canvas, stamped enamel, galvanized steel, brass fasteners, painted machinery, weathered timber, and compacted dirt provide the identity. Ornament is restrained.

### Active ranch

Dust, fill states, repairs, routes, task pulses, worker gestures, and cattle behavior make the simulation legible. Strong motion is reserved for changes, reward, danger, and onboarding.

### World-first interface

The ranch stays readable beneath the UI. During normal play, the center and lower-middle playfield remain clear. Long content lives in drawers or modals.

## 3. Originality guardrails

FarmVille, Hay Day, Clash of Clans, Township, and related games are genre context only. Do not reproduce their:

- character proportions or facial construction;
- building silhouettes;
- interface frame shapes;
- icon metaphors when a distinct ranch-specific symbol is possible;
- palette relationships;
- branding, layout, animation, or trade dress.

Every V3 asset must be original to Modern Frontier Illustrated.

## 4. Camera and isometric contract

- Projection: orthographic.
- World orientation: approximately 45 degrees.
- View: elevated isometric, with roofs and upper planes visible.
- Perspective distortion: minimal.
- Runtime directions: `ne`, `se`, `sw`, `nw`.
- Default sprite anchor: bottom-center, normalized coordinate `{x: 0.5, y: 1.0}`.
- Feet, hooves, tires, posts, and structure foundations define the ground contact point.
- Contact shadows are separate assets when they improve grounding or need runtime control.
- Camera rotation remains locked or limited until every visible actor has a complete four-direction set.

Sprite-facing rules:

- `ne`: subject moves toward upper-right world direction.
- `se`: subject moves toward lower-right world direction.
- `sw`: subject moves toward lower-left world direction.
- `nw`: subject moves toward upper-left world direction.

Mirroring is not an approval shortcut. It may reverse asymmetric clothing, tools, brands, vehicle controls, or cattle markings.

## 5. Shape language

### Workers

- Heads and hands are slightly enlarged for readability, but anatomy remains adult and grounded.
- Silhouettes identify role before color.
- Capataz: upright posture, broad hat or structured ranch cap, radio/tablet/clipboard, controlled gestures.
- Mano derecha: more forward working posture, gloves, tool belt, broader task silhouette.
- Faces stay readable at 256 px without portrait-level detail.

### Cattle

- Age and sex categories are differentiated by body mass, leg length, neck, head, shoulder, and horn silhouette where appropriate.
- Do not rely on text, tags, or color alone.
- Markings must remain identical across directions and animation strips for the same animal identity.
- Birth and newborn effects remain tasteful and non-graphic.

### Structures and vehicles

- Primary mass is readable at thumbnail scale.
- Functional zones are visually obvious: door, fill opening, spout, gate hinge, trough interior, chute controls, vehicle cab, hitch, and wheels.
- Wear accumulates at believable contact points rather than as uniform grunge.

### UI

- Rectangles use clipped or softly notched corners, leather/canvas layering, and small brass or steel junction details.
- Do not surround every HUD item with equal-weight framing.
- Icon silhouettes remain identifiable at 24–32 CSS px.

## 6. Palette

| Token | Hex | Intended use |
| --- | --- | --- |
| Sun-baked sand | `#D6AF68` | ground warmth, secondary panels |
| Warm cream | `#F3E4C3` | panel centers, readable light surfaces |
| Saddle leather | `#75472D` | outer frames, belts, durable trim |
| Dark leather | `#4A3024` | deep edge, hover/pressed states |
| Dry sage | `#7E8B62` | vegetation, calm secondary state |
| Denim blue | `#426B88` | worker clothing, neutral information |
| Rust red | `#B6523A` | machinery accents, strong secondary action |
| Turquoise | `#2F8C8A` | selected state, navigational highlight |
| Charcoal | `#2C2B29` | text, deep overlay, outline |
| Galvanized steel | `#A8B1B2` | tanks, machinery, neutral hardware |
| Brass | `#B58A3B` | fasteners, reward accents, title plates |
| Alert amber | `#E0A12C` | warning and shortage |
| Danger red | `#C84236` | failure, critical condition |
| Success green | `#4F8755` | completion, positive delta |
| Water blue | `#3D8FC4` | water and refill states |
| Shadow blue | `#5C6972` | cool ambient shadows |

Palette rules:

- Warm cream and charcoal are the default text contrast pair.
- Turquoise communicates selection or active navigation, not generic decoration.
- Amber and danger red are reserved for meaningful status.
- Green and red deltas require a sign, icon, or label in addition to hue.
- Maintain WCAG-aware live-text contrast in DOM implementations.

## 7. Lighting and rendering

- Key light: warm directional sunlight from the upper-left of the artwork.
- Shadow direction: lower-right.
- Ambient fill: cool and soft.
- Specular highlights: restrained, strongest on galvanized steel, enamel, water, and glass.
- Outline: charcoal-brown, variable in strength; avoid pure black rims.
- Interior detail: painted shapes and edge accents, not generic gradients.
- Contact shadows: cool gray-blue with soft alpha; never baked into isolated sprites when a separate shadow is useful.
- Lighting direction must not change between directional seeds or animation frames.

## 8. Texture rules

- Use texture to describe material, not to fill empty space.
- Leather: subtle grain and worn edge, no oversized pores.
- Canvas: fine weave at source size, nearly invisible at runtime size.
- Steel: broad cool value shifts, sparse scratches, no mirror finish.
- Wood: structural grain aligned with boards.
- Dirt: clustered variation with sparse stones and hoof/tire compression.
- UI center fills stay quiet enough for live text.

Tileable textures must pass a 3 × 3 repeat check without obvious seams or repeated hero marks.

## 9. Typography

Recommended locally packageable pairing:

- Display: **Roboto Slab**, restrained weights 600–700 for ranch names, modal titles, and section labels.
- Body and numbers: **Inter**, weights 400–700 for dense management data.

Both families are available through Google Fonts and are intended to be self-hosted under the license included with each downloaded family. Preserve the license files in the consuming repository. Do not distribute font files in this asset package.

Usage:

- No generated bitmap text in functional UI.
- Tab labels, prices, statistics, dates, resource values, and names remain HTML.
- Use tabular numerals for rapidly changing resources.
- Minimum target size: 14 CSS px mobile, 15–16 CSS px desktop for body content.
- Use uppercase sparingly for compact chips and controls.

## 10. HUD composition

### Persistent desktop budget

- Top-left: compact ranch identity cluster with crest, ranch name, day/time, and simulation mode.
- Top-center or top-right: narrow resource ribbon, allowed to wrap or scroll at smaller widths.
- Edge launcher: one compact management launcher; secondary labels appear on focus/hover.
- Time controls: small cluster near the resource ribbon.
- Contextual actions: transient near the selected object but outside the central interaction focus.

Persistent UI should occupy no more than roughly 20–25% of the viewport on desktop.

### Mobile

- Ranch identity collapses to crest + short name or day.
- Resource ribbon becomes horizontally scrollable or paged.
- Management launcher becomes a bottom drawer trigger.
- Context actions use a bottom sheet with large touch targets.
- Modals leave visible ranch context whenever the task permits.

### Interaction boundaries

- Opening a modal gates camera pan, zoom, object selection, and world-pointer actions.
- Escape/back closes the topmost surface before affecting game state.
- Reduced-motion preference removes non-essential panel travel and looping decoration.
- Tooltip access must work with pointer hover, keyboard focus, and touch press.

## 11. UI material system

Layer order:

1. narrow saddle-leather outer binding;
2. small brass or steel corner/junction hardware;
3. warm-cream canvas or charcoal translucent center;
4. subtle cool inner shadow;
5. live HTML content.

Primary overlay opacity target: 82–90% depending on text density. Inspector and tooltip frames may be more opaque. Ranch overview windows should preserve more world visibility than dense cattle or finance tables.

Button states:

- Default: cream face, leather edge, charcoal icon/text.
- Hover/focus: turquoise inner keyline plus slight value lift.
- Pressed: darkened face and 1–2 px visual depression.
- Disabled: reduced contrast and saturation, never transparency alone.
- Selected: turquoise enamel inset with cream icon/text.

## 12. Nine-slice contract

Each scalable frame requires:

- source PNG with transparent exterior;
- JSON metadata containing source dimensions, left/top/right/bottom slice insets, and content-safe padding;
- small, medium, and large preview compositions;
- a stretch test with both light and dark content.

Initial reference sizes:

| Frame | Source | Slice inset | Safe padding |
| --- | --- | --- | --- |
| Primary overlay | 512 × 512 | 72 px | 88 px |
| Compact modal | 384 × 384 | 64 px | 76 px |
| Inspector | 384 × 512 | 56 px | 68 px |
| Tooltip | 256 × 192 | 40 px | 48 px |

Final values must be measured from approved artwork, not assumed from this table.

## 13. Sprite source and runtime contract

- Preferred source seed: 512 × 512 transparent PNG.
- Preferred runtime frame: 256 × 256 PNG or lossless WebP.
- Animation source: one horizontal strip per actor, direction, and action.
- Every strip uses exact equal-width slots.
- One scale is calculated across the full strip.
- Every normalized frame uses the same bottom-center anchor.
- Frame 01 may be locked to the exact approved seed when continuity requires it.
- Do not generate individual animation frames separately.
- No scenery, labels, floor plane, or baked poster composition.

Recommended frame counts:

| Animation | Frames |
| --- | ---: |
| Idle | 6 |
| Walk | 8 |
| Work / inspect / repair / treatment | 8 |
| Carry | 8 |
| Stress / blocked / low energy | 6 |
| Completion | 6 |
| Enter vehicle | 6 |
| Drive | 6 |

## 14. Technical alpha rules

- Source working format: RGBA PNG.
- Transparent exterior pixels must have clean color values to avoid fringe during filtering.
- Reject white, black, or chroma-key halos.
- Keep 8–12% padding around the largest pose where possible.
- Effects may use premultiplied-alpha-aware export if the runtime expects it; document the setting.
- Runtime contact shadows are separate and may be tinted dynamically.

## 15. Animation language

- Idle: low amplitude, weight shift, breathing, ear/tail motion, equipment settle.
- Walk: planted contact frames and clear weight transfer.
- Work: show tool-to-target relationship and a recoverable loop point.
- Complete: brief confident confirmation, never a celebratory spectacle for routine tasks.
- Blocked: readable pause, look, or small refusal gesture; avoid comedic flailing.
- Low energy: slower posture and reduced amplitude without implying injury.
- Cattle stress: increased head/ear/tail activity and weight shift; avoid exaggerated distress.

Animation playback is cosmetic. Simulation state authoritatively starts and completes tasks.

## 16. Naming and revisions

Pattern:

`v3_<category>_<entity>[_<direction>][_<animation>]_rNNN.<ext>`

Examples:

- `v3_worker_capataz_se_idle_r001.png`
- `v3_cattle_cow_nw_walk_r001.png`
- `v3_ui_primary-overlay_r001.png`
- `v3_icon_resource-water_r001.png`

Never overwrite an approved asset. Create `r002`, mark the previous revision `superseded` only after replacement approval, and keep its manifest record.

## 17. Approval gates

1. **Direction gate:** approve the style-lock board.
2. **Seed gate:** approve neutral and four-direction seeds.
3. **Strip gate:** approve the raw full strip for identity and action.
4. **Normalization gate:** approve fixed-size frames and shared anchor.
5. **In-engine gate:** approve scale, occlusion, sorting, and readability in the live ranch.
6. **Runtime-ready:** update manifest only after every applicable gate passes.

No item is `approved-source`, `normalized`, or `runtime-ready` by implication.


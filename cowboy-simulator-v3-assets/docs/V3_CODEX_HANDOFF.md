# Cowboy Simulator V3 Codex Handoff

Version: 0.1  
Target integration root: `public/assets/v3/user/`

## 1. Authority

Approved user assets are authoritative. Do not regenerate, restyle, recolor, simplify, or overwrite an approved source. Use fallback art only for explicit manifest gaps.

The manifest is the integration contract:

- load by `asset_id`, never by guessed filename;
- respect `status` and `approval_status`;
- do not load `concept`, `candidate`, `rejected`, or `superseded` files in production;
- preserve source revision history outside the public runtime folder.

## 2. Copy strategy

Copy only the contents of `runtime/` that are marked `runtime-ready` into:

```text
public/assets/v3/user/
  branding/
  ui/
  icons/
  sprites/
  textures/
  illustrations/
  V3_ASSET_MANIFEST.json
```

Keep `source/`, production previews, and revision history outside the deployed public tree.

## 3. Runtime lookup

Recommended API shape:

```ts
type V3AssetStatus =
  | "planned"
  | "concept"
  | "candidate"
  | "approved-source"
  | "normalized"
  | "runtime-ready"
  | "rejected"
  | "superseded";

type V3Direction = "ne" | "se" | "sw" | "nw" | "none";

interface V3AssetRecord {
  asset_id: string;
  runtime_file: string;
  asset_type: string;
  direction: V3Direction;
  animation: string;
  frame_count: number;
  dimensions: string;
  anchor: string;
  revision: string;
  status: V3AssetStatus;
  approval_status: "not-reviewed" | "needs-revision" | "approved";
}
```

At startup:

1. fetch or import the runtime manifest;
2. index records by `asset_id`;
3. reject duplicate IDs;
4. expose only `runtime-ready` plus `approved` records;
5. route missing IDs to an explicit fallback registry with a development warning.

## 4. Four-direction mapping

Retain the fixed isometric camera. Map world-space movement to:

```ts
function direction4(dx: number, dz: number): "ne" | "se" | "sw" | "nw" {
  if (dx >= 0 && dz < 0) return "ne";
  if (dx >= 0 && dz >= 0) return "se";
  if (dx < 0 && dz >= 0) return "sw";
  return "nw";
}
```

Confirm the game world’s axis convention before using this sample verbatim. The visual contract is semantic (`ne`, `se`, `sw`, `nw`); axis signs may differ.

Do not mirror sprites at runtime when asymmetric clothing, equipment, markings, vehicle controls, or lighting would reverse.

## 5. Sprite placement

- Use bottom-center anchors: normalized `{x: 0.5, y: 1.0}`.
- Project the authoritative 3D ground coordinate into screen space.
- Sort or depth-test consistently with fences, gates, structures, cattle, workers, and vehicles.
- Keep contact shadows on the ground plane or a separately controlled sprite layer.
- Animation frame bounds must not alter world position.
- Do not compensate for unnormalized art with per-frame position hacks.

## 6. Animation and simulation separation

The simulation owns:

- task start;
- task progress;
- resource use;
- task completion;
- animal state;
- movement destination;
- finances and construction state.

Animations visualize those states. Never let an animation callback complete a gameplay task or authoritatively change a resource.

For interruptible actions:

1. simulation changes state;
2. visual state machine selects an animation;
3. interruption returns the actor to a valid visual state;
4. simulation remains correct even if the animation asset is missing.

## 7. Variant binding

Connect visual variants to authoritative values:

- feeder fill art ← feed amount/capacity;
- trough level art ← water amount/capacity;
- damaged/repaired gate ← condition and repair state;
- open/closed gate ← authoritative gate state;
- shortage markers ← threshold logic;
- sale-ready shimmer ← sale eligibility;
- worker energy visuals ← worker energy band;
- cattle stress visuals ← cattle stress band.

Centralize thresholds. Do not re-derive simulation rules in presentation code.

## 8. UI implementation

- Build text-heavy HUD and menus in DOM.
- Use image assets as frames, icons, and material layers.
- Keep all functional text live: names, prices, statistics, dates, currency, time, alerts, labels, and controls.
- Use CSS variables for palette and layout tokens.
- Keep the ranch visible beneath menus.
- Protect the center and lower-middle playfield during normal play.
- Keep one primary persistent HUD cluster and at most one small secondary cluster.
- Collapse long controls, field notes, and details behind drawers or modals.
- Gate pan, zoom, world clicks, and keyboard shortcuts while a modal is active.
- Respect `prefers-reduced-motion`.

Suggested theme variables:

```css
:root {
  --v3-sand: #d6af68;
  --v3-cream: #f3e4c3;
  --v3-leather: #75472d;
  --v3-leather-dark: #4a3024;
  --v3-sage: #7e8b62;
  --v3-denim: #426b88;
  --v3-rust: #b6523a;
  --v3-turquoise: #2f8c8a;
  --v3-charcoal: #2c2b29;
  --v3-steel: #a8b1b2;
  --v3-brass: #b58a3b;
  --v3-alert: #e0a12c;
  --v3-danger: #c84236;
  --v3-success: #4f8755;
  --v3-water: #3d8fc4;
}
```

## 9. Nine-slice metadata

Do not guess slice insets. Read the metadata stored beside each approved frame:

```json
{
  "source": "ui/v3_ui_primary-overlay_r001.png",
  "width": 512,
  "height": 512,
  "slice": { "left": 72, "top": 72, "right": 72, "bottom": 72 },
  "safe_padding": { "left": 88, "top": 88, "right": 88, "bottom": 88 }
}
```

Apply nine-slice scaling without distorting corners or edge hardware.

## 10. Asset loading failures

In development:

- log the missing manifest ID;
- show a clearly recognizable fallback;
- keep simulation behavior operational;
- include the gap in the asset audit.

In production:

- fail soft;
- never substitute an unapproved candidate;
- avoid blocking save loading because cosmetic art is missing.

## 11. Preservation rules

- Never overwrite an approved source.
- Never delete a rejected or superseded revision during integration.
- Never place source PSD/PNG working files in the public runtime directory.
- Never bake dynamic text into a frame.
- Never infer approval from a filename.
- Never mark an animation complete when only a seed exists.

## 12. Integration acceptance

- fixed camera preserved;
- direction mapping visually correct;
- actors use bottom-center anchors;
- ranch remains readable beneath the HUD;
- all modal states gate world input;
- visual variants match authoritative state;
- animation never drives simulation;
- only approved runtime assets ship;
- every loaded ID exists in the manifest;
- manifest gaps use documented fallback art.


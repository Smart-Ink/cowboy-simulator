# Cowboy Simulator V3 Asset Catalog

Version: 0.1  
Canonical records: `V3_ASSET_MANIFEST.json` and `V3_ASSET_MANIFEST.csv`

## Catalog rules

- This document is a human-oriented index, not the source of truth for runtime loading.
- Manifest IDs are stable semantic identifiers.
- A generated file remains a candidate until explicit approval.
- Approved revisions are never overwritten.
- Missing art uses a clearly documented fallback in the game; it is never silently represented as finished V3 art.

## Branding

| ID family | Contents | Current state |
| --- | --- | --- |
| `branding.*` | ranch crest, compact crest, loading emblem | planned / style-lock candidate |

## UI foundation

| ID family | Contents | Runtime role |
| --- | --- | --- |
| `ui.frame.*` | overlay, modal, inspector, tooltip, warning, confirmation | scalable nine-slice frames |
| `ui.button.*` | default, hover, pressed, disabled, selected | reusable button state art |
| `ui.tab.*` | inactive, hover, active, disabled | navigation tabs |
| `ui.badge.*` | resource and status containers | live HTML icon/value containers |
| `ui.progress.*` | track and fill treatment | live width/transform controls fill |
| `ui.notification.*` | information, success, alert, danger | transient messages |
| `ui.hud.*` | ranch identity, resource ribbon, time controls, launcher | persistent low-chrome HUD |

## Icons

| Family | Contents |
| --- | --- |
| `icon.resource.*` | cash, water, total feed, corn, alfalfa, straw, diesel, gasoline, electricity, cattle |
| `icon.system.*` | alerts, play, pause, 1×, 4×, 12×, quality, mute |
| `icon.launcher.*` | build, ranch, cattle, resources, tasks, workers, machinery, finances, scenarios, settings |
| `icon.action.*` | inspect, focus, assign, move, feed, refill, vaccinate, medicate, tag, pregnancy check, sell, gate, repair, maintain, refuel, purchase, build, confirm, cancel |
| `icon.navigation.*` | close, back |
| `icon.marker.*` | parcel, destination, task, sale-ready, shortage, maintenance, alert |

## Workers

### Capataz

Identity: mature, observant, calm, modern ranch clothing, recognizable headwear, inspection accessory.

Sources:

- neutral seed;
- four directional idle seeds;
- five portraits;
- directional strips for idle, walk, inspect, point/prioritize, carry, fill feeder, fill trough, repair, treatment, operate chute, enter vehicle, drive, complete, blocked, and low energy.

### Mano derecha

Identity: physical-task role, gloves, tool belt, distinct proportions and palette.

Sources:

- neutral seed;
- four directional idle seeds;
- five portraits;
- directional strips for idle, walk, carry, fill feeder, fill trough, repair, treatment, operate chute, enter vehicle, drive, complete, blocked, and low energy.

## Cattle

Entities:

- female calf;
- male calf;
- heifer;
- steer;
- cow;
- bull.

Each entity receives a neutral seed, four directional idle seeds, and four-direction strips for idle, walk, eat, drink, rest, stressed, and chute/inspection idle.

Silhouette, not color or labels, carries the primary category distinction.

## Structures

- warehouse;
- water tank;
- feeder and fill-state variants;
- trough and water-level variants;
- gate open, closed, damaged, and repaired;
- cattle alley;
- cattle chute;
- fence straight, corner, end, and gate-adjacent segments.

## Vehicles

- tractor in four directions;
- pickup in four directions;
- directional drive strips;
- optional separate wheel/dust effects where runtime layering improves consistency.

## Props

- medicine crate;
- vaccine crate;
- feed sacks;
- hay and straw bales;
- diesel and gasoline containers;
- repair tools;
- construction-stage overlay.

## Effects

- worker, cattle, and vehicle dust;
- construction;
- repair sparks;
- feed and water fill;
- selection and destination pulses;
- route nodes;
- task completion;
- warning and danger;
- parcel purchase;
- animal sale;
- resource delta;
- scenario milestone;
- sale-ready shimmer.

## Textures

- ranch dirt;
- compacted path;
- dry grass;
- trough mud;
- fence wood;
- galvanized steel;
- painted metal;
- concrete;
- warehouse wall and roof;
- water tank;
- leather UI;
- canvas UI;
- enamel sign;
- brass trim.

## Preview outputs

- style-lock direction board;
- complete style-lock contact sheet;
- worker and cattle seed sheets;
- per-strip source preview;
- normalized animation sheet;
- HUD desktop and mobile compositions;
- nine-slice stretch previews;
- 3 × 3 texture repeat checks.

## Promotion checklist

An asset may be listed as `runtime-ready` only when:

1. its exact source revision is approved;
2. required transparency and dimensions are valid;
3. directional identity, scale, and anchor are stable;
4. its preview has been reviewed;
5. it passes a live-ranch integration check;
6. source and runtime paths resolve;
7. the manifest contains accurate notes and intended use.


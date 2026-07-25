# Cowboy Simulator V2 Asset Catalog

## Pipeline

All V2 art is original and generated locally. Blender was not available during
the V2 upgrade, so runtime models use the master prompt's procedural fallback:
finished React Three Fiber assemblies built from shared beveled geometry,
materials, articulated parts, and stable semantic keys. Local audio and preview
art are generated deterministically by `scripts/assets`.

Coordinate convention: meters-like units, Y-up, +Z south, +X east, forward
along +Z, and ground-centered gameplay pivots. Runtime assets use the
`original` license/source status.

## Environment and structures

| Runtime key                  | Implementation                   | Purpose                   | Pivot                   | LOD/collision                             | Status  |
| ---------------------------- | -------------------------------- | ------------------------- | ----------------------- | ----------------------------------------- | ------- |
| `environment.ground.owned`   | instanced procedural tile        | owned terrain             | ground center           | density by quality / tile footprint       | shipped |
| `environment.ground.unowned` | instanced procedural tile        | visible expansion terrain | ground center           | density by quality / tile footprint       | shipped |
| `environment.fence.wood`     | instanced posts and rails        | corral boundary           | ground center           | shared geometry / thin proxy              | shipped |
| `environment.fence.metal`    | shared procedural assembly       | alley and chute boundary  | ground center           | shared geometry / thin proxy              | shipped |
| `structures.warehouse`       | beveled procedural building      | feed warehouse            | door-side ground center | simplified distant roof / box proxy       | shipped |
| `structures.waterTank`       | cylindrical tank assembly        | water storage and gauge   | ground center           | simplified distant bands / cylinder proxy | shipped |
| `structures.feeder`          | trough body with visible feed    | feed state                | ground center           | shared geometry / box proxy               | shipped |
| `structures.trough`          | galvanized body with water plane | water state               | ground center           | shared geometry / box proxy               | shipped |
| `structures.gate`            | articulated posts and gate leaf  | four gates and state      | hinge at ground         | shared geometry / thin proxy              | shipped |
| `structures.chute`           | finished rail-and-panel assembly | cattle treatment          | lane ground center      | shared rail geometry / box proxy          | shipped |
| `structures.cattleAlley`     | directional rail assembly        | cattle movement           | lane ground center      | shared rail geometry / box proxy          | shipped |
| `structures.corralExtension` | finished fence module            | buildable capacity        | ground center           | shared geometry / thin proxy              | shipped |

## Characters, cattle, and vehicles

| Runtime key            | Distinguishing features                          | Animation/state coverage                                 | Status  |
| ---------------------- | ------------------------------------------------ | -------------------------------------------------------- | ------- |
| `characters.foreman`   | denim, cream hat, tablet, mature silhouette      | idle, look, walk, carry, inspect, work, celebrate        | shipped |
| `characters.ranchHand` | rust shirt, gloves, tool belt, action silhouette | idle, walk, carry, fill, repair, treat, drive, celebrate | shipped |
| `cattle.femaleCalf`    | small warm coat, fine head, light marking        | breathe, look, walk, eat, drink, rest, agitated          | shipped |
| `cattle.maleCalf`      | small dark coat, broader head                    | breathe, look, walk, eat, drink, rest, agitated          | shipped |
| `cattle.heifer`        | medium female proportions                        | shared cattle articulation                               | shipped |
| `cattle.steer`         | medium/heavy male proportions                    | shared cattle articulation                               | shipped |
| `cattle.cow`           | adult female body and udder silhouette           | shared states plus birth presentation                    | shipped |
| `cattle.bull`          | largest shoulders, horns, dark coat              | shared states plus stronger agitation                    | shipped |
| `vehicles.tractor`     | sage/rust tractor, exhaust, large rear wheels    | idle, drive, wheel rotation, dust                        | shipped |
| `vehicles.pickup`      | denim pickup, bed rails, headlights              | idle, drive, wheel rotation, dust                        | shipped |

## Props, markers, UI, and effects

Stable keys cover feed sacks, bales, medicine crates, fuel cans, repair props,
signs, build ghosts, destination markers, selection rings, task/sale/alert
markers, path previews, dust, water/feed fill, repair sparks, construction,
completion bursts, and floating resource deltas.

UI assets use generated SVG previews and CSS-enamel frames. Audio keys cover UI
click, menu, selection, task assignment/completion, purchase, sale, warning,
construction, gate, water, feed, vehicle, and ambience. Generated files live
under `public/assets/generated` and are validated against
`src/assets/manifest.ts`.

## Implementation status

`npm run assets:validate` verifies all 61 required semantic keys and every local
runtime path. The current catalog is shipped: every key resolves to a procedural
component, generated local file, or documented runtime effect without a remote
dependency.

The procedural assemblies, SVG atlas, and WAV files are original project work.
The bundled Inter font is supplied by Fontsource under the SIL Open Font License
1.1. No downloaded third-party 3D model or texture is required at runtime.

# Cowboy Simulator V3.1 Environment Specification

## Material direction

The environment uses a warm, dry Modern Frontier palette that matches the approved cattle and worker sprites:

- owned dirt: `#b69b68`, `#bba06b`, `#b39a67`;
- purchasable dirt: `#a59a72`;
- unavailable dirt: `#958e74`;
- compacted path: `#9a8056`;
- worn corral ground: `#886b49` at 23% decal opacity;
- trough mud: `#665544` at 36% decal opacity;
- ambient contact shadow: `#5a4734` at 16–17% opacity.

All current treatments are renderer-only fallbacks. They do not change parcel ownership, pathfinding, construction validation, corral membership, or saved state.

## Runtime texture and treatment IDs

- `texture.ranch-dirt.base`
- `texture.ranch-dirt.variant-01`
- `texture.ranch-dirt.variant-02`
- `texture.compacted-path`
- `texture.dry-grass-transition`
- `texture.corral-worn-ground`
- `texture.trough-mud`
- `decal.tire-tracks`
- `decal.hoof-marks`
- `decal.dry-grass-small`
- `shadow.worker`
- `shadow.cattle`
- `shadow.vehicle`
- `shadow.structure-small`

The full targeted list is generated in `.logs/v3-environment-missing-assets.md`.

## Tiling and variation

- One logical cell remains two world units.
- Parcel meshes overlap by 0.015 world units to remove dark seams.
- Owned dirt uses three deterministic, closely spaced color variants selected from the stable parcel ID.
- Variation is intentionally subtle; it must not read as a checkerboard.
- Authored replacements should tile at approximately 3.5–5 world units per repeat and share a family color grade.

## Parcel-state presentation

- Normal owned parcels have no permanent outline.
- Purchasable and unavailable parcels use restrained material differences, not black or transparent tiles.
- Hover uses a turquoise outline and low-opacity fill.
- Selection uses a brass outline and stronger low-opacity fill.
- Debug/build mode may show all state outlines.
- Build validity remains owned by the existing authoritative validation adapter and ghost.

## Paths and working ground

- A north–south service lane and east–west working lane use shallow shared rounded geometry.
- Corral equipment gets deterministic worn-ground decals.
- Trough structures get a smaller mud decal.
- Paths, wear, and mud have `raycast={() => null}` and cannot block parcel selection.

## Decals and density

- Tire marks: 5 low, 8 medium, 12 high.
- Hoof marks: 10 low, 18 medium, 28 high.
- Dry grass: existing instanced density of 1 low, 2 medium, 3 high per owned parcel.
- Marks use shared geometry/materials and deterministic placement.
- No decal changes collision or navigation.

## Contact grounding

- Worker shadow: approximately 34% of sprite width by 17% of sprite width.
- Cattle shadow: the same proportional contract, scaled by life-stage sprite size.
- Vehicle shadow: the same shared material with vehicle world scale.
- Small structure shadow: 32% by 16% of facade width.
- Shadows rotate −0.48 radians to align with the illustrated light direction.
- Dynamic Three.js shadows remain quality-tier controlled.

## Lighting

- Day sky: muted turquoise `#9bc7c7`.
- Evening sky: blue-gray `#334a55`.
- Day ground bounce: warm sand `#c0a377`.
- Evening ground bounce: brown-gray `#6f604c`.
- Directional light remains upper-right/front in world presentation and uses soft shadow radius 3 where enabled.
- Sprites stay tone-map neutral; ground brightness is raised to prevent pasted-on silhouettes.

## Performance constraints

- No displacement mapping or dense grass.
- Shared materials and instanced marks are mandatory.
- Transparent patches are bounded and depth-write disabled.
- Quality tiers alter only decorative density and shadow quality.
- Hidden tabs switch the renderer to demand mode.
- Approved future textures should be atlased or power-of-two WebP/PNG and should not exceed the memory budget documented by the quality tier.

## Known asset gaps

No approved environment texture or decal files are present in the user pack. The current procedural pass is intentionally compatible fallback art, not approved final art. Exact IDs and coverage are generated in `.logs/v3-environment-missing-assets.md`.

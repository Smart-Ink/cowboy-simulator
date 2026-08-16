# Cowboy Simulator V3.1 Environment Missing Assets

Generated: 2026-08-16T04:29:30.381Z

This targeted report excludes worker, cattle, vehicle, and UI animation art. Every listed treatment is renderer-only and currently resolves to a shared procedural material, instanced decal, outline, or contact shadow.

All 21 slots have compatible local fallbacks and remain missing as approved user artwork. They do not block local gameplay.

## Missing approved art with runtime fallback coverage

- `build.footprint.invalid` — invalid build footprint; fallback: `procedural-outline`
- `build.footprint.valid` — valid build footprint; fallback: `procedural-outline`
- `decal.dry-grass-small` — dry grass; fallback: `procedural-instanced-geometry`
- `decal.hoof-marks` — cattle marks; fallback: `procedural-instanced-decal`
- `decal.tire-tracks` — vehicle tracks; fallback: `procedural-instanced-decal`
- `parcel.hover` — parcel hover; fallback: `procedural-outline`
- `parcel.owned.normal` — owned parcel; fallback: `procedural-shared-material`
- `parcel.purchasable.normal` — purchasable parcel; fallback: `procedural-shared-material`
- `parcel.selected` — parcel selection; fallback: `procedural-outline`
- `parcel.unavailable.normal` — unavailable parcel; fallback: `procedural-shared-material`
- `shadow.cattle` — cattle grounding; fallback: `procedural-contact-shadow`
- `shadow.structure-small` — structure grounding; fallback: `procedural-contact-shadow`
- `shadow.vehicle` — vehicle grounding; fallback: `procedural-contact-shadow`
- `shadow.worker` — worker grounding; fallback: `procedural-contact-shadow`
- `texture.compacted-path` — ranch paths; fallback: `procedural-instanced-geometry`
- `texture.corral-worn-ground` — working ground; fallback: `procedural-transparent-decal`
- `texture.dry-grass-transition` — terrain edge transition; fallback: `procedural-instanced-geometry`
- `texture.ranch-dirt.base` — owned terrain; fallback: `procedural-shared-material`
- `texture.ranch-dirt.variant-01` — owned terrain variation; fallback: `procedural-shared-material`
- `texture.ranch-dirt.variant-02` — owned terrain variation; fallback: `procedural-shared-material`
- `texture.trough-mud` — trough mud; fallback: `procedural-transparent-decal`

## Runtime integrity

- Broken runtime paths: 0
- Missing required source files: 0
- Functional text: live DOM
- Gameplay mutation authority: none

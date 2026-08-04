# V3 Screenshot Review

Reviewed at 1440 × 900 desktop and 390 × 844 touch-mobile sizes. Evidence is stored in `.logs/screenshots/v3/`.

## Coverage

- Desktop: first ranch, HUD, worker selection/walking/working, cattle eating/moving, structure selection, cattle/resources/tasks/finances overlays, build catalog, valid and invalid placement, confirmation modal, evening lighting, and real-data warning.
- Mobile: initial ranch, management launcher, selected animal, action dock, inspector sheet, management overlay, and build mode.

## Findings and repairs

- **Critical — Build entry point hidden:** the old ranch heading was removed from presentation and took its Build action with it. Repaired by preserving the live action group as a compact floating ranch launcher.
- **Critical — Build exit blocked:** the original floating action overlapped the build validation sheet. Repaired by moving the action to a dedicated top-of-viewport position.
- **Major — Mobile build layers competed:** the parcel inspector sat beneath the build sheet. Repaired by suppressing the contextual inspector while build mode is active.
- **Major — V2-only build ghost:** the validated footprint originally retained only its low-complexity model. Repaired by layering the manifest-backed illustrated facade ghost over the authoritative footprint and rotation wireframe.
- **Major — document scroll displaced the fixed shell:** focusing the keyboard map alternative could retain a page scroll offset. Repaired by locking document overflow while the persistent V3 game shell is mounted.
- **Pass — user nine-slice frame:** the approved leather/parchment primary frame uses measured border slices; corners and edge weights remain stable on desktop and mobile, and functional text remains live DOM content.
- **Pass — sprite grounding:** bottom-center anchors, contact shadows, and selection rings remain aligned to world positions.
- **Pass — alpha and palette:** approved user PNGs and generated SVG fallbacks decode without visible alpha halos and share the V3 frontier palette.
- **Pass — depth and ranch visibility:** sprites participate in depth testing; management overlays preserve visible world context.
- **Pass — responsive layout:** no horizontal document overflow at 390 × 844; the ranch remains visible behind bottom sheets and focused overlays.

## Known art limitation

The approved user art currently covers the crest, primary overlay frame, and neutral worker/cattle presentation. The source handoff does not contain complete four-direction action strips, vehicles, structures, effects, icons, or the remaining UI families. The renderer uses explicitly recorded generated fallbacks for those gaps; `.logs/v3-missing-assets.md` lists every missing manifest ID.

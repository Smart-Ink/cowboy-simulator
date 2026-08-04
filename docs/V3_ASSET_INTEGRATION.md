# Cowboy Simulator V3.1 Asset Integration

The source-owned ChatGPT Work pack remains unchanged under `cowboy-simulator-v3-assets/`.

Approved runtime copies remain under `public/assets/v3/user/` and are indexed by `V3_RUNTIME_INDEX.json`. V3.1 continues to use:

- approved ranch crest;
- approved primary overlay frame and measured nine-slice metadata;
- approved neutral Capataz and Mano derecha sprites;
- approved neutral female calf, male calf, heifer, steer, cow, and bull sprites.

V3.1 adds `public/assets/v3/runtime/v31-presentation-manifest.json`. It declares every new UI/environment slot, its semantic ID, fallback implementation, coverage, and renderer-only status where applicable.

## Resolution priority

1. Approved user runtime art.
2. Approved existing local project art.
3. Semantic CSS, SVG, or procedural fallback.
4. Minimal fallback only when no compatible treatment exists.

The V3.1 presentation manifest does not describe its fallbacks as approved final art. User-facing text remains live DOM content.

## Targeted reports

- `.logs/v3-ui-missing-assets.md`
- `.logs/v3-environment-missing-assets.md`
- `.logs/v3-asset-report.json`

The targeted reports deliberately exclude the large worker/cattle action-animation backlog. Each listed slot has runtime fallback coverage, so missing approved art does not make local demo mode incomplete.

## Validation

`npm run assets:generate` creates the presentation manifest deterministically. `npm run assets:validate` verifies:

- unique semantic IDs;
- valid UI/environment categories;
- runtime-ready fallback contracts;
- coverage and fallback kind;
- renderer-only environment ownership;
- existing user asset dimensions, transparency, source hashes, and runtime paths.

Replacing a fallback requires adding approved runtime art and updating its semantic manifest record; simulation or authoritative command code must not change.

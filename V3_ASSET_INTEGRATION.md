# Cowboy Simulator V3 Asset Integration

## Source inventory

The user pack is located at:

```text
cowboy-simulator-v3-assets/
```

It contains:

- `docs/V3_ART_BIBLE.md`
- `docs/V3_ASSET_CATALOG.md`
- `docs/V3_ASSET_MANIFEST.csv`
- `docs/V3_ASSET_MANIFEST.json`
- `docs/V3_ASSET_PLAN.md`
- `docs/V3_CODEX_HANDOFF.md`
- `docs/V3_STYLE_LOCK_REVIEW.md`
- source PNGs, high-resolution originals, chroma-key working files, rejected revisions, previews, and Python audit tools

The source pack remains unchanged. Runtime copies belong under:

```text
public/assets/v3/
  user/
  runtime/
```

## Audit result at integration start

The canonical manifest contains 502 records:

| Status            | Count |
| ----------------- | ----: |
| `planned`         |   487 |
| `candidate`       |    14 |
| `rejected`        |     1 |
| `approved-source` |     0 |
| `normalized`      |     0 |
| `runtime-ready`   |     0 |

Approval status:

| Approval         | Count |
| ---------------- | ----: |
| `not-reviewed`   |   501 |
| `needs-revision` |     1 |
| `approved`       |     0 |

The pack originally stopped at style-lock approval and its `runtime/` directory was intentionally empty. On 2026-07-29, the user explicitly approved integrating the production-usable ChatGPT Work output into this repository. The source manifest and source images remain unchanged; repository-owned promotion metadata is generated at:

```text
public/assets/v3/user/V3_RUNTIME_INDEX.json
```

## Runtime policy

1. User assets are loaded by stable `asset_id`.
2. A user record is production-eligible only when:
   - `status === "runtime-ready"`;
   - `approval_status === "approved"`;
   - its runtime file exists and decodes;
   - its dimensions, alpha, anchor, direction, animation, frame count, and optional nine-slice metadata validate.
3. Candidate records are promoted only after explicit user approval, recorded with provenance in the repository-owned runtime index, and validated before loading.
4. Planned, rejected, superseded, preview, and review-board records are not production art.
5. Missing production IDs resolve through the V3 fallback registry.
6. The fallback registry preserves the intended semantic ID, scale, anchor, direction, clip, and variant.
7. Replacing a fallback requires only a manifest promotion and runtime file; scene code does not change.

## Integrated user assets

Ten source assets are copied deterministically by `scripts/assets/integrate-v3-user-assets.mjs`:

- `branding.ranch-crest`;
- `ui.frame.primary-overlay`, with measured nine-slice and safe-padding metadata;
- `worker.capataz.seed.neutral`;
- `worker.mano-derecha.seed.neutral`;
- neutral cattle seeds for female calf, male calf, heifer, steer, cow, and bull.

The HUD uses the user crest, primary management windows use the user nine-slice frame, and idle workers/cattle use the user neutral sprites at bottom-center world anchors. Worker task clips and cattle activity clips switch to directional generated atlases because matching source frames do not exist yet.

The four style-lock preview/contact-sheet records are review artifacts rather than runtime assets. The rejected steer revision is preserved but not integrated; the corrected `r002` steer is used.

## Fallback strategy

Twenty-three original deterministic SVG or CSS assets remain as compatible runtime fallbacks:

- four-direction worker atlases;
- six four-direction cattle atlases;
- four-direction tractor and pickup atlases;
- structure and gate facade sprites;
- prop and effect sprites;
- ranch crest and UI material frames;
- live DOM icons from the existing local icon system.

Every fallback record includes:

- stable manifest ID;
- `source: "fallback"`;
- runtime path;
- frame dimensions;
- bottom-center or UI anchor;
- supported directions and clips;
- replacement notes.

Fallbacks are intentionally compatible rather than represented as approved final art.

## Validation

`npm run assets:report` and `npm run assets:validate` check:

- canonical JSON parse;
- schema version and record count;
- unique asset IDs;
- valid status and approval values;
- valid directions and animation names;
- positive frame counts;
- bottom-center anchors for world sprites;
- exact source/runtime path resolution;
- PNG signature, chunk integrity, decode, dimensions, and alpha;
- SVG parse, view box, dimensions, and transparency expectations;
- atlas metadata;
- nine-slice metadata and safe padding;
- fallback registry completeness;
- broken runtime paths.

The generated reports are:

```text
.logs/v3-asset-report.json
.logs/v3-missing-assets.md
```

The missing-assets report lists every exact manifest ID and distinguishes planned art, candidates awaiting integration, rejected revisions, unavailable sources, and runtime failures. The current audit records 10 approved user runtime assets, 487 planned gaps, zero usable candidates awaiting integration, zero unavailable sources, and zero broken runtime paths.

## Promotion workflow

1. Explicitly approve a source revision for repository integration.
2. Produce all required directions and complete strips from the approved seed.
3. Normalize with one family scale and a bottom-center anchor.
4. Review in the live V3 ranch.
5. Create optimized runtime copies without overwriting source files.
6. Record exact records as `runtime-ready` and `approved` in the repository runtime index, including source provenance.
7. Run `npm run assets:report` and `npm run assets:validate`.
8. Confirm that the fallback count decreases and no broken runtime path is introduced.

## Remaining art limitation

The supplied production-ready source set contains neutral sprite seeds, not the four directional animation strips described by the canonical manifest. The approved seeds therefore improve idle workers and cattle without pretending to cover walking, carrying, working, eating, drinking, resting, stressed, chute, or vehicle animation. Those gaps and the still-planned structure, effect, icon, texture, and UI families remain explicit fallbacks and are itemized in `.logs/v3-missing-assets.md`.

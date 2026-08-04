#!/usr/bin/env python3
"""Build the V3 JSON and CSV asset manifests from deterministic production rules."""

from __future__ import annotations

import csv
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
FIELDS = [
    "asset_id",
    "category",
    "name",
    "source_file",
    "runtime_file",
    "asset_type",
    "direction",
    "animation",
    "frame_count",
    "dimensions",
    "anchor",
    "transparency",
    "revision",
    "status",
    "approval_status",
    "intended_use",
    "notes",
]


def slug(value: str) -> str:
    return value.lower().replace(" ", "-").replace("/", "-").replace("×", "x")


def record(
    asset_id: str,
    category: str,
    name: str,
    *,
    source_file: str = "",
    runtime_file: str = "",
    asset_type: str,
    direction: str = "none",
    animation: str = "none",
    frame_count: int = 1,
    dimensions: str,
    anchor: str = "center (0.5,0.5)",
    transparency: str = "required",
    revision: str = "r001",
    status: str = "planned",
    approval_status: str = "not-reviewed",
    intended_use: str,
    notes: str = "",
) -> dict:
    return {
        "asset_id": asset_id,
        "category": category,
        "name": name,
        "source_file": source_file,
        "runtime_file": runtime_file,
        "asset_type": asset_type,
        "direction": direction,
        "animation": animation,
        "frame_count": frame_count,
        "dimensions": dimensions,
        "anchor": anchor,
        "transparency": transparency,
        "revision": revision,
        "status": status,
        "approval_status": approval_status,
        "intended_use": intended_use,
        "notes": notes,
    }


records: list[dict] = []

for item in ["ranch crest", "compact hud crest", "loading emblem"]:
    key = slug(item)
    records.append(
        record(
            f"branding.{key}",
            "branding",
            item.title(),
            source_file=f"source/branding/v3_branding_{key}_r001.png",
            runtime_file=f"runtime/branding/v3_branding_{key}_r001.webp",
            asset_type="branding-mark",
            dimensions="1024x1024 source; <=512x512 runtime",
            intended_use="Game identity and loading/HUD branding",
            notes="Original Modern Frontier Illustrated mark; no functional text baked in.",
        )
    )

ui_frames = [
    "primary overlay",
    "compact modal",
    "inspector",
    "tooltip",
    "title plate",
    "notification",
    "confirmation modal",
    "warning modal",
]
for item in ui_frames:
    key = slug(item)
    records.append(
        record(
            f"ui.frame.{key}",
            "ui",
            item.title(),
            source_file=f"source/ui/v3_ui_{key}_r001.png",
            runtime_file=f"runtime/ui/v3_ui_{key}_r001.png",
            asset_type="nine-slice-frame",
            dimensions="512x512 source; measured nine-slice runtime",
            intended_use="Scalable DOM overlay frame over live ranch",
            notes="Requires JSON slice metadata and small/medium/large stretch previews.",
        )
    )

for item in ["default", "hover", "pressed", "disabled", "selected"]:
    records.append(
        record(
            f"ui.button.{item}",
            "ui",
            f"Button {item.title()}",
            source_file=f"source/ui/v3_ui_button-{item}_r001.png",
            runtime_file=f"runtime/ui/v3_ui_button-{item}_r001.png",
            asset_type="button-state",
            dimensions="384x192 source; scalable runtime",
            intended_use="DOM button background state",
            notes="Text and action icon remain live/separate.",
        )
    )

for item in ["inactive", "hover", "active", "disabled"]:
    records.append(
        record(
            f"ui.tab.{item}",
            "ui",
            f"Tab {item.title()}",
            source_file=f"source/ui/v3_ui_tab-{item}_r001.png",
            runtime_file=f"runtime/ui/v3_ui_tab-{item}_r001.png",
            asset_type="tab-state",
            dimensions="320x160 source; scalable runtime",
            intended_use="DOM navigation tab background",
            notes="Tab label remains live HTML.",
        )
    )

for item, asset_type in [
    ("resource badge", "badge-frame"),
    ("status chip", "chip-frame"),
    ("progress bar", "progress-frame"),
    ("crest frame", "hud-frame"),
    ("ranch name plate", "hud-frame"),
    ("day time capsule", "hud-frame"),
    ("simulation mode indicator", "hud-frame"),
    ("resource ribbon", "hud-frame"),
    ("time controls", "hud-frame"),
    ("management launcher", "hud-frame"),
    ("context actions", "hud-frame"),
]:
    key = slug(item)
    records.append(
        record(
            f"ui.hud.{key}",
            "ui",
            item.title(),
            source_file=f"source/ui/v3_ui_{key}_r001.png",
            runtime_file=f"runtime/ui/v3_ui_{key}_r001.png",
            asset_type=asset_type,
            dimensions="512x256 source; responsive runtime",
            intended_use="Low-chrome HUD shell over live ranch",
            notes="Functional text, values, and icons are live or separately loaded.",
        )
    )

icon_groups = {
    "resource": [
        "money",
        "water",
        "total feed",
        "corn",
        "alfalfa",
        "straw",
        "diesel",
        "gasoline",
        "electricity",
        "cattle",
    ],
    "system": ["alerts", "play", "pause", "1x", "4x", "12x", "quality", "mute"],
    "launcher": [
        "build",
        "ranch",
        "cattle",
        "resources",
        "tasks",
        "workers",
        "machinery",
        "finances",
        "scenarios",
        "settings",
    ],
    "navigation": ["close", "back", "confirm", "cancel"],
    "action": [
        "inspect",
        "focus",
        "assign",
        "move",
        "feed",
        "refill",
        "vaccinate",
        "medicate",
        "attach tag",
        "pregnancy check",
        "sell",
        "open gate",
        "close gate",
        "repair",
        "maintain",
        "refuel",
        "purchase",
        "build",
    ],
    "marker": [
        "parcel",
        "destination",
        "task",
        "sale ready",
        "low resource",
        "maintenance",
        "alert",
    ],
}
for group, items in icon_groups.items():
    for item in items:
        key = slug(item)
        records.append(
            record(
                f"icon.{group}.{key}",
                "icons",
                f"{item.title()} Icon",
                source_file=f"source/icons/v3_icon_{group}-{key}_r001.png",
                runtime_file=f"runtime/icons/v3_icon_{group}-{key}_r001.webp",
                asset_type="icon",
                dimensions="256x256 source; 24-128px runtime",
                intended_use=f"{group.title()} icon",
                notes="Validate at 16, 24, 32, and 48 CSS px; no baked label.",
            )
        )

worker_specs = {
    "capataz": [
        "idle",
        "walk",
        "inspect",
        "point prioritize",
        "carry",
        "fill feeder",
        "fill trough",
        "repair",
        "vaccinate treat",
        "operate chute",
        "enter vehicle",
        "drive",
        "complete task",
        "blocked",
        "low energy",
    ],
    "mano-derecha": [
        "idle",
        "walk",
        "carry",
        "fill feeder",
        "fill trough",
        "repair",
        "vaccinate treat",
        "operate chute",
        "enter vehicle",
        "drive",
        "complete task",
        "blocked",
        "low energy",
    ],
}
frame_counts = {
    "idle": 6,
    "walk": 8,
    "carry": 8,
    "enter vehicle": 6,
    "drive": 6,
    "complete task": 6,
    "blocked": 6,
    "low energy": 6,
}
directions = ["ne", "se", "sw", "nw"]
for worker, animations in worker_specs.items():
    records.append(
        record(
            f"worker.{worker}.seed.neutral",
            "workers",
            f"{worker.replace('-', ' ').title()} Neutral Seed",
            source_file=f"source/sprites/workers/v3_worker_{worker}_neutral_r001.png",
            runtime_file="",
            asset_type="sprite-seed",
            dimensions="512x512 source",
            anchor="bottom-center (0.5,1.0)",
            intended_use="Approved identity source for directional seeds",
            notes="Must be approved before any directional or animation generation.",
        )
    )
    for direction in directions:
        records.append(
            record(
                f"worker.{worker}.seed.{direction}",
                "workers",
                f"{worker.replace('-', ' ').title()} {direction.upper()} Seed",
                source_file=f"source/sprites/workers/v3_worker_{worker}_{direction}_idle-seed_r001.png",
                runtime_file=f"runtime/sprites/workers/{worker}/idle/{direction}/frame-01.webp",
                asset_type="directional-sprite-seed",
                direction=direction,
                animation="idle",
                dimensions="512x512 source; 256x256 runtime",
                anchor="bottom-center (0.5,1.0)",
                intended_use="Approved directional source and idle frame 01",
                notes="Do not derive before neutral seed approval.",
            )
        )
        for animation in animations:
            key = slug(animation)
            count = frame_counts.get(animation, 8)
            records.append(
                record(
                    f"worker.{worker}.{direction}.{key}",
                    "workers",
                    f"{worker.replace('-', ' ').title()} {direction.upper()} {animation.title()}",
                    source_file=f"source/sprites/workers/v3_worker_{worker}_{direction}_{key}-strip_r001.png",
                    runtime_file=f"runtime/sprites/workers/{worker}/{key}/{direction}/",
                    asset_type="animation-strip",
                    direction=direction,
                    animation=key,
                    frame_count=count,
                    dimensions=f"{count * 512}x512 strip; 256x256 frames",
                    anchor="bottom-center (0.5,1.0)",
                    intended_use=f"{worker.replace('-', ' ').title()} {animation} animation",
                    notes="Generate whole strip from approved directional seed; normalize with one scale; preview before approval.",
                )
            )
    for portrait in ["neutral", "alert", "working", "tired", "success"]:
        records.append(
            record(
                f"worker.{worker}.portrait.{portrait}",
                "workers",
                f"{worker.replace('-', ' ').title()} Portrait {portrait.title()}",
                source_file=f"source/sprites/workers/v3_worker_{worker}_portrait-{portrait}_r001.png",
                runtime_file=f"runtime/sprites/workers/{worker}/portraits/{portrait}.webp",
                asset_type="portrait",
                dimensions="512x512 source; 256x256 runtime",
                intended_use="Worker inspector and task feedback portrait",
                notes="Preserve exact approved worker identity.",
            )
        )

cattle_types = ["female-calf", "male-calf", "heifer", "steer", "cow", "bull"]
cattle_animations = ["idle", "walk", "eat", "drink", "rest", "stressed", "chute-inspection-idle"]
for cattle in cattle_types:
    records.append(
        record(
            f"cattle.{cattle}.seed.neutral",
            "cattle",
            f"{cattle.replace('-', ' ').title()} Neutral Seed",
            source_file=f"source/sprites/cattle/v3_cattle_{cattle}_neutral_r001.png",
            runtime_file="",
            asset_type="sprite-seed",
            dimensions="512x512 source",
            anchor="bottom-center (0.5,1.0)",
            intended_use="Approved cattle identity and silhouette source",
            notes="Category must read through proportion and silhouette, not labels.",
        )
    )
    for direction in directions:
        records.append(
            record(
                f"cattle.{cattle}.seed.{direction}",
                "cattle",
                f"{cattle.replace('-', ' ').title()} {direction.upper()} Seed",
                source_file=f"source/sprites/cattle/v3_cattle_{cattle}_{direction}_idle-seed_r001.png",
                runtime_file=f"runtime/sprites/cattle/{cattle}/idle/{direction}/frame-01.webp",
                asset_type="directional-sprite-seed",
                direction=direction,
                animation="idle",
                dimensions="512x512 source; 256x256 runtime",
                anchor="bottom-center (0.5,1.0)",
                intended_use="Approved directional source and idle frame 01",
                notes="Markings, proportions, palette, and lighting must match the neutral seed.",
            )
        )
        for animation in cattle_animations:
            count = frame_counts.get(animation, 6 if animation in {"rest", "stressed", "chute-inspection-idle"} else 8)
            records.append(
                record(
                    f"cattle.{cattle}.{direction}.{animation}",
                    "cattle",
                    f"{cattle.replace('-', ' ').title()} {direction.upper()} {animation.replace('-', ' ').title()}",
                    source_file=f"source/sprites/cattle/v3_cattle_{cattle}_{direction}_{animation}-strip_r001.png",
                    runtime_file=f"runtime/sprites/cattle/{cattle}/{animation}/{direction}/",
                    asset_type="animation-strip",
                    direction=direction,
                    animation=animation,
                    frame_count=count,
                    dimensions=f"{count * 512}x512 strip; 256x256 frames",
                    anchor="bottom-center (0.5,1.0)",
                    intended_use=f"{cattle.replace('-', ' ').title()} {animation.replace('-', ' ')} animation",
                    notes="Generate whole strip from approved directional seed; shared scale and anchor required.",
                )
            )

for item in [
    "warehouse",
    "water tank",
    "feeder empty",
    "feeder low",
    "feeder medium",
    "feeder full",
    "trough empty",
    "trough low",
    "trough medium",
    "trough full",
    "gate open",
    "gate closed",
    "gate damaged",
    "gate repaired",
    "cattle alley",
    "cattle chute",
    "fence straight",
    "fence corner",
    "fence end",
]:
    key = slug(item)
    records.append(
        record(
            f"structure.{key}",
            "structures",
            item.title(),
            source_file=f"source/sprites/structures/v3_structure_{key}_r001.png",
            runtime_file=f"runtime/sprites/structures/v3_structure_{key}_r001.webp",
            asset_type="isometric-structure-sprite",
            dimensions="1024x1024 source; <=1024px runtime",
            anchor="bottom-center (0.5,1.0)",
            intended_use="Illustrated structure placed in 3D ranch",
            notes="World scale must be calibrated against an existing ranch screenshot.",
        )
    )

for vehicle in ["tractor", "pickup"]:
    for direction in directions:
        records.append(
            record(
                f"vehicle.{vehicle}.seed.{direction}",
                "vehicles",
                f"{vehicle.title()} {direction.upper()} Seed",
                source_file=f"source/sprites/vehicles/v3_vehicle_{vehicle}_{direction}_seed_r001.png",
                runtime_file=f"runtime/sprites/vehicles/{vehicle}/idle/{direction}/frame-01.webp",
                asset_type="directional-vehicle-seed",
                direction=direction,
                dimensions="768x768 source; 384-512px runtime",
                anchor="bottom-center (0.5,1.0)",
                intended_use="Directional vehicle source",
                notes="Lighting, wheelbase, equipment, and wear must remain stable across directions.",
            )
        )
        records.append(
            record(
                f"vehicle.{vehicle}.{direction}.drive",
                "vehicles",
                f"{vehicle.title()} {direction.upper()} Drive",
                source_file=f"source/sprites/vehicles/v3_vehicle_{vehicle}_{direction}_drive-strip_r001.png",
                runtime_file=f"runtime/sprites/vehicles/{vehicle}/drive/{direction}/",
                asset_type="animation-strip",
                direction=direction,
                animation="drive",
                frame_count=6,
                dimensions="4608x768 strip; 384-512px runtime frames",
                anchor="bottom-center (0.5,1.0)",
                intended_use="Vehicle movement animation",
                notes="Use approved directional seed; dust remains a separate effect.",
            )
        )

for item in [
    "medicine crate",
    "vaccine crate",
    "feed sacks",
    "hay bale",
    "straw bale",
    "diesel container",
    "gasoline container",
    "repair tools",
    "construction stage overlay",
]:
    key = slug(item)
    records.append(
        record(
            f"prop.{key}",
            "props",
            item.title(),
            source_file=f"source/sprites/props/v3_prop_{key}_r001.png",
            runtime_file=f"runtime/sprites/props/v3_prop_{key}_r001.webp",
            asset_type="isometric-prop-sprite",
            dimensions="512x512 source; 128-512px runtime",
            anchor="bottom-center (0.5,1.0)",
            intended_use="Ranch prop or construction state overlay",
        )
    )

effects = [
    "walking dust",
    "cattle dust",
    "vehicle dust",
    "construction",
    "repair sparks",
    "feed fill",
    "water fill",
    "selection pulse",
    "destination pulse",
    "route nodes",
    "task completion",
    "warning",
    "danger",
    "parcel purchase",
    "animal sale",
    "money resource delta",
    "scenario milestone",
    "sale ready shimmer",
    "birth transition",
    "newborn reveal",
]
for item in effects:
    key = slug(item)
    records.append(
        record(
            f"effect.{key}",
            "effects",
            item.title(),
            source_file=f"source/sprites/effects/v3_effect_{key}-strip_r001.png",
            runtime_file=f"runtime/sprites/effects/{key}/",
            asset_type="effect-animation-strip",
            animation=key,
            frame_count=8,
            dimensions="4096x512 source strip; 128-256px runtime frames",
            anchor="bottom-center (0.5,1.0)",
            intended_use="Transparent world or UI feedback effect",
            notes="No scenery or baked labels; validate over light and dark backgrounds.",
        )
    )

for item in [
    "ranch dirt",
    "compacted path",
    "dry grass",
    "trough mud",
    "fence wood",
    "galvanized steel",
    "painted metal",
    "concrete",
    "warehouse walls",
    "warehouse roof",
    "water tank",
    "leather ui",
    "canvas ui",
    "enamel signs",
    "brass trim",
]:
    key = slug(item)
    records.append(
        record(
            f"texture.{key}",
            "textures",
            item.title(),
            source_file=f"source/textures/v3_texture_{key}_r001.png",
            runtime_file=f"runtime/textures/v3_texture_{key}_r001.webp",
            asset_type="tileable-texture",
            dimensions="1024x1024 source; 256-512px runtime",
            anchor="none",
            transparency="not-required",
            intended_use="Tileable or reusable material texture",
            notes="Must pass 3x3 repeat review and distance/mipmap check.",
        )
    )

records.append(
    record(
        "preview.style-lock.direction-board",
        "previews",
        "Style Lock Direction Board",
        source_file="previews/style-lock/v3_style-lock_direction-board_r001.png",
        runtime_file="",
        asset_type="review-board",
        dimensions="1536x1024",
        anchor="none",
        transparency="not-required",
        intended_use="User review of visual identity before source production",
        notes="Not a runtime asset; labels may appear only in the preview margin.",
    )
)

current_candidates = {
    "branding.ranch-crest": {
        "status": "candidate",
        "dimensions": "1024x1024",
        "notes": "Transparent r001 style-lock candidate; awaiting explicit visual approval.",
    },
    "ui.frame.primary-overlay": {
        "status": "candidate",
        "dimensions": "1536x1024 candidate source; nine-slice values not yet measured",
        "notes": "Transparent r001 style-lock candidate; artwork is not yet approved or sliced.",
    },
    "worker.capataz.seed.neutral": {
        "status": "candidate",
        "dimensions": "512x512",
        "notes": "Transparent r001 neutral candidate; normalized with the shared worker scale and bottom-center anchor.",
    },
    "worker.mano-derecha.seed.neutral": {
        "status": "candidate",
        "dimensions": "512x512",
        "notes": "Transparent r001 neutral candidate; normalized with the shared worker scale and bottom-center anchor.",
    },
    "cattle.female-calf.seed.neutral": {
        "status": "candidate",
        "dimensions": "512x512",
        "notes": "Transparent r001 neutral candidate; normalized with the shared cattle scale and bottom-center anchor.",
    },
    "cattle.male-calf.seed.neutral": {
        "status": "candidate",
        "dimensions": "512x512",
        "notes": "Transparent r001 neutral candidate; normalized with the shared cattle scale and bottom-center anchor.",
    },
    "cattle.heifer.seed.neutral": {
        "status": "candidate",
        "dimensions": "512x512",
        "notes": "Transparent r001 neutral candidate; normalized with the shared cattle scale and bottom-center anchor.",
    },
    "cattle.cow.seed.neutral": {
        "status": "candidate",
        "dimensions": "512x512",
        "notes": "Transparent r001 neutral candidate; normalized with the shared cattle scale and bottom-center anchor.",
    },
    "cattle.bull.seed.neutral": {
        "status": "candidate",
        "dimensions": "512x512",
        "notes": "Transparent r001 neutral candidate; normalized with the shared cattle scale and bottom-center anchor.",
    },
    "preview.style-lock.direction-board": {
        "status": "candidate",
        "dimensions": "1536x1024",
        "notes": "Review board only; not a runtime asset and not an approval substitute for isolated sources.",
    },
}
for item in records:
    update = current_candidates.get(item["asset_id"])
    if update:
        item.update(update)

for item in records:
    if item["asset_id"] == "cattle.steer.seed.neutral":
        item.update(
            {
                "asset_id": "cattle.steer.seed.neutral.rejected-r001",
                "source_file": "source/sprites/cattle/rejected/v3_cattle_steer_neutral_r001.png",
                "runtime_file": "",
                "dimensions": "512x512",
                "status": "rejected",
                "approval_status": "needs-revision",
                "notes": "Rejected during internal review because the neutral pose faced the opposite screen direction from the family.",
            }
        )
        break

records.append(
    record(
        "cattle.steer.seed.neutral",
        "cattle",
        "Steer Neutral Seed",
        source_file="source/sprites/cattle/v3_cattle_steer_neutral_r002.png",
        runtime_file="",
        asset_type="sprite-seed",
        dimensions="512x512",
        anchor="bottom-center (0.5,1.0)",
        revision="r002",
        status="candidate",
        approval_status="not-reviewed",
        intended_use="Approved cattle identity and silhouette source",
        notes="Corrected screen direction; transparent candidate normalized with shared cattle scale.",
    )
)

records.extend(
    [
        record(
            "preview.style-lock.worker-seeds",
            "previews",
            "Worker Neutral Seed Preview",
            source_file="previews/style-lock/v3_workers_neutral-seeds_preview_r001.png",
            runtime_file="",
            asset_type="review-sheet",
            dimensions="1040x512",
            anchor="none",
            transparency="not-required",
            status="candidate",
            intended_use="Shared-scale and transparency review for worker candidates",
            notes="Checkerboard review sheet generated from normalized candidates.",
        ),
        record(
            "preview.style-lock.cattle-seeds",
            "previews",
            "Cattle Neutral Seed Preview",
            source_file="previews/style-lock/v3_cattle_neutral-seeds_preview_r001.png",
            runtime_file="",
            asset_type="review-sheet",
            dimensions="1568x1040",
            anchor="none",
            transparency="not-required",
            status="candidate",
            intended_use="Shared-scale, silhouette, direction, and transparency review for cattle candidates",
            notes="Checkerboard review sheet generated from normalized candidates; steer uses r002.",
        ),
        record(
            "preview.style-lock.contact-sheet",
            "previews",
            "Style Lock Candidate Contact Sheet",
            source_file="previews/contact-sheets/v3_style-lock_contact-sheet_r001.png",
            runtime_file="",
            asset_type="review-sheet",
            dimensions="1536x1152",
            anchor="none",
            transparency="not-required",
            status="candidate",
            intended_use="Single-page review of branding, HUD frame, workers, and cattle candidates",
            notes="Preview only; isolated source files remain authoritative for technical review.",
        ),
    ]
)

seen: set[str] = set()
duplicates: list[str] = []
for item in records:
    if item["asset_id"] in seen:
        duplicates.append(item["asset_id"])
    seen.add(item["asset_id"])
if duplicates:
    raise SystemExit(f"Duplicate asset IDs: {duplicates}")

records.sort(key=lambda item: item["asset_id"])
DOCS.mkdir(parents=True, exist_ok=True)

json_path = DOCS / "V3_ASSET_MANIFEST.json"
csv_path = DOCS / "V3_ASSET_MANIFEST.csv"

json_path.write_text(
    json.dumps(
        {
            "schema_version": "1.0",
            "project": "Cowboy Simulator V3",
            "art_direction": "Modern Frontier Illustrated",
            "generated_by": "tools/build_manifest.py",
            "asset_count": len(records),
            "assets": records,
        },
        indent=2,
        ensure_ascii=False,
    )
    + "\n",
    encoding="utf-8",
)

with csv_path.open("w", encoding="utf-8", newline="") as handle:
    writer = csv.DictWriter(handle, fieldnames=FIELDS)
    writer.writeheader()
    writer.writerows(records)

print(f"Wrote {len(records)} records")
print(json_path)
print(csv_path)

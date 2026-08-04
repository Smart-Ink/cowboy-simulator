#!/usr/bin/env python3
"""Audit V3 manifest integrity and status/path claims."""

from __future__ import annotations

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "docs/V3_ASSET_MANIFEST.json"
VALID_STATUSES = {
    "planned",
    "concept",
    "candidate",
    "approved-source",
    "normalized",
    "runtime-ready",
    "rejected",
    "superseded",
}
VALID_APPROVAL = {"not-reviewed", "needs-revision", "approved"}
PATH_REQUIRED = {
    "concept",
    "candidate",
    "approved-source",
    "normalized",
    "runtime-ready",
    "rejected",
    "superseded",
}


def main() -> None:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    assets = data["assets"]
    errors: list[str] = []
    ids: set[str] = set()

    if data["asset_count"] != len(assets):
        errors.append("asset_count does not match assets length")

    for asset in assets:
        asset_id = asset["asset_id"]
        if asset_id in ids:
            errors.append(f"duplicate asset_id: {asset_id}")
        ids.add(asset_id)

        if asset["status"] not in VALID_STATUSES:
            errors.append(f"{asset_id}: invalid status {asset['status']}")
        if asset["approval_status"] not in VALID_APPROVAL:
            errors.append(
                f"{asset_id}: invalid approval status {asset['approval_status']}"
            )
        if int(asset["frame_count"]) < 1:
            errors.append(f"{asset_id}: frame_count must be positive")

        if asset["status"] in PATH_REQUIRED:
            source = asset["source_file"]
            if not source:
                errors.append(f"{asset_id}: {asset['status']} requires source_file")
            elif not (ROOT / source).exists():
                errors.append(f"{asset_id}: missing source file {source}")

        if asset["status"] == "runtime-ready":
            runtime = asset["runtime_file"]
            if not runtime or not (ROOT / runtime).exists():
                errors.append(f"{asset_id}: runtime-ready path missing: {runtime}")

        if asset["asset_type"] in {
            "sprite-seed",
            "directional-sprite-seed",
            "animation-strip",
            "directional-vehicle-seed",
        } and not asset["anchor"].startswith("bottom-center"):
            errors.append(f"{asset_id}: sprite anchor is not bottom-center")

    if errors:
        print("\n".join(errors))
        raise SystemExit(1)
    print(f"Manifest audit passed: {len(assets)} unique records")


if __name__ == "__main__":
    main()


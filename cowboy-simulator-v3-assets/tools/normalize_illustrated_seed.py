#!/usr/bin/env python3
"""Normalize one anti-aliased illustrated seed to a fixed bottom-center canvas."""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--frame-size", type=int, default=512)
    parser.add_argument("--max-width-ratio", type=float, default=0.90)
    parser.add_argument("--max-height-ratio", type=float, default=0.95)
    parser.add_argument("--alpha-threshold", type=int, default=8)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    image = Image.open(args.input).convert("RGBA")
    alpha = image.getchannel("A").point(
        lambda value: 255 if value > args.alpha_threshold else 0
    )
    bbox = alpha.getbbox()
    if bbox is None:
        raise SystemExit("No visible subject found.")
    subject = image.crop(bbox)

    max_width = max(1, round(args.frame_size * args.max_width_ratio))
    max_height = max(1, round(args.frame_size * args.max_height_ratio))
    scale = min(max_width / subject.width, max_height / subject.height)
    width = max(1, round(subject.width * scale))
    height = max(1, round(subject.height * scale))
    subject = subject.resize((width, height), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (args.frame_size, args.frame_size), (0, 0, 0, 0))
    left = (args.frame_size - width) // 2
    top = args.frame_size - height
    canvas.alpha_composite(subject, (left, top))
    canvas.putalpha(
        canvas.getchannel("A").point(
            lambda value: 0 if value <= args.alpha_threshold else value
        )
    )

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path)
    print(
        f"Wrote {out_path} | subject={width}x{height} "
        f"| anchor=bottom-center (0.5,1.0)"
    )


if __name__ == "__main__":
    main()

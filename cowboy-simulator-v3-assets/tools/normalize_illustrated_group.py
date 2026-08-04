#!/usr/bin/env python3
"""Normalize related illustrated seeds with one shared scale and anchor."""

from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--inputs", nargs="+", required=True)
    parser.add_argument("--out-dir", required=True)
    parser.add_argument("--frame-size", type=int, default=512)
    parser.add_argument("--max-width-ratio", type=float, default=0.90)
    parser.add_argument("--max-height-ratio", type=float, default=0.95)
    parser.add_argument("--alpha-threshold", type=int, default=8)
    return parser.parse_args()


def crop_visible(image: Image.Image, threshold: int) -> Image.Image:
    alpha = image.getchannel("A").point(lambda value: 255 if value > threshold else 0)
    bbox = alpha.getbbox()
    if bbox is None:
        raise SystemExit("No visible subject found.")
    return image.crop(bbox)


def main() -> None:
    args = parse_args()
    paths = [Path(value) for value in args.inputs]
    subjects = [
        crop_visible(Image.open(path).convert("RGBA"), args.alpha_threshold)
        for path in paths
    ]
    union_width = max(subject.width for subject in subjects)
    union_height = max(subject.height for subject in subjects)
    max_width = max(1, round(args.frame_size * args.max_width_ratio))
    max_height = max(1, round(args.frame_size * args.max_height_ratio))
    scale = min(max_width / union_width, max_height / union_height)

    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    for path, subject in zip(paths, subjects):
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
        out_path = out_dir / path.name
        canvas.save(out_path)
        print(
            f"Wrote {out_path} | subject={width}x{height} "
            f"| shared-scale={scale:.6f} | anchor=bottom-center (0.5,1.0)"
        )


if __name__ == "__main__":
    main()

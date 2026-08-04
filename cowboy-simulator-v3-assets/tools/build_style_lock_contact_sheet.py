#!/usr/bin/env python3
"""Build an 8-bit review contact sheet from the current style-lock previews."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
ITEMS = [
    ("Ranch crest candidate", ROOT / "previews/style-lock/v3_branding_preview_r001.png"),
    ("Primary HUD frame candidate", ROOT / "previews/style-lock/v3_ui_foundation_preview_r001.png"),
    ("Worker neutral seeds", ROOT / "previews/style-lock/v3_workers_neutral-seeds_preview_r001.png"),
    ("Cattle neutral seeds", ROOT / "previews/style-lock/v3_cattle_neutral-seeds_preview_r001.png"),
]
OUT = ROOT / "previews/contact-sheets/v3_style-lock_contact-sheet_r001.png"


def main() -> None:
    canvas = Image.new("RGB", (1536, 1152), "#F3E4C3")
    draw = ImageDraw.Draw(canvas)
    font = ImageFont.load_default()
    margin = 24
    gap = 24
    cell_width = (canvas.width - margin * 2 - gap) // 2
    cell_height = (canvas.height - margin * 2 - gap) // 2

    for index, (label, path) in enumerate(ITEMS):
        row, column = divmod(index, 2)
        left = margin + column * (cell_width + gap)
        top = margin + row * (cell_height + gap)
        draw.rounded_rectangle(
            (left, top, left + cell_width, top + cell_height),
            radius=18,
            fill="#E1E6EB",
            outline="#75472D",
            width=3,
        )
        image = Image.open(path).convert("RGBA")
        image.thumbnail((cell_width - 32, cell_height - 64), Image.Resampling.LANCZOS)
        image_left = left + (cell_width - image.width) // 2
        image_top = top + 16
        canvas.paste(image.convert("RGB"), (image_left, image_top))
        text_box = draw.textbbox((0, 0), label, font=font)
        text_width = text_box[2] - text_box[0]
        draw.text(
            (left + (cell_width - text_width) // 2, top + cell_height - 30),
            label,
            font=font,
            fill="#2C2B29",
        )

    OUT.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT, format="PNG", optimize=True)
    print(OUT)


if __name__ == "__main__":
    main()


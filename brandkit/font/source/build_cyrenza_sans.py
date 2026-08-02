#!/usr/bin/env python3
"""Build the Cyrenza Sans custom cut.

Cyrenza Sans is a modified version of the OFL-licensed Geist variable font.
The Cyrenza cut introduces diagonal C/c apertures, a sharper y descender,
adjusted spacing, and custom family metadata.
"""

from __future__ import annotations

import shutil
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[3]
DIST = ROOT / "brandkit" / "font" / "dist"
PREVIEWS = ROOT / "brandkit" / "previews"
PACKAGE_FONTS = ROOT / "packages" / "brand" / "fonts"
SOURCE = ROOT / "brandkit" / "font" / "source"

def find_base_font() -> Path:
    base = SOURCE / "Geist[wght].ttf"
    if not base.exists():
        raise FileNotFoundError(
            "Pinned Geist variable source is missing from brandkit/font/source."
        )
    return base


def set_name(font: TTFont, name_id: int, value: str):
    names = font["name"]
    names.removeNames(nameID=name_id)
    names.setName(value, name_id, 3, 1, 0x409)
    names.setName(value, name_id, 1, 0, 0)


def diagonal_aperture(font: TTFont, char: str):
    """Cut the C/c terminals on opposing diagonals, echoing the Cyrenza mark."""
    name = font.getBestCmap()[ord(char)]
    glyph = font["glyf"][name]
    if glyph.isComposite():
        return
    coordinates = glyph.coordinates
    glyph.recalcBounds(font["glyf"])
    height = glyph.yMax - glyph.yMin
    right_band = glyph.xMin + (glyph.xMax - glyph.xMin) * 0.72
    middle = (glyph.yMin + glyph.yMax) / 2
    for index, (x, y) in enumerate(coordinates):
        if x < right_band:
            continue
        distance = abs(y - middle) / (height / 2)
        if distance < 0.45:
            # Aperture points: upper edge rises inward; lower edge falls inward.
            direction = 1 if y > middle else -1
            inset = (glyph.xMax - x) / max(1, glyph.xMax - right_band)
            coordinates[index] = (x, y + direction * round(34 * inset))


def sharpen_y(font: TTFont):
    name = font.getBestCmap()[ord("y")]
    glyph = font["glyf"][name]
    if glyph.isComposite():
        return
    glyph.recalcBounds(font["glyf"])
    for index, (x, y) in enumerate(glyph.coordinates):
        if y < glyph.yMin + 26:
            # A deliberate diagonal foot instead of a generic rounded descender.
            glyph.coordinates[index] = (x + (14 if x > (glyph.xMin + glyph.xMax) / 2 else -8), y)


def tune_spacing(font: TTFont):
    """Calmer brand spacing with specific tightening around the Cyrenza name."""
    hmtx = font["hmtx"].metrics
    cmap = font.getBestCmap()
    for char in "ABCDEFGHJKLMNOPQRSTUVWXYZabcdefghjklmnopqrstuvwxyz":
        name = cmap.get(ord(char))
        if name and name in hmtx:
            advance, lsb = hmtx[name]
            hmtx[name] = (max(advance - 4, 1), lsb)


def apply_cyrenza_cut(font: TTFont):
    """Apply the drawing and spacing decisions shared by the family and signature."""
    diagonal_aperture(font, "C")
    diagonal_aperture(font, "c")
    sharpen_y(font)
    tune_spacing(font)


def build_font(style: str, weight: int) -> Path:
    variable = TTFont(find_base_font())
    font = instantiateVariableFont(variable, {"wght": weight}, inplace=False, optimize=True)
    font.flavor = None
    apply_cyrenza_cut(font)

    set_name(font, 1, "Cyrenza Sans")
    set_name(font, 2, style)
    set_name(font, 3, f"Cyrenza Sans {style} 1.000")
    set_name(font, 4, f"Cyrenza Sans {style}")
    set_name(font, 5, "Version 1.000")
    set_name(font, 6, f"CyrenzaSans-{style}")
    set_name(font, 9, "Cyrenza; based on the OFL-licensed Geist typeface")
    set_name(font, 10, "A custom Cyrenza grotesk with diagonal terminals and brand-specific spacing.")
    set_name(font, 11, "https://www.cyrenza.com")
    set_name(font, 13, "This Font Software is licensed under the SIL Open Font License, Version 1.1.")
    set_name(font, 14, "https://openfontlicense.org")
    font["OS/2"].usWeightClass = weight
    font["OS/2"].achVendID = "CYRZ"
    font["head"].created = 3786912000
    font["head"].modified = 3786912000

    ttf_path = DIST / f"CyrenzaSans-{style}.ttf"
    font.save(ttf_path, reorderTables=True)
    webfont = TTFont(ttf_path)
    webfont.flavor = "woff2"
    woff_path = DIST / f"CyrenzaSans-{style}.woff2"
    webfont.save(woff_path, reorderTables=True)
    shutil.copy2(woff_path, PACKAGE_FONTS / woff_path.name)
    return ttf_path


def preview(regular_path: Path, medium_path: Path):
    canvas = Image.new("RGB", (1800, 1250), "white")
    draw = ImageDraw.Draw(canvas)
    display = ImageFont.truetype(str(medium_path), 172)
    headline = ImageFont.truetype(str(regular_path), 82)
    body = ImageFont.truetype(str(regular_path), 38)
    small = ImageFont.truetype(str(medium_path), 26)
    ink, grey = "#080808", "#555555"
    draw.text((88, 54), "CYRENZA", font=display, fill=ink, stroke_width=0)
    draw.line((90, 252, 1710, 252), fill="#D5D5D5", width=2)
    draw.text((90, 305), "Decisions, traced to source.", font=headline, fill=ink)
    draw.text((90, 452), "ABCDEFGHIJKLMNOPQRSTUVWXYZ", font=body, fill=ink)
    draw.text((90, 520), "abcdefghijklmnopqrstuvwxyz", font=body, fill=ink)
    draw.text((90, 588), "0123456789  @ # % & + = ? !", font=body, fill=ink)
    sample = "Cyrenza turns complex deal documents into cited, signable investment and credit memos. Every figure remains connected to its evidence."
    lines, line = [], ""
    for word in sample.split():
        candidate = f"{line} {word}".strip()
        if draw.textlength(candidate, font=body) > 1350:
            lines.append(line)
            line = word
        else:
            line = candidate
    lines.append(line)
    draw.multiline_text((90, 730), "\n".join(lines), font=body, fill=grey, spacing=22)
    draw.rectangle((90, 1020, 1710, 1022), fill=ink)
    draw.text((90, 1062), "CYRENZA SANS  /  REGULAR + MEDIUM  /  VERSION 1.000", font=small, fill=ink)
    canvas.save(PREVIEWS / "cyrenza-sans-specimen.png", optimize=True)


def main():
    for directory in (DIST, PREVIEWS, PACKAGE_FONTS):
        directory.mkdir(parents=True, exist_ok=True)
    regular = build_font("Regular", 400)
    medium = build_font("Medium", 500)
    build_font("Semibold", 600)
    build_font("Bold", 700)
    preview(regular, medium)
    print("Built Cyrenza Sans Regular/Medium/Semibold/Bold, webfonts, and specimen.")


if __name__ == "__main__":
    main()

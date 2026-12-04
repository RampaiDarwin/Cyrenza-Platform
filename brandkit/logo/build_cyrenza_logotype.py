#!/usr/bin/env python3
"""Build the official Cyrenza logotype and supporting brand signatures.

The logotype is a fixed, outlined drawing based on the OFL-licensed
Newsreader display cut. It does not depend on a font being installed.
"""

from __future__ import annotations

import shutil
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


ROOT = Path(__file__).resolve().parents[2]
LOGO_DIR = ROOT / "brandkit" / "logo"
NEWSREADER = ROOT / "packages" / "brand" / "fonts" / "Newsreader-Roman.woff2"
PUBLIC_DIRS = tuple(
    directory
    for directory in (
        ROOT / "apps" / "marketing" / "public",
        ROOT / "apps" / "workspace" / "public",
        ROOT / "apps" / "learn" / "public",
    )
    if directory.exists()
)

WORD = "Cyrenza"
INK = "#050505"
PAPER = "#FFFFFF"
WORDMARK_WEIGHT = 500
WORDMARK_OPTICAL_SIZE = 72
PADDING = 24
SIGNATURE_GAP = 156

# Exact path used by the existing Cyrenza logomark.
MARK_PATH = "M4637 7509c-419-41-870-231-1211-512-189-156-403-400-524-598-187-307-293-604-344-964-20-143-17-555 6-690 89-538 320-995 678-1341 287-277 702-511 1082-610 33-9 111-25 171-37 104-20 149-21 857-24l748-4 25 25 25 25v541c0 465-2 545-15 570-9 17-17 31-18 32-1 1-333 5-737 8-721 6-736 7-813 29-398 113-709 418-821 806-52 179-60 447-18 630 84 366 325 669 655 825 196 93 201 93 762 98 351 2 501 0 530-8 34-10 126-97 578-548 296-295 547-554 558-574 17-34 19-60 19-313 0-288 5-323 45-339 9-3 268-6 574-6 550 0 559 0 585 21l26 20v595c0 498-2 599-14 622-18 33-1692 1705-1723 1721-26 13-1548 13-1686 0z"

# Hand-set spacing turns the font source into a fixed signature. The C/y and
# y/r relationships carry the most visual tension; the rest stay composed.
PAIR_ADJUSTMENTS = {
    ("C", "y"): -38,
    ("y", "r"): -30,
    ("r", "e"): -10,
    ("e", "n"): -6,
    ("n", "z"): -12,
    ("z", "a"): -18,
}


def signature_font(weight: int = WORDMARK_WEIGHT) -> TTFont:
    variable = TTFont(NEWSREADER)
    font = instantiateVariableFont(
        variable,
        {"wght": weight, "opsz": WORDMARK_OPTICAL_SIZE},
        inplace=False,
        optimize=True,
    )
    font.flavor = None
    return font


def draw_word(font: TTFont):
    glyph_set = font.getGlyphSet()
    cmap = font.getBestCmap()
    metrics = font["hmtx"].metrics
    x = 0
    paths: list[str] = []
    bounds: list[tuple[float, float, float, float]] = []

    for index, char in enumerate(WORD):
        glyph_name = cmap[ord(char)]
        path_pen = SVGPathPen(glyph_set)
        glyph_set[glyph_name].draw(path_pen)
        paths.append(f'<path d="{path_pen.getCommands()}" transform="translate({x} 0)"/>')

        bounds_pen = BoundsPen(glyph_set)
        glyph_set[glyph_name].draw(bounds_pen)
        if bounds_pen.bounds:
            x_min, y_min, x_max, y_max = bounds_pen.bounds
            bounds.append((x + x_min, y_min, x + x_max, y_max))

        x += metrics[glyph_name][0]
        if index + 1 < len(WORD):
            x += PAIR_ADJUSTMENTS.get((char, WORD[index + 1]), 0)

    return paths, bounds


def render_svg(font: TTFont, color: str, include_mark: bool = False) -> str:
    paths, bounds = draw_word(font)
    word_left = min(item[0] for item in bounds)
    word_bottom = min(item[1] for item in bounds)
    word_right = max(item[2] for item in bounds)
    word_top = max(item[3] for item in bounds)
    word_width = word_right - word_left
    word_height = word_top - word_bottom

    mark_width = 0.0
    gap = 0
    mark = ""
    if include_mark:
        mark_pen = BoundsPen(None)
        parse_path(MARK_PATH, mark_pen)
        mark_left, mark_bottom, mark_right, mark_top = mark_pen.bounds
        # Align the solid symbol with the cap-height body of the logotype, not
        # with the y descender.
        cap_bottom = bounds[0][1]
        cap_height = word_top - cap_bottom
        mark_scale = cap_height / (mark_top - mark_bottom)
        mark_width = (mark_right - mark_left) * mark_scale
        gap = SIGNATURE_GAP
        mark_x = PADDING - mark_left * mark_scale
        mark_y = PADDING + mark_top * mark_scale
        mark = (
            f'<g transform="translate({mark_x:.3f} {mark_y:.3f}) '
            f'scale({mark_scale:.6f} {-mark_scale:.6f})"><path d="{MARK_PATH}"/></g>'
        )

    word_visual_left = PADDING + mark_width + gap
    word_x = word_visual_left - word_left
    word_y = PADDING + word_top
    width = word_width + mark_width + gap + PADDING * 2
    height = word_height + PADDING * 2
    title = "Cyrenza logo" if include_mark else "Cyrenza logotype"
    description = (
        "The Cyrenza logomark paired with the Cyrenza logotype."
        if include_mark
        else "The official Cyrenza name rendered as a custom serif signature."
    )

    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.3f} {height:.3f}" role="img" aria-labelledby="title desc" preserveAspectRatio="xMinYMid meet">
  <title id="title">{title}</title>
  <desc id="desc">{description}</desc>
  <g fill="{color}">{mark}<g transform="translate({word_x:.3f} {word_y:.3f}) scale(1 -1)">{''.join(paths)}</g></g>
</svg>'''


def write_asset(name: str, contents: str):
    target = LOGO_DIR / name
    target.write_text(contents, encoding="utf-8")
    for public_dir in PUBLIC_DIRS:
        shutil.copy2(target, public_dir / name)


def main():
    LOGO_DIR.mkdir(parents=True, exist_ok=True)
    font = signature_font()

    dark_logotype = render_svg(font, INK)
    light_logotype = render_svg(font, PAPER)
    dark_lockup = render_svg(font, INK, include_mark=True)
    light_lockup = render_svg(font, PAPER, include_mark=True)

    write_asset("cyrenza-logotype-black.svg", dark_logotype)
    write_asset("cyrenza-logotype-white.svg", light_logotype)
    write_asset("cyrenza-lockup-horizontal-black.svg", dark_lockup)
    write_asset("cyrenza-lockup-horizontal-white.svg", light_lockup)

    # Compatibility aliases for older references that used “wordmark”.
    write_asset("cyrenza-wordmark-black.svg", dark_logotype)
    write_asset("cyrenza-wordmark-white.svg", light_logotype)

    print("Built Cyrenza logotype and horizontal signature in dark and reverse.")


if __name__ == "__main__":
    main()

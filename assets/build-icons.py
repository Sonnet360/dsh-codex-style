#!/usr/bin/env python3
"""Rasterize the DSH Codex Style icon. Single source of truth for the mark geometry."""
import math
import os
from PIL import Image, ImageDraw

PROJECT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(PROJECT, "assets")

# ---- palette ---------------------------------------------------------------
CHARCOAL = (0x1A, 0x1C, 0x1F, 255)   # tile
WHITE    = (0xFF, 0xFF, 0xFF, 255)   # prompt caret
ACCENT   = (0x33, 0x9C, 0xFF, 255)   # accent dot

# ---- geometry (all values in the 512x512 viewBox) --------------------------
TILE_BOX    = (32, 32, 480, 480)     # x0, y0, x1, y1
TILE_RADIUS = 112
CY          = 256                    # optical centre line
ARM_L       = 100                    # horizontal extent of each 45 deg arm
STROKE      = 44                     # chevron stroke thickness (perpendicular)
APEX_A      = 188                    # apex x of the leading chevron
APEX_DELTA  = 132                    # apex-to-apex distance
DOT_R       = 36                     # accent dot radius
SUPERSAMPLE = 8                      # draw at 4096x4096, then downscale


def chevron(apex_x, cy=CY, arm=ARM_L, stroke=STROKE):
    """Mitred ">" band with vertical end caps, pointing right."""
    r2 = stroke * math.sqrt(2.0)
    back = apex_x - arm
    return [
        (back, cy - arm),          # outer top end
        (apex_x, cy),              # outer apex
        (back, cy + arm),          # outer bottom end
        (back, cy + arm - r2),     # inner bottom end
        (apex_x - r2, cy),         # inner apex
        (back, cy - arm + r2),     # inner top end
    ]


def layout():
    """Return (chevrons, dot) in viewBox units."""
    a = chevron(APEX_A)
    b = chevron(APEX_A + APEX_DELTA)
    dot_x = APEX_A + APEX_DELTA + 32 + DOT_R      # 32 = keeps the 32u rhythm
    return [a, b], (dot_x, CY, DOT_R)


def render(px):
    """Render the icon at px*px using SUPERSAMPLE supersampling."""
    s = SUPERSAMPLE
    n = 512 * s
    k = lambda v: v * s
    img = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([k(TILE_BOX[0]), k(TILE_BOX[1]), k(TILE_BOX[2]), k(TILE_BOX[3])],
                        radius=k(TILE_RADIUS), fill=CHARCOAL)
    chevs, (dx, dy, dr) = layout()
    for pts in chevs:
        d.polygon([(k(x), k(y)) for x, y in pts], fill=WHITE)
    d.ellipse([k(dx - dr), k(dy - dr), k(dx + dr), k(dy + dr)], fill=ACCENT)
    return img.resize((px, px), Image.LANCZOS)


def main():
    for size, name in ((512, "icon-512.png"), (180, "icon-180.png"), (32, "icon-32.png")):
        path = os.path.join(ASSETS, name)
        render(size).save(path)
        with open(path, "rb") as fh:
            nbytes = len(fh.read())
        print(f"{name}: {size}x{size}, {nbytes} bytes")
    chevs, dot = layout()
    print("chevron points:", [" ".join(f"{x:g},{y:g}" for x, y in pts) for pts in chevs])
    print("dot:", dot)


if __name__ == "__main__":
    main()
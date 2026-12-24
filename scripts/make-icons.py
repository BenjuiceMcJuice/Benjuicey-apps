#!/usr/bin/env python3
"""Draws the Tech Support app icon and writes every size to public/icons/.

The art is a 32x32 pixel grid, only ever scaled by whole numbers so the pixels
stay square. Edit draw() and re-run:  python3 scripts/make-icons.py  (needs Pillow)
"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'public' / 'icons'
GRID = 32

BG = '#3fa7a0'
SHADOW = '#2b7f7a'
INK = '#2c2c3a'       # --color-dark
CASE = '#f1e4c6'
CASE_LIGHT = '#fefcf5'  # --color-card
CASE_SHADE = '#cdb98f'
SCREEN = '#1d3336'
SCREEN_LIGHT = '#2b4a4d'
GLOW = '#8df7a4'
RED = '#ef5b4c'
RED_LIGHT = '#ff9a86'
RED_SHADE = '#b93a38'
YELLOW = '#ffd34e'


def draw() -> Image.Image:
    img = Image.new('RGB', (GRID, GRID), BG)
    d = ImageDraw.Draw(img)

    def r(x0, y0, x1, y1, c):
        d.rectangle([x0, y0, x1, y1], fill=c)

    def rounded(x0, y0, x1, y1, c):
        """A rect with its four corner pixels knocked off."""
        r(x0 + 1, y0, x1 - 1, y1, c)
        r(x0, y0 + 1, x1, y1 - 1, c)

    # Hard offset shadow, like .pixel-box on the site
    rounded(7, 8, 27, 25, SHADOW)
    r(9, 26, 25, 30, SHADOW)

    # Headset band, over the top of the monitor
    rounded(5, 2, 26, 9, INK)
    r(7, 3, 24, 3, RED)
    r(6, 4, 25, 4, RED)
    r(8, 3, 14, 3, RED_LIGHT)
    r(6, 5, 7, 9, RED)
    r(24, 5, 25, 9, RED)
    r(8, 5, 23, 5, INK)

    # Monitor stand and foot
    r(12, 24, 19, 26, INK)
    r(13, 24, 18, 25, CASE_SHADE)
    rounded(8, 26, 23, 29, INK)
    r(9, 27, 22, 28, CASE)
    r(9, 28, 22, 28, CASE_SHADE)

    # Monitor case
    rounded(5, 6, 26, 24, INK)
    r(6, 7, 25, 23, CASE)
    r(6, 7, 25, 7, CASE_LIGHT)
    r(6, 7, 6, 22, CASE_LIGHT)
    r(6, 23, 25, 23, CASE_SHADE)
    r(25, 8, 25, 23, CASE_SHADE)

    # Screen, with a happy face
    rounded(8, 9, 23, 19, INK)
    r(9, 10, 22, 18, SCREEN)
    r(9, 10, 12, 10, SCREEN_LIGHT)
    r(9, 11, 9, 12, SCREEN_LIGHT)
    r(12, 12, 13, 14, GLOW)
    r(18, 12, 19, 14, GLOW)
    r(12, 16, 12, 16, GLOW)
    r(19, 16, 19, 16, GLOW)
    r(13, 17, 18, 17, GLOW)

    # Power light and vents
    r(22, 21, 23, 21, YELLOW)
    for x in (16, 18, 20):
        r(x, 21, x, 21, CASE_SHADE)

    # Ear cups
    for x in (1, 26):
        rounded(x, 9, x + 4, 18, INK)
        r(x + 1, 10, x + 3, 17, RED)
        r(x + 1, 10, x + 1, 13, RED_LIGHT)
        r(x + 3, 14, x + 3, 17, RED_SHADE)

    # Mic boom, from the left cup round to the chin
    r(2, 19, 4, 21, INK)
    r(3, 18, 3, 20, RED)
    r(3, 21, 9, 23, INK)
    r(4, 22, 9, 22, RED)
    rounded(9, 20, 13, 24, INK)
    r(10, 21, 12, 23, RED)
    r(10, 21, 11, 21, RED_LIGHT)

    return img


def render(art: Image.Image, size: int, scale: int) -> Image.Image:
    """Scales the art by a whole number and centres it on the background."""
    out = Image.new('RGB', (size, size), BG)
    big = art.resize((GRID * scale, GRID * scale), Image.NEAREST)
    pad = (size - GRID * scale) // 2
    out.paste(big, (pad, pad))
    return out


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    art = draw()
    for name, size, scale in [
        ('favicon-32.png', 32, 1),
        ('apple-touch-icon.png', 180, 5),
        ('icon-192.png', 192, 6),
        ('icon-512.png', 512, 16),
        # Android crops maskable icons to a circle, so the art sits smaller.
        ('icon-maskable-512.png', 512, 11),
    ]:
        render(art, size, scale).save(OUT / name, optimize=True)
        print(name, size)

"""Render the app icons in the game's calm look: Hot Dog Hank mid-bite at the
counter, clean ink on warm paper against the teal wall.

The scan trims the back of Hank's head, so he runs off the left edge of the
icon, where the cut lines up with the border.

Usage: python3 tools/make-icons.py
Writes public/icon-{512,192}.png, icon-maskable-512.png, apple-touch-icon.png
and favicon-32.png.
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / 'public'
SIZE = 1024  # drawn large, then scaled down for each output

# the colours of src/ui/calmArt.ts
WALL_TOP, WALL_LOW = (47, 127, 123), (74, 157, 150)
COUNTER_TOP, COUNTER_LOW = (230, 216, 186), (243, 233, 210)
RED = (201, 65, 47)
INK, PAPER = (38, 34, 31), (250, 242, 224)


def gradient(img, y0, y1, a, b):
    d = ImageDraw.Draw(img)
    for y in range(int(y0), int(y1)):
        t = (y - y0) / max(1, y1 - y0)
        d.line([(0, y), (SIZE, y)], fill=tuple(round(p + (q - p) * t) for p, q in zip(a, b)))


def clean_hank(height):
    """Hank enlarged, then snapped back to crisp dark ink on even paper."""
    hank = Image.open(PUBLIC / 'characters' / 's-07-056.png').convert('RGBA')
    hank = hank.resize((round(hank.width * height / hank.height), height), Image.LANCZOS)
    grey = hank.convert('L')
    alpha = hank.getchannel('A').point(lambda a: max(0, min(255, round((a - 96) * 4))))
    mask = grey.point(lambda v: max(0, min(255, round((v - 112) * 4))))  # 0 ink, 255 paper
    out = Image.composite(Image.new('RGB', hank.size, PAPER), Image.new('RGB', hank.size, INK), mask)
    out.putalpha(alpha)
    return out


def render(art_scale=1.0, counter=0.15):
    """Full-bleed artwork; `art_scale` shrinks Hank toward the counter (for maskable icons)."""
    img = Image.new('RGB', (SIZE, SIZE), WALL_LOW)
    top = SIZE * (1 - counter)
    gradient(img, 0, top, WALL_TOP, WALL_LOW)
    hank = clean_hank(int(SIZE * 0.84 * art_scale))
    # left edge (the trimmed back of his head) flush with the icon's left border
    img.paste(hank, (0, int(top + SIZE * 0.035 - hank.height)), hank)
    edge = SIZE * 0.035
    gradient(img, top, SIZE, COUNTER_TOP, COUNTER_LOW)
    d = ImageDraw.Draw(img)
    d.rectangle([0, top, SIZE, top + 5], fill=INK)
    d.rectangle([0, SIZE - edge * 1.6, SIZE, SIZE], fill=RED)
    return img


def save(img, size, name):
    img.resize((size, size), Image.LANCZOS).save(PUBLIC / name, optimize=True)
    print('wrote', name)


if __name__ == '__main__':
    full = render()
    save(full, 512, 'icon-512.png')
    save(full, 192, 'icon-192.png')
    save(full, 180, 'apple-touch-icon.png')
    save(full, 32, 'favicon-32.png')
    # Android crops maskable icons to a circle or squircle: a smaller Hank on a deeper
    # counter keeps his face inside, still flush left so the mask hides the trimmed edge.
    save(render(art_scale=0.84, counter=0.2), 512, 'icon-maskable-512.png')

#!/usr/bin/env python3
"""Renders the Hex & Hollow app icon (crescent moon over the mansion) to PNG files.

Standard library only (no Pillow): shapes are tested per pixel with 2x2 supersampling and written
with zlib. Run `python3 scripts/make-icons.py` to regenerate `icons/` and `icons/android/`.
"""
import math
import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

MID = (0x17, 0x18, 0x2B)
PLUM = (0x30, 0x24, 0x40)
GOLD = (0xD6, 0xB6, 0x6D)
CREAM = (0xFF, 0xF4, 0xDF)
VIOLET = (0xB9, 0xA1, 0xFF)
SILHOUETTE = (0x0E, 0x0F, 0x1E)
BUTTER = (0xFF, 0xD9, 0x78)
TEAL = (0x65, 0xC9, 0xC0)
CORAL = (0xFF, 0x9D, 0x91)
BERRY = (0xA9, 0x6B, 0xC7)
LAV_L = (0xE3, 0xD3, 0xFF)
MINT_D = (0x5D, 0xB8, 0x7A)


def lerp(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))


def mix(base, color, alpha):
    return tuple(base[i] * (1 - alpha) + color[i] * alpha for i in range(3))


def in_rect(x, y, x0, y0, x1, y1):
    return x0 <= x <= x1 and y0 <= y <= y1


def in_tri(x, y, a, b, c):
    def sign(p1, p2, p3):
        return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
    d1, d2, d3 = sign((x, y), a, b), sign((x, y), b, c), sign((x, y), c, a)
    neg = d1 < 0 or d2 < 0 or d3 < 0
    pos = d1 > 0 or d2 > 0 or d3 > 0
    return not (neg and pos)


def in_circle(x, y, cx, cy, r):
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def shade(u, v, art_scale):
    """Colour at normalised point (u, v) in [0,1]. art_scale shrinks the art toward the centre."""
    # twilight sky: lavender to blush, with a butter glow behind the moon
    col = lerp((0x8D, 0x79, 0xD9), (0xFF, 0xB5, 0xC2), min(1.0, v * 1.15))
    d = math.hypot(u - 0.68, v - 0.30)
    col = mix(col, BUTTER, max(0.0, 0.42 - d * 1.1) * 0.9)
    x = (u - 0.5) / art_scale + 0.5
    y = (v - 0.5) / art_scale + 0.5
    # crescent moon
    if in_circle(x, y, 0.70, 0.30, 0.15) and not in_circle(x, y, 0.77, 0.26, 0.13):
        col = lerp(CREAM, BUTTER, y)
    # rolling green hill
    if y > 0.88 + 0.03 * math.sin(x * 9) or v > 0.95:
        col = MINT_D if y > 0.93 else (0x7F, 0xCB, 0x8F)
    # mansion, back to front
    def paint(test, color):
        nonlocal col
        if test:
            col = color
    paint(in_rect(x, y, 0.14, 0.64, 0.28, 0.90), LAV_L)
    paint(in_tri(x, y, (0.11, 0.65), (0.21, 0.52), (0.31, 0.65)), BERRY)
    paint(in_rect(x, y, 0.72, 0.62, 0.86, 0.90), LAV_L)
    paint(in_tri(x, y, (0.69, 0.63), (0.79, 0.50), (0.89, 0.63)), BERRY)
    paint(in_rect(x, y, 0.24, 0.58, 0.76, 0.90), CREAM)
    paint(in_rect(x, y, 0.44, 0.28, 0.56, 0.54), (0xFF, 0xE9, 0xC7))
    paint(in_tri(x, y, (0.17, 0.60), (0.50, 0.36), (0.83, 0.60)), TEAL)
    paint(in_tri(x, y, (0.41, 0.30), (0.50, 0.15), (0.59, 0.30)), CORAL)
    paint(in_rect(x, y, 0.29, 0.67, 0.38, 0.79), BUTTER)
    paint(in_rect(x, y, 0.62, 0.67, 0.71, 0.79), BUTTER)
    paint(in_rect(x, y, 0.47, 0.32, 0.53, 0.43), BUTTER)
    paint(in_rect(x, y, 0.165, 0.71, 0.225, 0.80), BUTTER)
    paint(in_rect(x, y, 0.775, 0.69, 0.835, 0.78), BUTTER)
    paint(in_rect(x, y, 0.45, 0.76, 0.55, 0.90) or in_circle(x, y, 0.50, 0.76, 0.05), CORAL)
    paint(in_rect(x, y, 0.49, 0.78, 0.51, 0.90), (0xE8, 0x73, 0x6A))
    return col


def render(size, art_scale=1.0, rounded=True, ss=2):
    rows = []
    radius = 0.22
    for py in range(size):
        row = bytearray()
        for px in range(size):
            acc = [0.0, 0.0, 0.0]
            alpha = 0.0
            for sy in range(ss):
                for sx in range(ss):
                    u = (px + (sx + 0.5) / ss) / size
                    v = (py + (sy + 0.5) / ss) / size
                    if rounded:
                        cx = min(max(u, radius), 1 - radius)
                        cy = min(max(v, radius), 1 - radius)
                        if (u - cx) ** 2 + (v - cy) ** 2 > radius * radius:
                            continue
                    c = shade(u, v, art_scale)
                    acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]
                    alpha += 1
            n = ss * ss
            if alpha == 0:
                row += bytes((0, 0, 0, 0))
            else:
                row += bytes((int(acc[0] / alpha), int(acc[1] / alpha), int(acc[2] / alpha), int(255 * alpha / n)))
        rows.append(bytes(row))
    return rows


def write_png(path, size, rows):
    raw = b''.join(b'\x00' + r for r in rows)

    def chunk(tag, data):
        body = tag + data
        return struct.pack('>I', len(data)) + body + struct.pack('>I', zlib.crc32(body) & 0xFFFFFFFF)

    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(png)


def main():
    out = os.path.join(ROOT, 'icons')
    jobs = [
        ('icon-192.png', 192, 1.0, True),
        ('icon-512.png', 512, 1.0, True),
        ('icon-maskable-512.png', 512, 0.74, False),  # full bleed, art inside the 80% safe zone
        ('apple-touch-icon.png', 180, 0.9, False),
    ]
    for name, size, scale, rounded in jobs:
        write_png(os.path.join(out, name), size, render(size, scale, rounded))
        print('wrote', name)
    # Android launcher icons (legacy square/round PNGs), one per density
    for density, size in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
        rows = render(size, 1.0, True, ss=3)
        for fname in ('ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png'):
            write_png(os.path.join(out, 'android', f'mipmap-{density}', fname), size, rows)
        print('wrote android', density)


if __name__ == '__main__':
    main()

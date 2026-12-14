# -*- coding: utf-8 -*-
"""Render favicons, logo PNGs and the Open Graph image from assets/logo-source.png.

Usage: python3 tools/render_images.py   (needs: pip install pillow)
To change the logo, replace assets/logo-source.png (light logo on black) and run this.
"""
import base64
import io
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
src = Image.open(os.path.join(ASSETS, "logo-source.png")).convert("RGB")
logo = src.crop(src.convert("L").point(lambda v: 255 if v > 60 else 0).getbbox())


def square(size, fill):
    w, h = logo.size
    s = fill * size / max(w, h)
    im = logo.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    sq = Image.new("RGB", (size, size), (0, 0, 0))
    sq.paste(im, ((size - im.width) // 2, (size - im.height) // 2))
    return sq


for name, size in [("favicon-32.png", 32), ("logo-64.png", 64), ("apple-touch-icon.png", 180), ("logo-512.png", 512)]:
    square(size, 0.86 if size <= 64 else 0.80).save(os.path.join(ASSETS, name))

buf = io.BytesIO()
square(128, 0.86).save(buf, "PNG")
d = base64.b64encode(buf.getvalue()).decode()
with open(os.path.join(ASSETS, "favicon.svg"), "w", encoding="utf-8") as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 64 64">'
            f'<image width="64" height="64" href="data:image/png;base64,{d}" xlink:href="data:image/png;base64,{d}"/></svg>')

og = Image.new("RGB", (1200, 630), (0, 0, 0))
w, h = logo.size
s = min(900 / w, 470 / h)
im = logo.resize((round(w * s), round(h * s)), Image.LANCZOS)
og.paste(im, ((1200 - im.width) // 2, (630 - im.height) // 2))
og.save(os.path.join(ASSETS, "og.png"))
print("images rendered")

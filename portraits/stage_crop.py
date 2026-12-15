#!/usr/bin/env python3
"""Crop a still to a face-centred square, output clean 128x128 JPEG thumbnail
(user chose non-pixelated high-quality small images, 2026-12-15).
Usage: stage_crop.py <src> <out.jpg> <cx> <cy> <side_frac>
  cx, cy    face centre as fractions of image width/height
  side_frac crop side as fraction of image height (face height ~0.60 of crop)
Also writes <out>.crop.jpg (192px preview)."""
import sys, os
from PIL import Image, ImageFilter, ImageEnhance, ImageOps

src, out = sys.argv[1], sys.argv[2]
cx, cy, side_frac = map(float, sys.argv[3:6])
im = Image.open(src).convert('RGB')
w, h = im.size
side = side_frac * h
left, top = cx * w - side / 2, cy * h - side / 2
crop = im.crop((int(left), int(top), int(left + side), int(top + side)))
crop = ImageOps.autocontrast(crop, cutoff=1)
crop = ImageEnhance.Color(crop).enhance(1.08)
crop = crop.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
crop.resize((192, 192), Image.LANCZOS).save(out + '.crop.jpg', quality=88)
small = crop.resize((128, 128), Image.LANCZOS)
small.save(out, quality=74, optimize=True, progressive=False)
print(out, os.path.getsize(out), 'bytes; src', w, 'x', h)

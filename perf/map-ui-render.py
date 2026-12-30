#!/usr/bin/env python3
"""Render the faction map at true phone width (330 CSS px, drawn at 2x)
before/after the v16 label+UI cleanup, for visual legibility inspection.
No browser in the VM, so this replicates the SVG layout with PIL using the
same map data, fills, counter-scaled label sizes and stroke widths.
Episode shown: S3E6, west view. Font: Noto Sans CJK (phone uses PingFang TC).
"""
import json, re
from PIL import Image, ImageDraw, ImageFont

SS = 2                      # supersample: 1 CSS px = 2 image px
MAP_W = 330                 # CSS px, phone map width
VB = (70, 0, 540, 790)      # west view
SCALE = MAP_W / VB[2]
MAP_H = round(790 * SCALE)
COLORS = {'stark':'#476b8a','lannister':'#b3122e','baratheon':'#e0a800','targaryen':'#211d24',
 'arryn':'#3d8fd1','tully':'#1f4e9c','greyjoy':'#574a08','martell':'#e06a00','tyrell':'#2e7d32',
 'bolton':'#d96a7e','frey':'#9aa7b8','nw':'#16324a','free':'#cfe3ea','court':'#5b3a8a',
 'unaligned':'#8d8d8d','brotherhood':'#7a4a21','faith':'#e8dcc0','rhl':'#d63c14',
 'faceless':'#5a5a60','citadel':'#2f6f6a','dothraki':'#b8860b','essos':'#9c4a2f',
 'oldgods':'#4a7a3a','whitewalkers':'#35b6d9'}
CUR = (3, 6)
BOLD = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
REG = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'

def font(px, bold=True):
    return ImageFont.truetype(BOLD if bold else REG, round(px * SS))

def hexrgb(h):
    return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))

def lum(hexcol):
    def f(v):
        v /= 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = hexrgb(hexcol)
    return .2126 * f(r) + .7152 * f(g) + .0722 * f(b)

def contrast(a, b):
    x, y = lum(a), lum(b)
    return (max(x, y) + .05) / (min(x, y) + .05)

def parse_path(d):
    """M/L/q/Z subset used by MAP_REGIONS -> list of polygons."""
    toks = re.findall(r'[MLqZ]|-?\d+(?:\.\d+)?', d)
    polys, cur, i, pos = [], [], 0, (0, 0)
    while i < len(toks):
        t = toks[i]
        if t == 'M':
            if cur: polys.append(cur)
            pos = (float(toks[i+1]), float(toks[i+2])); cur = [pos]; i += 3
        elif t == 'L':
            pos = (float(toks[i+1]), float(toks[i+2])); cur.append(pos); i += 3
        elif t == 'q':
            cx, cy = pos[0] + float(toks[i+1]), pos[1] + float(toks[i+2])
            ex, ey = pos[0] + float(toks[i+3]), pos[1] + float(toks[i+4])
            for k in range(1, 13):
                u = k / 12
                cur.append(((1-u)**2*pos[0] + 2*(1-u)*u*cx + u*u*ex,
                            (1-u)**2*pos[1] + 2*(1-u)*u*cy + u*u*ey))
            pos = (ex, ey); i += 5
        elif t == 'Z':
            if cur: polys.append(cur); cur = []
            i += 1
        else:
            i += 1
    if cur: polys.append(cur)
    return polys

def control(r):
    seg = None
    for x in r['control']:
        if (x[0], x[1]) <= CUR: seg = x
    return seg

def xy(p):
    return ((p[0] - VB[0]) * SCALE * SS, (p[1] - VB[1]) * SCALE * SS)

def draw_map(after):
    img = Image.new('RGB', (MAP_W * SS, MAP_H * SS), hexrgb('#e9e0c8'))
    dr = ImageDraw.Draw(img, 'RGBA')
    data = json.load(open('/tmp/mapdata.json'))
    segs = {r['id']: control(r) for r in data['regions']}
    for r in data['regions']:
        s = segs[r['id']]
        if not s: continue
        for poly in parse_path(r['path']):
            pts = [xy(p) for p in poly]
            dr.polygon(pts, fill=hexrgb(COLORS[s[2]]), outline=hexrgb('#f6efdb'), width=round(1.4 * SCALE * SS))
    # wall
    dr.line([xy((146, 152)), xy((450, 152))], fill=(244, 247, 245), width=round(5 * SCALE * SS))
    # region labels: 17 CSS px
    for r in data['regions']:
        s = segs[r['id']]
        if not s: continue
        lab = list(r['label'])
        if not after and r['id'] == 'crown': lab = [430, 502]   # old position
        x, y = xy(lab)
        f = font(17)
        if after:
            dr.text((x, y), r['zh'], font=f, anchor='ms', fill=(0, 0, 0),
                    stroke_width=round(17 * 0.2 * SS / 2), stroke_fill=(255, 255, 255))
        else:
            fill = COLORS[s[2]]
            ink = '#ffffff' if contrast(fill, '#ffffff') >= contrast(fill, '#1a1208') else '#1a1208'
            halo = (20, 12, 4, 140) if ink == '#ffffff' else (255, 250, 235, 191)
            dr.text((x, y), r['zh'], font=f, anchor='ms', fill=hexrgb(ink),
                    stroke_width=round(17 * 0.1 * SS / 2), stroke_fill=halo)
    # markers
    for m in data['markers']:
        if (m[3], m[4]) > CUR: continue
        cx, cy = xy((m[1], m[2]))
        if cx < -30 or cx > MAP_W * SS + 30: continue
        rad = 11.5 * SCALE * SS
        dr.ellipse([cx-rad, cy-rad, cx+rad, cy+rad], fill=hexrgb(COLORS[m[5]]),
                   outline=hexrgb('#fff8e6'), width=round(1.8 * SCALE * SS))
        major = m[10] == 1
        px = 12.5 if major else 11.5
        if after and m[0] == '君臨': px = 12.5 * 1.18
        lx, ly = xy((m[1] + m[7], m[2] + m[8]))
        anchor = {'start': 'ls', 'end': 'rs', 'middle': 'ms'}[m[6]]
        f = font(px)
        if after:
            dr.text((lx, ly), m[0], font=f, anchor=anchor, fill=(0, 0, 0),
                    stroke_width=round(px * 0.22 * SS / 2), stroke_fill=(255, 255, 255))
        else:
            dr.text((lx, ly), m[0], font=f, anchor=anchor, fill=hexrgb('#1d1206'),
                    stroke_width=round(px * 0.1 * SS / 2), stroke_fill=(255, 246, 220, 220))
    return img

def rr(dr, box, rad, fill, outline=None, width=1):
    dr.rounded_rectangle([v * SS for v in box], radius=rad * SS, fill=fill,
                         outline=outline, width=round(width * SS))

def text(dr, pos, s, px, fill=(40, 28, 16), bold=False, anchor='la'):
    dr.text((pos[0] * SS, pos[1] * SS), s, font=font(px, bold), fill=fill, anchor=anchor)

def chrome(after):
    """Approximate the map screen chrome at 390 CSS px wide (map inset 30)."""
    W = 390
    top = 118 if after else 168          # title+toolbar height
    bot = 118 if after else 196          # info+legend(+note) height
    H = top + MAP_H + bot
    img = Image.new('RGB', (W * SS, H * SS), hexrgb('#f3e8ce'))
    dr = ImageDraw.Draw(img, 'RGBA')
    rr(dr, (18, 8, W - 18, H - 8), 14, hexrgb('#f8efdb'), hexrgb('#c9b48a'))
    if after:
        text(dr, (30, 16), '勢力地圖', 16, bold=True)
        rr(dr, (W - 92, 14, W - 30, 38), 12, hexrgb('#8a1c1c'))
        text(dr, (W - 61, 18), '至S3E6', 12.5, fill=(248, 234, 208), anchor='ma')
        rr(dr, (30, 48, W - 96, 94), 23, hexrgb('#efe2c2'), hexrgb('#a8842c'), 1.5)
        rr(dr, (33, 51, 33 + (W - 132) / 3, 91), 20, hexrgb('#8a1c1c'))
        for i, s in enumerate(['維斯特洛', '厄索斯', '全圖']):
            cx = 33 + (W - 132) / 3 * (i + .5)
            text(dr, (cx, 60), s, 14, fill=(248, 234, 208) if i == 0 else (40, 28, 16), anchor='ma')
        rr(dr, (W - 88, 48, W - 30, 94), 23, hexrgb('#efe2c2'), hexrgb('#a8842c'), 1.5)
        text(dr, (W - 59, 60), '突顯', 14, anchor='ma')
    else:
        text(dr, (30, 16), '勢力地圖（至S3E6）', 18, bold=True)
        rr(dr, (30, 48, 252, 94), 23, hexrgb('#efe2c2'), hexrgb('#a8842c'), 1.5)
        rr(dr, (33, 51, 105, 91), 20, hexrgb('#8a1c1c'))
        for i, s in enumerate(['維斯特洛', '厄索斯', '全圖']):
            text(dr, (69 + i * 72, 60), s, 14, fill=(248, 234, 208) if i == 0 else (40, 28, 16), anchor='ma')
        for i, s in enumerate(['＋', '－']):
            rr(dr, (258 + i * 52, 48, 304 + i * 52, 94), 23, hexrgb('#efe2c2'), hexrgb('#a8842c'), 1.5)
            text(dr, (281 + i * 52, 58), s, 16, anchor='ma')
        rr(dr, (30, 100, 158, 146), 23, hexrgb('#efe2c2'), hexrgb('#a8842c'), 1.5)
        text(dr, (42, 112), '只突顯所選勢力', 14)
        rr(dr, (164, 100, 252, 146), 23, hexrgb('#efe2c2'), hexrgb('#a8842c'), 1.5)
        text(dr, (176, 112), '‹ 返回勢力', 14)
    img.paste(draw_map(after), (30 * SS, top * SS))
    y = top + MAP_H + 8
    if after:
        rr(dr, (30, y, W - 30, y + 46), 14, hexrgb('#efe2c2'), hexrgb('#c9b48a'))
        rr(dr, (W/2 - 18, y + 5, W/2 + 18, y + 9), 2, hexrgb('#c9b48a'))
        text(dr, (W/2, y + 16), '點區域或據點看控制勢力・雙指縮放、連點放大', 12.5,
             fill=(110, 92, 66), anchor='ma')
        y += 54
        chips = [('史塔克', 'stark'), ('蘭尼斯特', 'lannister'), ('拜拉席恩', 'baratheon'),
                 ('徒利', 'tully'), ('葛雷喬伊', 'greyjoy'), ('艾林', 'arryn'), ('佛雷', 'frey')]
        x = 30
        for name, fid in chips:
            w = 34 + len(name) * 14
            rr(dr, (x, y, x + w, y + 38), 19, hexrgb('#efe2c2'), hexrgb('#c9b48a'))
            rr(dr, (x + 6, y + 11, x + 21, y + 26), 4, hexrgb(COLORS[fid]))
            text(dr, (x + 26, y + 10), name, 13.5)
            x += w + 6
    else:
        chips = [('史塔克', 'stark'), ('蘭尼斯特', 'lannister'), ('拜拉席恩', 'baratheon'),
                 ('徒利', 'tully'), ('葛雷喬伊', 'greyjoy'), ('艾林', 'arryn'), ('佛雷', 'frey'),
                 ('馬泰爾', 'martell'), ('提利爾', 'tyrell'), ('波頓', 'bolton')]
        x, cy = 30, y
        for name, fid in chips:
            w = 38 + len(name) * 15
            if x + w > W - 30: x, cy = 30, cy + 50
            rr(dr, (x, cy, x + w, cy + 44), 22, hexrgb('#efe2c2'), hexrgb('#c9b48a'))
            rr(dr, (x + 6, cy + 12, x + 26, cy + 32), 5, hexrgb(COLORS[fid]))
            text(dr, (x + 32, cy + 11), name, 14)
            x += w + 6
        y = cy + 52
        rr(dr, (30, y, W - 30, y + 62), 4, hexrgb('#efe2c2'), hexrgb('#c9b48a'))
        text(dr, (42, y + 8), '點地圖上的區域或城堡據點，看該地在目前進度', 13.5)
        text(dr, (42, y + 30), '由哪個勢力控制；雙色徽章表示爭奪或佔領中…', 13.5)
        text(dr, (30, y + 70), '地圖為手繪簡化示意…拖曳可平移，雙指或＋／－縮放。', 12, fill=(110, 92, 66))
    return img

if __name__ == '__main__':
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    chrome(False).save(os.path.join(here, 'map-ui-before.png'))
    chrome(True).save(os.path.join(here, 'map-ui-after.png'))
    draw_map(True).save(os.path.join(here, 'map-labels-blackwhite-west.png'))
    print('rendered', MAP_W, MAP_H)

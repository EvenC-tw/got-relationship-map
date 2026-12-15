#!/usr/bin/env python3
"""Merge portraits/stages/*.png + batch*.json into src/portraits.js and
portraits/credits.json. Stage portraits replace a character's existing looks
entirely (main characters); other characters untouched. Credits for replaced
looks are removed; new credits marked free:false (HBO stills via Fandom)."""
import json, base64, glob, os, re, sys

os.chdir(os.path.dirname(os.path.abspath(__file__)))
slot_list = json.load(open('slots.json'))
slots = {s[0]: s for s in slot_list}
slot_by = {(s[0], tuple(s[1])): s for s in slot_list}
credits = json.load(open('credits.json'))

stages = []  # {id, from, file, page, evidence}
for bf in sorted(glob.glob('stages/batch*.json')):
    d = json.load(open(bf))
    items = d if isinstance(d, list) else d.get('stages', d.get('items', []))
    stages += items
    if isinstance(d, dict) and d.get('gaps'):
        print(bf, 'gaps:', json.dumps(d['gaps'], ensure_ascii=False))
print(len(stages), 'stage entries')
chars = sorted({s['id'] for s in stages})
print('chars:', chars)

# parse current portraits.js
js = open('../src/portraits.js').read()
m = re.search(r'var PORTRAITS=(\{.*?\});\nvar PORTRAIT_CREDITS=', js, re.S)
looks = json.loads(m.group(1))

# drop credits of replaced chars, rebuild credit list with index remap
keep = [c for c in credits if c['id'] not in chars]
old_index = {id(c): i for i, c in enumerate(credits)}
# map old credit position -> new position (by identity order in credits list)
pos = {}
for i, c in enumerate(credits):
    if c['id'] not in chars:
        pos[i] = len(pos)
new_credits = [c for c in credits if c['id'] not in chars]
for cid in list(looks):
    if cid in chars:
        del looks[cid]
    else:
        looks[cid] = [[st[0], st[1], pos[st[2]]] + st[3:] for st in looks[cid]]

added_bytes = 0
for s in sorted(stages, key=lambda x: (x['id'], x['from'])):
    png = 'stages/%s@%d.%d.jpg' % (s['id'], s['from'][0], s['from'][1])
    if not os.path.exists(png):
        print('MISSING', png); sys.exit(1)
    b64 = base64.b64encode(open(png, 'rb').read()).decode()
    added_bytes += len(b64)
    actor = slot_by.get((s['id'], tuple(s['from'])), slots[s['id']])[2]
    title = s['file'].replace('File:', '')
    new_credits.append({
        'id': s['id'], 'from': s['from'], 'actor': actor, 'free': False,
        'title': title, 'author': 'HBO',
        'license': '非自由授權（影集劇照／宣傳照，合理使用）',
        'licenseUrl': '', 'page': s['page'],
        'via': 'Game of Thrones Wiki（Fandom）'})
    looks.setdefault(s['id'], []).append([s['from'], b64, len(new_credits) - 1, 'jpg'])

for cid in looks:
    looks[cid].sort(key=lambda st: st[0])

json.dump(new_credits, open('credits.json', 'w'), ensure_ascii=False, indent=1)
C = [[c['actor'], c['author'], c['license'], c['licenseUrl'], c['page'],
      1 if c['free'] else 0, c['via']] for c in new_credits]
out = ('/*PORTRAITS_START*/\nvar PORTRAITS=' +
       json.dumps(looks, separators=(',', ':')) +
       ';\nvar PORTRAIT_CREDITS=' +
       json.dumps(C, ensure_ascii=False, separators=(',', ':')) +
       ';\n/*PORTRAITS_END*/\n')
open('../src/portraits.js', 'w').write(out)
print(len(looks), 'chars', len(new_credits), 'looks',
      sum(1 for c in new_credits if c['free']), 'free,',
      len(out), 'bytes portraits.js; stage b64 total', added_bytes)
# emit PHOTO_MIN reviewed list for check-spoilers.js
pm = {}
for s in stages:
    if s['from'] != slots[s['id']][1]:
        pm.setdefault(s['id'], []).append(s['from'])
print('PHOTO_MIN additions:', json.dumps(pm))

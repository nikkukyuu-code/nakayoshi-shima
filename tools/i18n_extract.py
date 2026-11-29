#!/usr/bin/env python3
"""List every Japanese UI string (exact keys the runtime i18n looks up) -> tools/i18n_keys.json"""
import re, json, pathlib
from html.parser import HTMLParser
ROOT = pathlib.Path(__file__).resolve().parents[1]
JP = re.compile(r'[\u3040-\u30fa\u30fc-\u30ff\u3400-\u9fff\uff66-\uff9f]')
keys = []
def add(s):
    for ln in s.split('\n'):
        ln = ln.strip()
        if ln and JP.search(ln) and ln not in keys: keys.append(ln)
class P(HTMLParser):
    def __init__(s): super().__init__(); s.skip = 0
    def handle_starttag(s, tag, attrs):
        if tag in ('script', 'style'): s.skip += 1
        for k, v in attrs:
            if k in ('title', 'placeholder', 'aria-label', 'alt', 'data-text', 'data-share-title', 'data-share-text') and v: add(v)
    def handle_endtag(s, tag):
        if tag in ('script', 'style'): s.skip -= 1
    def handle_data(s, d):
        if not s.skip: add(d)
for f in ['index.html', 'game/index.html']:
    t = (ROOT / f).read_text()
    t2 = re.sub(r'<title>(.*?)</title>', lambda m: '<p>' + m.group(1) + '</p>', t)
    P().feed(t2)
# JS string literals
SKIPJS = {'meta.js'}
for f in ['game/js/data.js', 'game/js/game.js', 'game/js/meta.js', 'game/index.html']:
    t = (ROOT / f).read_text()
    if f.endswith('.html'):
        t = '\n'.join(re.findall(r'<script>(.*?)</script>', t, re.S))
    t = re.sub(r'/\*.*?\*/', '', t, flags=re.S); t = re.sub(r'(?m)^\s*//.*$', '', t)
    for m in re.finditer(r"'((?:[^'\\\n]|\\.)*)'", t):
        s = m.group(1)
        if JP.search(s): add(s.replace("\\'", "'"))
# composed at runtime
for k in ['バージョン {0}', 'アクセス {0}']: add(k)
for k in ['バージョン ', 'アクセス ', 'nkReloadFor:', 'nkHuman:']:
    if k.strip() in keys: keys.remove(k.strip())
keys = [k for k in keys if not k.startswith('/*')]
keys = [re.sub(r'^">|</a>(</div>)?$', '', k) for k in keys]
keys = list(dict.fromkeys(keys))
(ROOT / 'tools/i18n_keys.json').write_text(json.dumps(keys, ensure_ascii=False, indent=0))
print(len(keys))

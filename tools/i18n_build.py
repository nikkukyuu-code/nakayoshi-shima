#!/usr/bin/env python3
"""Build ../i18n/<lang>.js from tools/i18n_keys.json + tools/i18n_src/<lang>.txt ("index|translation" per line)."""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
keys = json.loads((ROOT / 'tools/i18n_keys.json').read_text())
JP = re.compile(r'[\u3040-\u30fa\u30fc-\u30ff\u3400-\u9fff\uff66-\uff9f]')
ok = True
langs = sys.argv[1:] or [p.stem for p in sorted((ROOT / 'tools/i18n_src').glob('*.txt'))]
for lang in langs:
    vals = {}
    for n, line in enumerate((ROOT / f'tools/i18n_src/{lang}.txt').read_text().split('\n'), 1):
        if not line.strip(): continue
        m = re.match(r'^(\d+)\|(.*)$', line)
        if not m: print(lang, 'bad line', n, line[:40]); ok = False; continue
        i = int(m.group(1))
        if i in vals: print(lang, 'dup index', i); ok = False
        vals[i] = m.group(2)
    miss = [i for i in range(len(keys)) if i not in vals]
    if miss: print(lang, 'missing', miss); ok = False
    d = {}
    for i, k in enumerate(keys):
        v = vals.get(i)
        if v is None: continue
        v = v.replace('∅', '\u200b')
        if sorted(re.findall(r'\{\d\}', k)) != sorted(re.findall(r'\{\d\}', v)): print(lang, 'placeholder mismatch', i, k, v); ok = False
        if lang not in ('zh-Hans', 'zh-Hant') and JP.search(v): print(lang, 'JP left', i, v); ok = False
        if lang in ('zh-Hans', 'zh-Hant') and re.search(r'[\u3040-\u30ff]', v): print(lang, 'kana left', i, v); ok = False
        # keep the tree-prefix / filename part of folder lines identical
        if k[:1] in '├│└':
            pre = re.match(r'^([├│└─ ]+\S+\s+…\s)', k)
            if pre and not v.startswith(pre.group(1)): print(lang, 'tree prefix changed', i, v); ok = False
        d[k] = v
    (ROOT / f'i18n/{lang}.js').write_text('NKI18N.add(' + json.dumps(lang) + ',' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ');\n')
    print(lang, len(d))
sys.exit(0 if ok else 1)

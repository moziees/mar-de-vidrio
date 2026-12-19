#!/usr/bin/env python3
from pathlib import Path
import re, sys
base=Path(__file__).resolve().parents[1]
src=base/'ultraforge.html'
out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else base/'ultraforge.portable.html'
text=src.read_text(encoding='utf-8')
pat=re.compile(r'<script\s+data-src="([^"]+)"\s+src="ultraforge/\1"></script>',re.I)

def repl(m):
    rel=m.group(1)
    body=(base/'ultraforge'/rel).read_text(encoding='utf-8')
    return f'<script data-src="{rel}">\n{body}\n</script>'
new,n=pat.subn(repl,text)
if not n:
    raise SystemExit('No se encontraron módulos externos de UltraForge para ensamblar')
out.write_text(new,encoding='utf-8')
print(f'{out} · {n} módulos · {out.stat().st_size} bytes')

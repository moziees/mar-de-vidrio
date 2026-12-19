#!/usr/bin/env python3
from pathlib import Path
import re, json, hashlib, sys
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'distribucion'/'REPORTE_SECRETOS.json'
TEXT_EXT={'.js','.cjs','.mjs','.json','.html','.txt','.md','.py','.rules','.css'}
PATTERNS={
 'openai_like':re.compile(r'(?<![A-Za-z0-9])sk-[A-Za-z0-9_-]{20,}'),
 'google_api':re.compile(r'AIza[A-Za-z0-9_-]{20,}'),
 'huggingface':re.compile(r'(?<![A-Za-z0-9])hf_[A-Za-z0-9]{20,}'),
 'github_token':re.compile(r'(?<![A-Za-z0-9])gh[pousr]_[A-Za-z0-9]{20,}'),
 'bearer':re.compile(r'Bearer\s+[A-Za-z0-9._~+\/-]{24,}',re.I),
 'private_key':re.compile(r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----'),
}
# Archivos que contienen detectores/ejemplos deliberadamente; se reportan como código de prueba, no secreto real.
KNOWN_DETECTOR_PATHS={'fuentes/distribucion/prepublicacion.js','distribucion/escanear_secretos.py'}

def redact(s):
    return s[:5]+'…'+s[-4:] if len(s)>12 else '***'

def main():
    hits=[]
    for p in sorted(ROOT.rglob('*')):
        if not p.is_file() or p.suffix.lower() not in TEXT_EXT: continue
        rel=p.relative_to(ROOT).as_posix()
        if rel==OUT.relative_to(ROOT).as_posix(): continue
        try:text=p.read_text(errors='ignore')
        except Exception:continue
        for name,rx in PATTERNS.items():
            for m in rx.finditer(text):
                line=text.count('\n',0,m.start())+1
                hits.append({'path':rel,'line':line,'kind':name,'sample':redact(m.group(0)),'detectorExample':rel in KNOWN_DETECTOR_PATHS})
    real=[h for h in hits if not h['detectorExample']]
    doc={'ok':not real,'real_hits':real,'detector_examples':[h for h in hits if h['detectorExample']],'note':'Los valores se muestran redactados; nunca se copia el secreto completo.'}
    OUT.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
    print(f"secret-scan: reales={len(real)} ejemplos_detector={len(hits)-len(real)}")
    return 0 if not real else 2
if __name__=='__main__': raise SystemExit(main())

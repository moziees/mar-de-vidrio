#!/usr/bin/env python3
from pathlib import Path
import hashlib,json,re,sys
root=Path(__file__).resolve().parents[1]

def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''): h.update(b)
    return h.hexdigest()

deps=[
 {'id':'esbuild-wasm','kind':'bundled','local':['vendor/esbuild/browser.min.js','vendor/esbuild/esbuild-wasm-bytes.js','vendor/esbuild/LICENSE.md'],'remote':[]},
 {'id':'jszip','kind':'bundled','local':['vendor/jszip.js'],'remote':[]},
 {'id':'pako','kind':'bundled','local':['vendor/pako.js'],'remote':[]},
 {'id':'tesseract','kind':'local-first','local':['vendor/tesseract.min.js','vendor/tesseract-worker.min.js'],'remote':['cdn.jsdelivr.net/npm/tesseract.js','unpkg.com/tesseract.js']},
 {'id':'pdfjs','kind':'local-first','local':['vendor/pdfjs/pdf.mjs','vendor/pdfjs/pdf.worker.mjs'],'remote':['cdn.jsdelivr.net/npm/pdfjs-dist','unpkg.com/pdfjs-dist']},
 {'id':'babel','kind':'local-first','local':['vendor/babel/babel.min.js'],'remote':['cdn.jsdelivr.net/npm/@babel/standalone','unpkg.com/@babel/standalone']},
 {'id':'pyodide','kind':'local-first','local':['vendor/pyodide/pyodide.js'],'remote':['cdn.jsdelivr.net/pyodide','unpkg.com/pyodide']},
 {'id':'sqljs','kind':'local-first','local':['vendor/sqljs/sql-wasm.js'],'remote':['cdn.jsdelivr.net/npm/sql.js','unpkg.com/sql.js']},
 {'id':'lamejs','kind':'online-optional','local':['vendor/lamejs/lame.min.js'],'remote':['cdn.jsdelivr.net/npm/lamejs','unpkg.com/lamejs']},
 {'id':'mp4-muxer','kind':'online-optional','local':['vendor/mp4-muxer/index.js'],'remote':['cdn.jsdelivr.net/npm/mp4-muxer']},
 {'id':'transformers-js','kind':'online-optional','local':['vendor/transformers/index.js'],'remote':['cdn.jsdelivr.net/npm/@huggingface/transformers']},
 {'id':'web-llm','kind':'online-optional','local':['vendor/web-llm/index.js'],'remote':['esm.run/@mlc-ai/web-llm']},
 {'id':'trystero','kind':'online-optional','local':['vendor/trystero/index.js'],'remote':['cdn.jsdelivr.net/npm/trystero']},
 {'id':'stackblitz-sdk','kind':'online-service','local':[],'remote':['cdn.jsdelivr.net/npm/@stackblitz/sdk']},
 {'id':'ffmpeg-core','kind':'online-optional','local':['vendor/ffmpeg/ffmpeg-core.js','vendor/ffmpeg/ffmpeg-core.wasm'],'remote':['cdn.jsdelivr.net/npm/@ffmpeg/core']},
]
cat=root/'vendor/motores/catalogo.json'
if cat.exists():
    for item in json.loads(cat.read_text()):
        base='vendor/motores/'+item['id']+'/'
        deps.append({'id':item['id'],'kind':'bundled','local':[base+name for name in item['files']]+[base+'fuentes.js'],'remote':[]})
# Scan authoritative/runtime sources for remote references.
scan=[]
for base in ['fuentes','forjas','redes','sandbox','estudios']:
    for p in (root/base).rglob('*') if (root/base).exists() else []:
        if p.is_file() and p.suffix.lower() in {'.js','.cjs','.html'}:
            try:s=p.read_text(errors='ignore')
            except:continue
            for u in re.findall(r'https?://[^\s"\'<>`)]+',s): scan.append((str(p.relative_to(root)),u))
for d in deps:
    files=[]
    for rel in d['local']:
        p=root/rel
        files.append({'path':rel,'present':p.is_file(),'bytes':p.stat().st_size if p.is_file() else 0,'sha256':sha(p) if p.is_file() else None})
    d['files']=files
    d['local_complete']=bool(files) and all(x['present'] for x in files)
    d['remote_refs']=sorted({u for _,u in scan if any(token in u for token in d['remote'])})
    d['source_refs']=sorted({f for f,u in scan if any(token in u for token in d['remote'])})
report={'format':'mdv-dependency-inventory-1','generated_from':'package-bytes','dependencies':deps}
out=root/'distribucion/DEPENDENCIAS_REALES.json'
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
# Human summary.
lines=['MAR DE VIDRIO · DEPENDENCIAS REALES','==================================','']
for d in deps:
    state='INCLUIDA' if d['local_complete'] else ('LOCAL-FIRST, BINARIOS AUSENTES' if d['kind']=='local-first' else ('ONLINE/OPCIONAL' if d['remote_refs'] else 'NO DETECTADA'))
    lines.append(f"- {d['id']}: {state} · tipo={d['kind']}")
    for f in d['files']:
        lines.append(f"    {f['path']}: {'sí' if f['present'] else 'NO'}" + (f" · {f['bytes']} B · {f['sha256']}" if f['present'] else ''))
(root/'distribucion/DEPENDENCIAS_REALES.txt').write_text('\n'.join(lines)+'\n')
print(json.dumps({d['id']:{'kind':d['kind'],'local_complete':d['local_complete'],'remote_refs':len(d['remote_refs'])} for d in deps},ensure_ascii=False,indent=2))

#!/usr/bin/env python3
from pathlib import Path
import hashlib, json, re, sys, datetime
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'distribucion'/'SBOM.spdx.json'
THIRD=ROOT/'distribucion'/'TERCEROS.txt'

def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for b in iter(lambda:f.read(1024*1024),b''): h.update(b)
    return h.hexdigest()

def detect_vendor():
    items=[]
    j=ROOT/'vendor'/'jszip.js'
    if j.exists():
        m=re.search(rb'JSZip v?([0-9]+\.[0-9]+\.[0-9]+)',j.read_bytes()[:200000])
        items.append({'name':'JSZip','version':m.group(1).decode() if m else 'unknown','license':'MIT OR GPL-3.0','path':'vendor/jszip.js','sha256':sha(j),'bundled':True})
    p=ROOT/'vendor'/'pako.js'
    if p.exists(): items.append({'name':'pako','version':'embedded-legacy','license':'MIT','path':'vendor/pako.js','sha256':sha(p),'bundled':True})
    for rel in ['vendor/esbuild/browser.min.js','vendor/esbuild/esbuild-wasm-bytes.js']:
        q=ROOT/rel
        if q.exists(): items.append({'name':'esbuild-wasm','version':'0.28.1','license':'MIT','path':rel,'sha256':sha(q),'bundled':True})
    # Motores opcionales preparados por el runtime. Si no existen se documentan como no empaquetados.
    optional=[
      ('tesseract.js','7.0.0','Apache-2.0','vendor/tesseract.min.js'),
      ('pdfjs-dist','6.5.438','Apache-2.0','vendor/pdfjs/pdf.mjs'),
      ('@tesseract.js-data/spa','1.0.0','MIT','vendor/tessdata/spa.traineddata.gz'),
      ('@tesseract.js-data/eng','1.0.0','MIT','vendor/tessdata/eng.traineddata.gz'),
    ]
    for name,ver,lic,rel in optional:
        q=ROOT/rel
        items.append({'name':name,'version':ver,'license':lic,'path':rel,'sha256':sha(q) if q.exists() else None,'bundled':q.exists()})
    cat=ROOT/'vendor/motores/catalogo.json'
    if cat.exists():
        for m in json.loads(cat.read_text()):
            rel='vendor/motores/'+m['id']+'/'+m['main']
            q=ROOT/rel
            items.append({'name':m['id'],'version':m['version'],'license':m['license'],'path':rel,'sha256':sha(q),'bundled':True})
    return items

def main():
    third=detect_vendor()
    lines=['MAR DE VIDRIO · INVENTARIO DE TERCEROS','='*44,'']
    for x in third:
        lines += [f"{x['name']} {x['version']}",f"  Licencia: {x['license']}",f"  Ruta: {x['path']}",f"  Incluido: {'sí' if x['bundled'] else 'NO (opcional / pendiente de empaquetar)'}",f"  SHA-256: {x['sha256'] or '—'}",'']
    THIRD.write_text('\n'.join(lines))
    files=[]
    for p in sorted(ROOT.rglob('*')):
        if not p.is_file(): continue
        rel=p.relative_to(ROOT).as_posix()
        if rel.startswith('.git/') or rel in {OUT.relative_to(ROOT).as_posix(),'MANIFIESTO.json'}: continue
        files.append({'path':rel,'bytes':p.stat().st_size,'sha256':sha(p)})
    doc={
      'spdxVersion':'SPDX-2.3','dataLicense':'CC0-1.0','SPDXID':'SPDXRef-DOCUMENT',
      'name':'Mar-de-Vidrio-PR1-Bloque8','documentNamespace':'https://mar-de-vidrio.local/sbom/'+datetime.datetime.now(datetime.UTC).strftime('%Y%m%d%H%M%S'),
      'creationInfo':{'created':datetime.datetime.now(datetime.UTC).replace(microsecond=0).isoformat().replace('+00:00','Z'),'creators':['Tool: distribucion/generar_sbom.py']},
      'mdv':{'files':files,'thirdParty':third}
    }
    OUT.write_text(json.dumps(doc,ensure_ascii=False,indent=2)+'\n')
    print(f'SBOM: {len(files)} archivos · {len(third)} componentes de terceros')
if __name__=='__main__': main()

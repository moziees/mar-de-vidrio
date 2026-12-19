#!/usr/bin/env python3
from pathlib import Path
import json, sys
ROOT=Path(__file__).resolve().parents[1]
cat=json.loads((ROOT/'distribucion/CATALOGO_VENDOR.json').read_text())
errs=[]
libs=cat.get('libraries',[]); ids=[x.get('id') for x in libs]
if len(ids)!=len(set(ids)): errs.append('IDs duplicados')
known=set(ids)
for p, members in cat.get('packs',{}).items():
    for x in members:
        if x not in known: errs.append(f'pack {p}: id desconocido {x}')
paths={}
for lib in libs:
    if not lib.get('license'): errs.append(f"{lib.get('id')}: sin licencia")
    if not lib.get('repo','').startswith('https://github.com/'): errs.append(f"{lib.get('id')}: repo no GitHub")
    if lib.get('status')=='installable' and lib.get('id') not in {'tesseract','pdfjs','babel','pyodide','sqljs','ffmpeg-core','lamejs'} and not lib.get('files'):
        errs.append(f"{lib.get('id')}: instalable sin archivos")
    for f in lib.get('files',[]):
        path=f.get('local')
        if not path or not path.startswith('vendor/'): errs.append(f"{lib.get('id')}: ruta local invalida")
        if path in paths: errs.append(f"ruta vendor duplicada {path}: {paths[path]} y {lib.get('id')}")
        paths[path]=lib.get('id')
        if not f.get('url','').startswith('https://'): errs.append(f"{lib.get('id')}: URL invalida")
# Regla de memoria: catalogar no equivale a precargar.
html=(ROOT/'Mar_de_Vidrio.html').read_text(errors='ignore')
for path,lid in paths.items():
    name=Path(path).name
    if name in html and ('<script' in html[max(0,html.find(name)-100):html.find(name)+100]):
        errs.append(f'{lid}: parece precargado en HTML principal')
if errs:
    print('FALLO catalogo vendor:')
    for e in errs: print(' -',e)
    sys.exit(1)
print(f'OK catalogo vendor: {len(libs)} librerias, {len(cat.get("packs",{}))} packs, {len(paths)} artefactos opcionales directos')

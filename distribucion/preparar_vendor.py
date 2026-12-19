#!/usr/bin/env python3
"""Mar de Vidrio · preparador vendor offline.

Descarga versiones fijadas de los motores opcionales y las instala dentro de
vendor/. Usa .part + replace atómico, reintentos y genera un lock con SHA-256.
Tras completarse, Mar de Vidrio puede usar estos motores sin salir a Internet.

Uso normal:
    python3 distribucion/preparar_vendor.py
Comprobar sin descargar:
    python3 distribucion/preparar_vendor.py --check
Reinstalar:
    python3 distribucion/preparar_vendor.py --force
Copiar desde un vendor ya preparado:
    python3 distribucion/preparar_vendor.py --from /ruta/vendor
"""
from pathlib import Path
import argparse, hashlib, json, os, shutil, tarfile, tempfile, time, urllib.request, zipfile

ROOT=Path(__file__).resolve().parents[1]
VENDOR=ROOT/'vendor'
UA='Mar-de-Vidrio-offline-vendor/1.0'

# Versiones fijadas: el código de carga del proyecto apunta a estas mismas versiones.
FILES={
 'vendor/tesseract.min.js':'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js',
 'vendor/tesseract-worker.min.js':'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/worker.min.js',
 'vendor/tesseract-core/tesseract-core.wasm.js':'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/tesseract-core.wasm.js',
 'vendor/tesseract-core/tesseract-core-lstm.wasm.js':'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/tesseract-core-lstm.wasm.js',
 'vendor/tesseract-core/tesseract-core-simd.wasm.js':'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/tesseract-core-simd.wasm.js',
 'vendor/tesseract-core/tesseract-core-simd-lstm.wasm.js':'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/tesseract-core-simd-lstm.wasm.js',
 'vendor/tesseract-core/tesseract-core-relaxedsimd.wasm.js':'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/tesseract-core-relaxedsimd.wasm.js',
 'vendor/tesseract-core/tesseract-core-relaxedsimd-lstm.wasm.js':'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0/tesseract-core-relaxedsimd-lstm.wasm.js',
 'vendor/tessdata/eng.traineddata.gz':'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int/eng.traineddata.gz',
 'vendor/tessdata/spa.traineddata.gz':'https://cdn.jsdelivr.net/npm/@tesseract.js-data/spa@1.0.0/4.0.0_best_int/spa.traineddata.gz',
 'vendor/pdfjs/pdf.mjs':'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.mjs',
 'vendor/pdfjs/pdf.worker.mjs':'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/pdf.worker.mjs',
 'vendor/babel/babel.min.js':'https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js',
 'vendor/sqljs/sql-wasm.js':'https://cdn.jsdelivr.net/npm/sql.js@1.11.0/dist/sql-wasm.js',
 'vendor/sqljs/sql-wasm.wasm':'https://cdn.jsdelivr.net/npm/sql.js@1.11.0/dist/sql-wasm.wasm',
 'vendor/ffmpeg/ffmpeg-core.js':'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js',
 'vendor/ffmpeg/ffmpeg-core.wasm':'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm',
 'vendor/lamejs/lame.min.js':'https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js',
}
PYODIDE_URL='https://github.com/pyodide/pyodide/releases/download/0.26.4/pyodide-core-0.26.4.tar.bz2'
PYODIDE_FILES=['pyodide.js','pyodide.asm.js','pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json']
EXPECTED=list(FILES)+[f'vendor/pyodide/{x}' for x in PYODIDE_FILES]

MIN_SIZE={
 'vendor/tesseract.min.js':50_000,'vendor/tesseract-worker.min.js':80_000,
 'vendor/pdfjs/pdf.mjs':300_000,'vendor/pdfjs/pdf.worker.mjs':800_000,
 'vendor/babel/babel.min.js':1_000_000,'vendor/sqljs/sql-wasm.js':30_000,
 'vendor/sqljs/sql-wasm.wasm':300_000,'vendor/ffmpeg/ffmpeg-core.js':50_000,
 'vendor/ffmpeg/ffmpeg-core.wasm':20_000_000,'vendor/lamejs/lame.min.js':50_000,'vendor/pyodide/pyodide.js':8_000,
 'vendor/pyodide/pyodide.asm.js':500_000,'vendor/pyodide/pyodide.asm.wasm':5_000_000,
 'vendor/pyodide/python_stdlib.zip':1_000_000,'vendor/pyodide/pyodide-lock.json':50_000,
}

def sha(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''): h.update(b)
 return h.hexdigest()

def valid(rel):
 p=ROOT/rel
 return p.is_file() and p.stat().st_size>=MIN_SIZE.get(rel,100)

def download(url,dst,force=False,retries=3):
 dst=Path(dst); dst.parent.mkdir(parents=True,exist_ok=True)
 if dst.exists() and not force and dst.stat().st_size>100: return False
 part=dst.with_suffix(dst.suffix+'.part')
 for n in range(1,retries+1):
  try:
   req=urllib.request.Request(url,headers={'User-Agent':UA,'Accept':'*/*'})
   with urllib.request.urlopen(req,timeout=90) as r, part.open('wb') as out:
    shutil.copyfileobj(r,out,1024*1024)
   if part.stat().st_size<100: raise RuntimeError('descarga vacía')
   os.replace(part,dst); return True
  except Exception:
   try: part.unlink()
   except FileNotFoundError: pass
   if n==retries: raise
   time.sleep(1.5*n)

def install_pyodide(force=False):
 dest=VENDOR/'pyodide'; dest.mkdir(parents=True,exist_ok=True)
 if all(valid('vendor/pyodide/'+x) for x in PYODIDE_FILES) and not force:return False
 with tempfile.TemporaryDirectory(prefix='mdv_pyodide_') as td:
  arc=Path(td)/'pyodide-core.tar.bz2'; download(PYODIDE_URL,arc,True)
  with tarfile.open(arc,'r:bz2') as tf:
   members={Path(m.name).name:m for m in tf.getmembers() if m.isfile() and Path(m.name).name in PYODIDE_FILES}
   missing=[x for x in PYODIDE_FILES if x not in members]
   if missing: raise RuntimeError('Pyodide core incompleto en el archivo: '+', '.join(missing))
   for name in PYODIDE_FILES:
    src=tf.extractfile(members[name]); tmp=dest/(name+'.part')
    with src, tmp.open('wb') as out: shutil.copyfileobj(src,out)
    os.replace(tmp,dest/name)
 return True

def copy_from(src):
 src=Path(src); count=0
 for rel in EXPECTED:
  sub=rel.removeprefix('vendor/')
  s=src/sub if (src/sub).exists() else src/rel
  d=ROOT/rel
  if s.is_file(): d.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(s,d); count+=1
 return count

def status():
 out={}
 for rel in EXPECTED:
  p=ROOT/rel; ok=valid(rel)
  out[rel.removeprefix('vendor/')]={'present':ok,'bytes':p.stat().st_size if p.is_file() else 0,'sha256':sha(p) if ok else None}
 return out

def write_status(st):
 (VENDOR/'LOCAL_VENDOR_STATUS.json').write_text(json.dumps(st,ensure_ascii=False,indent=2)+'\n')
 lock={'format':'mdv-offline-vendor-lock-1','versions':{
  'tesseract.js':'7.0.0','tesseract.js-core':'7.0.0','tessdata':'1.0.0/4.0.0_best_int',
  'pdfjs-dist':'6.5.438','@babel/standalone':'7.26.4','pyodide':'0.26.4',
  'sql.js':'1.11.0','@ffmpeg/core':'0.12.10','lamejs':'1.2.1'},'files':st}
 (VENDOR/'OFFLINE_VENDOR_LOCK.json').write_text(json.dumps(lock,ensure_ascii=False,indent=2)+'\n')

def main():
 ap=argparse.ArgumentParser(); ap.add_argument('--check',action='store_true'); ap.add_argument('--force',action='store_true'); ap.add_argument('--from',dest='src'); ap.add_argument('--pack',action='append',default=[],help='Paquete opcional del CATALOGO_VENDOR.json; repetible. Usa --pack todo para todos los instalables')
 a=ap.parse_args(); VENDOR.mkdir(parents=True,exist_ok=True)
 if a.src: print('copiados:',copy_from(a.src))
 if not a.check and not a.src:
  for rel,url in FILES.items():
   if valid(rel) and not a.force: continue
   print('descargando',rel,flush=True); download(url,ROOT/rel,a.force)
   if not valid(rel): raise RuntimeError('archivo descargado no supera validación mínima: '+rel)
  print('preparando vendor/pyodide…',flush=True); install_pyodide(a.force)

 # Packs opcionales: se instalan en disco pero no se cargan al arrancar.
 catalog_path=ROOT/'distribucion'/'CATALOGO_VENDOR.json'
 if a.pack and catalog_path.is_file():
  cat=json.loads(catalog_path.read_text())
  libs={x['id']:x for x in cat.get('libraries',[])}
  wanted=[]
  for pack in a.pack:
   ids=cat.get('packs',{}).get(pack)
   if ids is None:
    raise SystemExit('pack desconocido: '+pack)
   for lid in ids:
    if lid not in wanted: wanted.append(lid)
  for lid in wanted:
   lib=libs.get(lid,{})
   if lib.get('status')!='installable':
    print('catalogado, no autoinstalable:',lid,'-',lib.get('note','requiere bundle especializado'))
    continue
   for item in lib.get('files',[]):
    rel=item['local']; dst=ROOT/rel; minb=int(item.get('min_bytes',100))
    if dst.is_file() and dst.stat().st_size>=minb and not a.force: continue
    print('descargando',rel,flush=True); download(item['url'],dst,a.force)
    if not dst.is_file() or dst.stat().st_size<minb:
     raise RuntimeError('vendor opcional no supera validacion minima: '+rel)

 st=status(); write_status(st)
 missing=[k for k,v in st.items() if not v['present']]
 total=sum(v['bytes'] for v in st.values())
 print(f'vendor offline: {len(st)-len(missing)}/{len(st)} archivos · {total/1024/1024:.1f} MiB')
 if missing:
  print('FALTAN:'); [print(' -',x) for x in missing]; return 2
 print('OK: motores opcionales preparados para uso local sin red.')
 return 0
if __name__=='__main__': raise SystemExit(main())

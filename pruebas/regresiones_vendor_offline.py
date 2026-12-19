#!/usr/bin/env python3
from pathlib import Path
import json,sys
root=Path(__file__).resolve().parents[1]
checks=[]
def ok(name,cond):
 checks.append((name,bool(cond)))
 if not cond: print('FAIL',name)

prep=(root/'distribucion/preparar_vendor.py').read_text(errors='ignore')
ocr=(root/'forjas/ocr.js').read_text(errors='ignore')
ff=(root/'forjas/motor-oficio.js').read_text(errors='ignore')
sandbox=(root/'fuentes/sandbox/lenguajes.js').read_text(errors='ignore')
pdf=(root/'fuentes/galeria/estudio.js').read_text(errors='ignore')

ok('preparador incluye tesseract 7', 'tesseract.js@7.0.0' in prep and 'tesseract.js-core@7.0.0' in prep)
ok('preparador incluye español e inglés OCR', 'spa.traineddata.gz' in prep and 'eng.traineddata.gz' in prep)
ok('preparador incluye PDF.js fijado', 'pdfjs-dist@6.5.438' in prep)
ok('preparador incluye Babel fijado', '@babel/standalone@7.26.4' in prep)
ok('preparador incluye Pyodide core fijado', 'pyodide-core-0.26.4.tar.bz2' in prep)
ok('preparador incluye SQL.js + wasm', 'sql-wasm.js' in prep and 'sql-wasm.wasm' in prep)
ok('preparador incluye FFmpeg + wasm', 'ffmpeg-core.js' in prep and 'ffmpeg-core.wasm' in prep)
ok('preparador incluye lamejs local', 'lamejs@1.2.1' in prep)
ok('OCR intenta worker/core/tessdata locales', "workerPath:'vendor/tesseract-worker.min.js'" in ocr and "corePath:'vendor/tesseract-core'" in ocr and "langPath:'vendor/tessdata'" in ocr)
ok('OCR pide red solo tras fallo local', "ensureNet('Tesseract OCR (vendor local incompleto)')" in ocr)
ok('PDF intenta vendor local primero', "vendor/pdfjs/pdf.mjs" in pdf and "vendor/pdfjs/pdf.worker.mjs" in pdf)
ok('MP3 intenta lamejs local primero', 'vendor/lamejs/lame.min.js' in pdf)
ok('sandbox intenta Babel/Pyodide/SQL locales primero', all(x in sandbox for x in ['vendor/babel/babel.min.js','vendor/pyodide/pyodide.js','vendor/sqljs/sql-wasm.js']))
ok('FFmpeg intenta vendor local primero', "vendor/ffmpeg/ffmpeg-core" in ff and 'localMissing' in ff)
ok('FFmpeg no exige red antes del intento local', "await ensureNet('FFmpeg WebAssembly · motor de conversión')" not in ff)
ok('lanzadores de preparación presentes', (root/'PREPARAR_OFFLINE.bat').is_file() and (root/'PREPARAR_OFFLINE.sh').is_file())

# Si los binarios están presentes, exigir que el verificador los reconozca; si no, informar sin falsear certificación.
status={}
try: status=json.loads((root/'vendor/LOCAL_VENDOR_STATUS.json').read_text())
except Exception: pass
present=sum(1 for v in status.values() if isinstance(v,dict) and v.get('present'))
print(f'Vendor físico actualmente presente según status: {present}/{len(status)}')
print(f'{sum(v for _,v in checks)}/{len(checks)} comprobaciones de preparación offline')
sys.exit(0 if all(v for _,v in checks) else 1)

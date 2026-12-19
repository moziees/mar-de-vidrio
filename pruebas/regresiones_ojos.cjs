// Ojos: OCR de la casa sin internet (vendor/ tal cual) y una sola vista (estudio arriba, herramientas de la casa debajo).
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),t=p=>fs.readFileSync(path.join(root,p),'utf8');
const ocr=t('forjas/ocr.js');
assert(/langPath:'vendor\/tessdata',gzip:false/.test(ocr),'los idiomas de vendor/tessdata están sin comprimir: gzip:false');
assert(/tesseract-core-simd-lstm\.wasm\.js/.test(ocr)&&/tesseract-core-lstm\.wasm\.js/.test(ocr),'núcleo simd-lstm (o lstm) para los idiomas best');
for(const f of ['vendor/tesseract.min.js','vendor/tesseract-worker.min.js','vendor/tesseract-core/tesseract-core-simd-lstm.wasm.js','vendor/tesseract-core/tesseract-core-lstm.wasm.js','vendor/tessdata/spa.traineddata','vendor/tessdata/eng.traineddata'])
  assert(fs.existsSync(path.join(root,f)),'falta '+f+' para el OCR sin internet');
const fpc=t('estudios/forjas-pc.js');
assert(/MDV_FORJA_UNA_VISTA = new Set\(\['ojos', 'webtoon'\]\)/.test(fpc),'Ojos y Webtoons en una sola vista');
assert(/pestanas\.hidden = unaVista/.test(fpc)&&/casa\.hidden = unaVista \? false/.test(fpc),'sin pestañas y con las herramientas de la casa visibles');
console.log('OJOS_OK');

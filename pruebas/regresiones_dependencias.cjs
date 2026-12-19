const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const inv=JSON.parse(read('distribucion/DEPENDENCIAS_REALES.json'));
function ok(x,m){if(!x){console.error('FAIL',m);process.exit(1)}console.log('OK',m)}
const by=Object.fromEntries(inv.dependencies.map(x=>[x.id,x]));
ok(by.jszip?.local_complete && by.pako?.local_complete,'vendor incluidos declarados existen físicamente');
for(const id of ['tesseract','pdfjs','babel','pyodide','sqljs']) ok(by[id]?.kind==='local-first',id+' declarado local-first');
ok(!by.tesseract.local_complete && !by.pdfjs.local_complete,'OCR/PDF no se maquillan como incluidos');
const lang=read('fuentes/sandbox/lenguajes.js'), worker=read('sandbox/motor-worker.js'), exec=read('fuentes/sandbox/ejecucion.js');
ok(/vendor\/babel/.test(lang)&&/vendor\/pyodide/.test(lang)&&/vendor\/sqljs/.test(lang),'sandbox principal prueba vendor primero');
ok(/MDV_NEED_NET/.test(worker)&&/__MDV_BASE/.test(exec),'worker local-first conserva control de permiso de red');
console.log('PASS dependencias reales');

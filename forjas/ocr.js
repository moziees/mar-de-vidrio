/* OJOS · OCR local-first con tesseract.js.
   Si vendor/tesseract.min.js existe, se usa sin red. Si no, puede usar CDN con permiso de red. */
let ojTesseractPromise = null;
function ojOcrMsg(t, tipo){
  const e = document.getElementById('ojOcrRes');
  if(e){ e.textContent = t || ''; e.style.color = tipo === 'err' ? '#ef4444' : ''; }
}
function ojScript(src){
  return new Promise((res,rej)=>{
    const s=document.createElement('script');s.src=src;s.async=true;
    s.onload=()=>res();s.onerror=()=>{try{s.remove()}catch(_){}rej(new Error('no se pudo cargar '+src))};document.head.appendChild(s);
  });
}
async function ojCargarTesseract(){
  if(window.Tesseract) return window.Tesseract;
  if(ojTesseractPromise) return ojTesseractPromise;
  ojTesseractPromise=(async()=>{
    const locales=['vendor/tesseract.min.js'];
    for(const src of locales){try{await ojScript(src);if(window.Tesseract)return window.Tesseract}catch(_){}}
    if(typeof ensureNet==='function') await ensureNet('Tesseract OCR (falta la copia local en vendor/)');
    const remotos=['https://cdn.jsdelivr.net/npm/tesseract.js@7/dist/tesseract.min.js','https://unpkg.com/tesseract.js@7/dist/tesseract.min.js'];
    let last=null;for(const src of remotos){try{await ojScript(src);if(window.Tesseract)return window.Tesseract}catch(e){last=e}}
    throw last||new Error('Tesseract no está disponible. Para OCR 100% offline añade vendor/tesseract.min.js y sus datos de idioma.');
  })();
  try{return await ojTesseractPromise}catch(e){ojTesseractPromise=null;throw e}
}
async function ojCrearWorker(lang,logger){
  const T=await ojCargarTesseract();
  if(typeof T.createWorker!=='function')return null;
  try{return await T.createWorker(lang,undefined,{logger,workerPath:'vendor/tesseract-worker.min.js',corePath:(typeof WebAssembly==='object'&&WebAssembly.validate&&WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))?'vendor/tesseract-core/tesseract-core-simd-lstm.wasm.js':'vendor/tesseract-core/tesseract-core-lstm.wasm.js') /* tus idiomas «best» necesitan el núcleo simd-lstm (el relaxedsimd no los sabe usar) */,langPath:'vendor/tessdata',gzip:false /* los idiomas de vendor/tessdata están sin comprimir */})}
  catch(localErr){
    try{if(typeof ensureNet==='function')await ensureNet('Tesseract OCR (vendor local incompleto)');return await T.createWorker(lang,undefined,{logger})}
    catch(__){console.warn('OCR local/remoto no disponible',localErr,__);return null}
  }
}
async function ojReconocer(origen,lang,logger,worker){
  if(worker&&typeof worker.recognize==='function')return worker.recognize(origen);
  const T=await ojCargarTesseract();return T.recognize(origen,lang,{logger});
}
async function ojOCR(_mdvDirect=false){
  if(!_mdvDirect && window.mdvCarga) return mdvCarga.ejecutar('OCR', 'pesada', ()=>ojOCR(true));
  if(!ojA){ ojOcrMsg('Carga primero la imagen A.', 'err'); return; }
  const lang = document.getElementById('ojLang').value;
  ojOcrMsg('📖 leyendo texto (' + lang + ')…');
  let worker=null;
  try{
    const logger=m=>{if(m&&m.status==='recognizing text')ojOcrMsg('📖 leyendo… '+Math.round(m.progress*100)+'%')};
    worker=await ojCrearWorker(lang,logger);
    const r=await ojReconocer(ojA,lang,logger,worker);
    const txt=((r&&r.data&&r.data.text)||'').trim();
    const q=window.MDVOCRPro?.validate?.(txt);
    ojOcrMsg(txt?'📖 OCR listo: '+(q?.words??((txt.match(/\S+/g)||[]).length))+' palabra(s)'+(q?' · calidad '+Math.round(q.printableRatio*100)+'%':'')+':\n\n'+txt:'OCR acabó sin texto.',txt?'':'err');
    if(txt) toast('Ojos: OCR acabado');
  }catch(e){ ojOcrMsg('OCR falló: ' + ((e && e.message) || e), 'err'); }
  finally{try{await worker?.terminate?.()}catch(_){}}
}

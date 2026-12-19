/* OJOS · OCR de PDFs escaneados: pdf.js rasteriza todas las páginas y Tesseract las lee secuencialmente.
   Sin tope fijo de páginas: regula memoria procesando una página cada vez y liberando canvas/page. */
let ojPdfLib = null;
async function ojCargarPdfjs(){ await pdfjsCargar(); }
function ojPdfMsg(t, tipo){ const e = document.getElementById('ojPdfRes'); if(e){ e.textContent = t || ''; e.style.color = tipo === 'err' ? '#ef4444' : ''; } }
async function ojPdfOCR(origen){
  let worker=null,pdf=null;
  try{
    ojPdfMsg('📄 preparando lector PDF…');
    await ojCargarPdfjs(); await ojCargarTesseract();
    const datos = typeof origen === 'string' ? new Uint8Array(atob(String(origen).split(',')[1] || origen).split('').map(c => c.charCodeAt(0))) : new Uint8Array(await origen.arrayBuffer());
    pdf = await pdfjsLib.getDocument({ data: datos, disableAutoFetch:true, disableStream:false }).promise;
    const lang = document.getElementById('ojPdfLang').value;
    const total = pdf.numPages;
    worker=await ojCrearWorker(lang,m=>{if(m&&m.status==='recognizing text')ojPdfMsg('📖 OCR: '+Math.round(m.progress*100)+'% de la página actual')});
    const partes=[];
    for(let n=1;n<=total;n++){
      ojPdfMsg('📖 OCR página '+n+' de '+total+'…');
      const page=await pdf.getPage(n);
      try{
        const perfil=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile():null;
        const esc=perfil?.freeRatio!=null&&perfil.freeRatio<.2?1.25:perfil?.freeRatio!=null&&perfil.freeRatio<.4?1.6:2;
        const vp=page.getViewport({scale:esc});
        const c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
        await page.render({canvasContext:c.getContext('2d',{alpha:false}),viewport:vp}).promise;
        const rr=await ojReconocer(c,lang,m=>{if(m&&m.status==='recognizing text')ojPdfMsg('📖 página '+n+'/'+total+': '+Math.round(m.progress*100)+'%…')},worker);
        const txt=((rr?.data?.text)||'').trim();partes.push('— página '+n+' —\n'+txt);
        c.width=1;c.height=1;
      }finally{try{page.cleanup()}catch(_){}}
      if((n&3)===0)await new Promise(r=>setTimeout(r,0));
      try{if(typeof mdvSupervisorRelievePressure==='function')mdvSupervisorRelievePressure()}catch(_){ }
    }
    const todo=partes.join('\n\n');
    document.getElementById('ojPdfRes').textContent=todo?('📖 Texto del PDF ('+total+' pág.):\n\n'+todo):'El PDF no tiene texto legible.';
    if(todo) toast('Ojos: PDF leído ('+total+' pág.)');
  }catch(e){ ojPdfMsg('OCR de PDF falló: ' + ((e && e.message) || e), 'err'); }
  finally{try{await worker?.terminate?.()}catch(_){}try{await pdf?.destroy?.()}catch(_){}}
}
document.getElementById('ojBtnPdfFile').addEventListener('click', () => document.getElementById('ojPdfFile').click());
document.getElementById('ojPdfFile').addEventListener('change', (e) => { const f=e.target.files[0];e.target.value='';if(f){window._ojPdfUltimo=f;ojPdfOCR(f);} });
document.getElementById('ojBtnPdfOcr').addEventListener('click', () => {if(window._ojPdfUltimo)ojPdfOCR(window._ojPdfUltimo);else ojPdfMsg('Elige primero un PDF.','err')});

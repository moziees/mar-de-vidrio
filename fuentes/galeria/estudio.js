

/* ===== Estudio: galería, narración MP3 (portado de TAVARA) y compositor MP4 ===== */
let galeriaItems = [];
let galLoadError = "";
let estudioImgs = [];
const mdvSleep = ms => new Promise(r => setTimeout(r, ms));
const escXml = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');

function galIdb(){
  return new Promise((res, rej) => {
    const r = indexedDB.open('mdv_galeria', 2);
    r.onupgradeneeded = () => {
      const db = r.result;
      if(!db.objectStoreNames.contains('piezas')) db.createObjectStore('piezas',{keyPath:'uid'});
      if(!db.objectStoreNames.contains('adjuntosMuro')) db.createObjectStore('adjuntosMuro',{keyPath:'uid'});
    };
    r.onblocked = () => rej(new Error('Cierra otras pestañas de Mar de Vidrio y vuelve a abrir esta página.'));
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function galTransaction(mode, run, collection='piezas'){
  const db = await galIdb();
  try{
    return await new Promise((res, rej) => {
      const tx = db.transaction(collection,mode);
      const request = run(tx.objectStore(collection));
      tx.oncomplete = () => res(request.result);
      tx.onabort = () => rej(tx.error || new Error('La operación de galería fue cancelada'));
    });
  }finally{ db.close(); }
}
function galIdbPut(it){ return galTransaction('readwrite',store=>store.put(it)); }
function galIdbDel(uid){ return galTransaction('readwrite',store=>store.delete(uid)); }
function galIdbAll(){ return galTransaction('readonly',store=>store.getAll()); }
async function galCargar(){
  try{
    const todas = await galIdbAll();
    todas.sort((a, b) => (b.t || 0) - (a.t || 0));
    const presentes = new Set(galeriaItems.map(it=>it.uid));
    for(const it of todas) if(it.blob instanceof Blob && !presentes.has(it.uid)){
      galeriaItems.push({...it,url:URL.createObjectURL(it.blob)});
    }
    galeriaItems.sort((a,b)=>b.t-a.t);
    galLoadError = '';
  }catch(e){ galLoadError = 'No se pudo abrir la galería: ' + e.message; }
  renderEstudio();
}
async function galGuardar(it){
  if(!(it.blob instanceof Blob) || !it.blob.size) throw new Error('El archivo está vacío');
  // Los identificadores de piezas no deben depender de randomUUID (solo contextos seguros).
  if(typeof crypto.randomUUID==='function') it.uid=crypto.randomUUID();
  else {
    const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
    const h=Array.from(b,v=>v.toString(16).padStart(2,'0')).join('');
    it.uid=`${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
  }
  it.t = it.t || Date.now();
  try{ await galIdbPut(it); }
  catch(e){ it.temporal = true; toast('Guardado temporal: descarga el archivo antes de cerrar. ' + e.message); }
  it.url = it.blob ? URL.createObjectURL(it.blob) : '';
  galeriaItems.unshift(it);
  renderEstudio();
  return it;
}
async function galBorrar(uid, confirmado){
  const it = galeriaItems.find(g => g.uid === uid);
  if(!it) return;
  /* Borrar de la Galería: solo tú, con doble confirmación. */
  if(!confirmado){
    const que = 'la pieza «' + (it.nombre || 'sin nombre') + '» de la Galería';
    const hace = 'Desaparece de la Galería de este navegador. Si la guardaste en el PC o la compartiste, esas copias siguen.';
    if(typeof mdvBorrarSeguro === 'function') return mdvBorrarSeguro({que, hace, hacer:() => galBorrar(uid, true)});
    if(!(confirm('¿Estás seguro? Vas a borrar ' + que + '. ' + hace) && confirm('¿Realmente estás seguro?'))) return;
  }
  try{
    if(!it.temporal && typeof redChatMaterializeGalleryRefs==='function') await redChatMaterializeGalleryRefs(uid,it.blob);
    if(!it.temporal) await galIdbDel(uid);
  }
  catch(e){ toast('No se pudo borrar: ' + e.message); return; }
  if(it.url) URL.revokeObjectURL(it.url);
  galeriaItems = galeriaItems.filter(g => g.uid !== uid);
  renderEstudio();
  toast('Pieza borrada');
}
function galDescargar(it){
  if(typeof it === 'string') it = galeriaItems.find(item=>item.uid===it);
  if(it?.blob) downloadBlob(it.blob,it.nombre || ('pieza_'+it.uid));
}
async function galAlPC(it){
  if(typeof it === 'string') it = galeriaItems.find(item=>item.uid===it);
  if(!it?.blob) return;
  if(!wsHandle){ toast('Elige la carpeta del PC primero'); openPanel('workspace'); return; }
  if(wsMode === 'read'){ toast('La carpeta está en Solo leer'); return; }
  try{
    const name = it.nombre || ('pieza_'+it.uid);
    await wsRawWrite('mdv_galeria/' + name, it.blob);
    toast('Guardado en el PC: mdv_galeria/' + name);
  }catch(e){ toast('No se pudo escribir: ' + e.message); }
}
async function galImportarMedia(input){
  const files = Array.from(input.files);
  input.disabled = true;
  try{
    for(const file of files){
      const baseKind = file.type.split('/')[0];
      const kind = ['image','audio','video','text'].includes(baseKind) ? baseKind : 'file';
      if(file.size) await galGuardar({kind,blob:file,nombre:file.name,prov:'archivo importado'});
      else toast('Archivo vacío: ' + file.name);
    }
  }finally{ input.value = ''; input.disabled = false; }
}
async function galMenuExportar(){
  if(!galeriaItems.length){ toast('Galería vacía'); return; }
  const JSZip = window.JSZip || (await import('https://cdn.jsdelivr.net/npm/jszip@3/dist/jszip.min.js')).default;
  if(!JSZip){ toast('No se pudo cargar JSZip'); return; }
  const zip = new JSZip();
  const nombres = new Set();
  for(const g of galeriaItems){
    if(!g.blob) continue;
    let nombre = g.nombre || ('pieza_' + g.uid);
    if(nombres.has(nombre)){ nombre = g.uid + '_' + nombre; }
    nombres.add(nombre);
    zip.file(nombre, g.blob);
  }
  toast('Empaquetando ' + nombres.size + ' piezas…');
  const blob = await zip.generateAsync({type:'blob'});
  downloadBlob(blob, 'galeria_mdv_' + new Date().toISOString().slice(0,10) + '.zip');
  toast('Galería exportada (' + nombres.size + ' piezas)');
}

function galTamano(b){ return wsSize(b ? b.size : 0); }

function galErrorHtml(){ return galLoadError ? '<p class="hint">' + esc(galLoadError) + '</p>' : ''; }
function renderEstudio(){
  if(typeof mdvModulosAbiertos!=='undefined'){
    for(const nombre of ['galeria','galeria-imagenes','galeria-videos']){
      const modulo=mdvModulosAbiertos.get(nombre);
      if(modulo && !modulo.ventana.hidden) modulo.refrescar?.();
    }
  }
  const list = $('#galList');
  if(list){
    list.innerHTML = (galErrorHtml()) + (galeriaItems.length
      ? galeriaItems.map(g => {
          const ico = g.kind === 'audio' ? '🎵' : g.kind === 'video' ? '🎬' : g.kind === 'text' ? '📖' : '🖼';
          const mini = g.kind === 'audio'
            ? '<audio controls preload="metadata" style="width:100%;height:30px" src="' + escA(g.url) + '"></audio>'
            : g.kind === 'video'
              ? '<video controls preload="none" style="width:100%;max-height:180px;border-radius:6px" src="' + escA(g.url) + '"></video>'
              : g.kind === 'image' ? '<img loading="lazy" src="' + escA(g.url) + '" style="max-width:100%;max-height:120px;border-radius:6px;display:block" alt="">' : '';
          return '<div class="hf-row"><div class="hf-top"><span>' + ico + '</span><span class="hf-id" style="cursor:default">' + esc(g.nombre || g.uid) + '</span><span class="hf-sub">' + galTamano(g.blob) + '</span></div>' +
            mini +
            '<div class="hf-sub" style="margin-top:4px">' + esc(g.prov || '') + (g.temporal?' · Temporal: descarga antes de cerrar':'') + ' · ' + new Date(g.t || Date.now()).toLocaleString('es-ES') + '</div>' +
            '<div class="prof-card-actions" style="margin-top:4px">' +
            '<button class="mini-btn" onclick="galDescargar(\'' + escA(g.uid) + '\')">Descargar</button>' +
            '<button class="mini-btn" onclick="galAlPC(\'' + escA(g.uid) + '\')">→ PC</button>' +
            (/^(audio|image|video)\//.test(g.blob?.type) ? '<button class="mini-btn" data-uid="'+escA(g.uid)+'" onclick="montarDesdeGaleria(this.dataset.uid)">'+(g.blob.type.startsWith('audio/')?'Usar como banda sonora':'Añadir al montaje')+'</button>' : '') +
            (g.revisionMontaje ? '<button class="mini-btn" data-r="'+escA(g.revisionMontaje)+'" onclick="abrirRevisionMontaje(this.dataset.r)">Abrir edición del vídeo</button>' : '') +
            (redPiezaPublicable(g) ? '<button class="mini-btn" data-piece="' + escA(g.uid) + '" onclick="redAbrirConPieza(this.dataset.piece)">Preparar publicación</button>' : '') +
            '<button class="mini-btn danger" onclick="galBorrar(\'' + escA(g.uid) + '\')">Borrar</button>' +
            '</div></div>';
        }).join('')
      : '<div class="hint" style="padding:6px">Galería vacía. Genera una narración o compon un vídeo y aparecerá aquí.</div>');
  }
  const cuenta = $('#galCuenta');
  if(cuenta) cuenta.textContent = galeriaItems.length ? '(' + galeriaItems.length + ')' : '';
  /* audios disponibles para el compositor */
  const sel = $('#compAudio');
  if(sel){
    const audios = galeriaItems.filter(g => g.kind === 'audio');
    const elegido = sel.value;
    sel.innerHTML = '<option value="">Sin audio (5 s por imagen)</option>' +
      audios.map(g => '<option value="' + escA(g.uid) + '">' + esc(g.nombre || g.uid) + '</option>').join('');
    if(audios.some(g=>g.uid===elegido)) sel.value = elegido;
  }
  const cta = $('#compCuenta');
  if(cta) cta.textContent = estudioImgs.length + ' imagen(es)';
}

/* --- Texto → audio con la voz de la casa --- */
function ttsChunks(text, max = 600){
  /* Trocea por FRASES (corte en . ! ? ...) para entonación natural;
     solo corta por comas/palabras si una frase sola supera el máximo. */
  const frases = String(text || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+/).filter(Boolean);
  const chunks = []; let cur = '';
  for(let f of frases){
    if(f.length > max && cur){ chunks.push(cur); cur = ''; }
    while(f.length > max){
      let cut = f.lastIndexOf(',', max);
      if(cut < 40) cut = f.lastIndexOf(' ', max);
      if(cut < 40) cut = max;
      chunks.push(f.slice(0, cut + 1).trim());
      f = f.slice(cut + 1).trim();
    }
    if(!f) continue;
    if(cur && (cur + ' ' + f).length > max){ chunks.push(cur); cur = f; }
    else cur = cur ? cur + ' ' + f : f;
  }
  if(cur) chunks.push(cur);
  return chunks.length ? chunks : [''];
}
function textoParaVoz(s){
  return String(s || '')
    .replace(/```[\s\S]*?```/g, ' Bloque de código omitido. ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#*_>|~`]+/g, '')
    .replace(/\s+/g, ' ').trim();
}
const EDGE_COPYRIGHT = 'Copyright (C) Microsoft Corporation. All rights reserved.';
function edgeGecToken(){
  const WIN = 300000000n;
  const chromiumUs = BigInt(Date.now())*1000n + 11644473600n*1000000n;
  const ticks = (chromiumUs/WIN)*WIN*10n;
  const bytes = new TextEncoder().encode(EDGE_COPYRIGHT + ticks.toString() + '6A5AA1D4EAFF4E9FB37E23D68491D6F4');
  const rol16 = x => { x = x>>>0; return ((x<<16)|(x>>>16))>>>0; };
  const words4 = b => { const pad=(4-(b.length%4))%4, buf=new Uint8Array(b.length+pad); buf.set(b);
    const n=buf.length/4, out=[]; for(let i=0;i<n;i++) out.push((buf[4*i]|(buf[4*i+1]<<8)|(buf[4*i+2]<<16)|(buf[4*i+3]<<24))>>>0);
    if(out.length%2) out.push(0); return out; };
  const swap = (w,k) => { const a=k[0]|1,b=k[1]|1; let acc=0,last=0;
    for(let i=0;i+1<w.length;i+=2){ const x=w[i],y=w[i+1];
      let t=(Math.imul(rol16(x),0xEF0569FB)+Math.imul(x,a))>>>0; t=rol16(t);
      let q=Math.imul(t,0x76F50F34)>>>0; q=(Math.imul(rol16(q),0xC3EFEA97)+q)>>>0; acc=(acc+q)>>>0;
      t=(Math.imul(rol16(y),0xC31713DB)+Math.imul(y,b))>>>0; t=Math.imul(t,0x1881CE3C)>>>0;
      last=(Math.imul(rol16(t),0x35BD1EC9)+t)>>>0; acc=(acc+last)>>>0; }
    return [last,acc]; };
  const rev = (w,k) => { const a=k[0]|1,b=k[1]|1; let st=0,acc=0;
    for(let i=0;i+1<w.length;i+=2){ const x=w[i],y=w[i+1];
      st=Math.imul((st+x)>>>0,a)>>>0;
      for(const c of [0xCF98B111,0x87085B9F,0x12CEB96D,0x257E1D83]) st=Math.imul(rol16(st),c)>>>0;
      let t=Math.imul((y+st)>>>0,b)>>>0; t=Math.imul(t,0xA27416F5)>>>0; t=Math.imul(t,0xD38396FF)>>>0; t=rol16(t);
      acc=(acc+st)>>>0; st=Math.imul(Math.imul(t,0x7C932B89)>>>0,0xBFA49F69)>>>0; acc=(acc+st)>>>0; }
    return [st,acc]; };
  const hexLE = n => { let o=''; for(let i=0;i<4;i++) o+=((n>>>(8*i))&0xFF).toString(16).toUpperCase().padStart(2,'0'); return o; };
  return crypto.subtle.digest('SHA-256', bytes).then(buf => {
    const digest = new Uint8Array(buf), dw = words4(bytes), kw = words4(digest);
    const [x0,y0] = swap(dw,kw), [x1,y1] = rev(dw,kw);
    const sha = [...digest].map(b => b.toString(16).padStart(2,'0')).join('').toUpperCase();
    return hexLE((x0^x1)>>>0) + hexLE((y0^y1)>>>0) + '-' + sha;
  });
}

/* Las 318 voces de Edge (45 en español, 22 países), cargadas del catálogo vivo.
   Si no se pueden cargar, se quedan las que ya habia. */

function mdvVozActual(){ const o=document.getElementById('orVoz'), e=document.getElementById('estVoz'); return ((o&&o.value)||(e&&e.value)||'es-ES-ElviraNeural'); }
function mdvVozCambia(v){ const e=document.getElementById('estVoz'); if(e && e.value!==v) e.value=v; }
function mdvVozCambiaEstudio(v){ const o=document.getElementById('orVoz'); if(o && o.value!==v) o.value=v; }


async function estudioNarrar(){
  const btn = $('#estMp3Btn');
  const texto = ($('#estTexto') || {}).value || '';
  const voz = mdvVozActual();
  const rate = ($('#estRate') || {}).value || '+0%';
  if(!texto.trim()){ toast('Escribe o carga un texto primero'); return; }
  if(btn){ btn.disabled = true; btn.textContent = '🎙 Narrando…'; }
  const act = appendWebActivity('🎙 Narrando con ' + voz + '…', '🎙 ');
  try{
    const blob = await vozBlobWav(texto, voz, rate);
    act.remove();
    const nombre = 'narracion_' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.wav';
    const it = await galGuardar({kind:'audio', blob, nombre, prov:'voz · ' + voz, t:Date.now()});
    /* reproductor grande en el chat para comprobar el sonido al momento */
    const el = appendMsg('assistant', '**Narración lista** (' + voz + ' · ' + galTamano(blob) + ')\nPulsa ▶ aquí abajo para escucharla:', {modelName: 'Estudio'});
    const audio = document.createElement('audio');
    audio.controls = true;
    audio.style.cssText = 'width:100%;margin-top:6px';
    audio.preload = 'auto';
    audio.autoplay = true;
    try{ audio.src = (it && it.url) ? it.url : URL.createObjectURL(blob); }catch(e){}
    el.querySelector('.msg-content').appendChild(audio);
    scrollBottom();
    toast('WAV listo (' + galTamano(blob) + ')');
  }catch(e){
    act.textContent = '🎙 La narración falló: ' + ((e && e.message) || e);
    toast('Narración: ' + ((e && e.message) || e));
  }finally{
    if(btn){ btn.disabled = false; btn.textContent = '🎙 Generar WAV'; }
  }
}

/* --- PDF/TXT → texto (pdf.js) --- */
async function pdfjsCargar(){
  if(window.pdfjsLib) return window.pdfjsLib;
  let ultimoError = null;
  /* Primero la copia local: permite PDF totalmente offline cuando vendor/pdfjs está incluido. */
  try{
    const mod = await import('../vendor/pdfjs/pdf.mjs').catch(()=>import('./vendor/pdfjs/pdf.mjs'));
    window.pdfjsLib = mod;
    mod.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.mjs';
    return mod;
  }catch(e){ ultimoError = e; }
  await ensureNet('el lector de PDF (no se encontró vendor/pdfjs local)');
  print('Cargando lector PDF desde red porque falta la copia local…', 'dim');
  for(const base of ['https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/', 'https://unpkg.com/pdfjs-dist@6.5.438/']){
    try{
      const mod = await import(base + 'legacy/build/pdf.mjs');
      window.pdfjsLib = mod;
      mod.GlobalWorkerOptions.workerSrc = base + 'legacy/build/pdf.worker.mjs';
      break;
    }catch(e){ ultimoError = e; }
  }
  if(!window.pdfjsLib) throw new Error('El lector de PDF no cargó' + (ultimoError ? ': ' + (ultimoError.message || ultimoError) : ''));
  return window.pdfjsLib;
}
async function pdfATexto(file){
  const lib = await pdfjsCargar();
  const url = URL.createObjectURL(file);
  let task=null, doc=null;
  try{
    task = lib.getDocument({url, disableAutoFetch:true, disableStream:false});
    doc = await task.promise;
    const totalPaginas = doc.numPages, n = totalPaginas, paginas = [];
    for(let i = 1; i <= n; i++){
      const page = await doc.getPage(i);
      const tc = await page.getTextContent();
      paginas.push((tc.items || []).map(it => it.str).join(' '));
      try{ page.cleanup(); }catch(_){}
    }
    return {texto: paginas.join('\n\n'), paginas:n, totalPaginas};
  }finally{
    try{ if(doc) await doc.destroy(); else if(task) await task.destroy(); }catch(_){}
    URL.revokeObjectURL(url);
  }
}
async function estudioCargarArchivo(file){
  if(!file) return;
  if(/\.pdf$/i.test(file.name) || file.type === 'application/pdf'){
    const act = appendWebActivity('📄 Leyendo PDF: ' + file.name + '…', '📄 ');
    try{
      const r = await pdfATexto(file);
      act.remove();
      const ta = $('#estTexto');
      if(ta) ta.value = (ta.value ? ta.value + '\n\n' : '') + r.texto;
      toast('PDF leído: ' + r.paginas + ' página(s) → texto en el editor');
    }catch(e){
      act.textContent = '📄 No se pudo leer el PDF: ' + ((e && e.message) || e);
      toast('PDF: ' + ((e && e.message) || e));
    }
    return;
  }
  try{
    const t = await file.text();
    const ta = $('#estTexto');
    if(ta) ta.value = (ta.value ? ta.value + '\n\n' : '') + t;
    toast('Texto cargado: ' + file.name);
  }catch(e){ toast('No se pudo leer el archivo'); }
}

/* --- audio a WAV + relliegues de voz (Google TTS y OVH, portados de TAVARA) --- */
async function pickAudioCodec(sampleRate){
  if(typeof AudioEncoder === 'undefined') return null;
  for(const c of [{enc:'mp4a.40.2', mux:'aac'}, {enc:'opus', mux:'opus'}]){
    try{
      const sup = await AudioEncoder.isConfigSupported({codec:c.enc, sampleRate, numberOfChannels:2, bitrate:128000});
      if(sup && sup.supported) return c;
    }catch(e){}
  }
  return null;
}
function audioBufferToWavBlob(buffer){
  const nCh = Math.min(2, buffer.numberOfChannels), SR = buffer.sampleRate, n = buffer.length;
  const bytesPerSample = 2, blockAlign = nCh * bytesPerSample, dataSize = n * blockAlign;
  const ab = new ArrayBuffer(44 + dataSize);
  const v = new DataView(ab);
  const ws = (o, s) => { for(let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + dataSize, true); ws(8, 'WAVE'); ws(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, nCh, true); v.setUint32(24, SR, true); v.setUint32(28, SR * blockAlign, true);
  v.setUint16(32, blockAlign, true); v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, dataSize, true);
  const chans = [];
  for(let c = 0; c < nCh; c++) chans.push(buffer.getChannelData(c));
  let off = 44;
  for(let i = 0; i < n; i++){
    for(let c = 0; c < nCh; c++){
      let s = Math.max(-1, Math.min(1, chans[c][i]));
      v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      off += 2;
    }
  }
  return new Blob([ab], {type:'audio/wav'});
}
async function audioBufferAMp3(buf){
  await loadScriptLocalFirst(['vendor/lamejs/lame.min.js','../vendor/lamejs/lame.min.js','https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js','https://unpkg.com/lamejs@1.2.1/lame.min.js'], 'el conversor MP3');
  if(!window.lamejs) throw new Error('El conversor MP3 no cargó');
  const enc = new window.lamejs.Mp3Encoder(Math.min(2, buf.numberOfChannels), buf.sampleRate, 128);
  const to16 = x => { const out = new Int16Array(x.length); for(let i = 0; i < x.length; i++){ const s = Math.max(-1, Math.min(1, x[i])); out[i] = s < 0 ? s * 0x8000 : s * 0x7FFF; } return out; };
  const L = to16(buf.getChannelData(0));
  const R = buf.numberOfChannels > 1 ? to16(buf.getChannelData(1)) : L;
  const bloques = [];
  const CH = 1152 * 20;
  for(let i = 0; i < L.length; i += CH){
    const d = enc.encodeBuffer(L.slice(i, i + CH), R.slice(i, i + CH));
    if(d.length) bloques.push(new Int8Array(d));
  }
  const fin = enc.flush();
  if(fin.length) bloques.push(new Int8Array(fin));
  return new Blob(bloques, {type:'audio/mpeg'});
}
const geminiTTSCache = {models: []};
async function geminiTTSWav(texto, signal){
  if(webMode === 'off') throw new Error('Internet apagado');
  const g = models.find(m => m.id === 'gemini');
  if(!g || !g.key) throw new Error('Sin clave de Gemini (ponla en Motores y modelos)');
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/';
  const plazo = AbortSignal.timeout(90000);
  const cuerpo = JSON.stringify({contents:[{parts:[{text: String(texto || '')}]}], generationConfig:{responseModalities:['AUDIO'], speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:(typeof mdvPerfil==='function'&&mdvPerfil().gemini)||'Kore'}}}}});
  const cabeceras = {'Content-Type':'application/json', 'x-goog-api-key': g.key};
  let r = null;
  let lista = (geminiTTSCache.models || []).slice();
  if(!lista.length){
    try{
      const lr = await fetch(url.replace(/\/+$/, '') + '?pageSize=1000', {headers:cabeceras, signal:signal ? AbortSignal.any([signal, plazo]) : plazo});
      if(lr.ok){
        const lj = await lr.json();
        const nombres = ((lj.models || []) || []).map(x => String(x.name || '').replace(/^models\//, ''))
          .filter(n => /tts/i.test(n) && !/dialog|native.?dialog/i.test(n));
        geminiTTSCache.models = nombres;
        lista = nombres.sort((a, b) => b.localeCompare(a, undefined, {numeric:true}));
      }
    }catch(_){ }
  }
  const candidatos = lista.length ? lista : ['gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts'];
  for(const modelo of candidatos){
    r = await fetch(url + modelo + ':generateContent', {method:'POST', headers:cabeceras, body:cuerpo, signal:signal ? AbortSignal.any([signal, plazo]) : plazo});
    if(r.ok) break;
    if(r.status !== 404 && r.status !== 400) throw new Error('Gemini TTS: HTTP ' + r.status);
  }
  if(!r || !r.ok) throw new Error('Gemini TTS: HTTP ' + (r ? r.status : 'sin respuesta'));
  const j = await r.json();
  const parte = (((j.candidates || [])[0] || {}).content || {}).parts || [];
  const audio = parte.find(x => x.inlineData && x.inlineData.data);
  if(!audio) throw new Error('Gemini TTS sin audio');
  const mime = String(audio.inlineData.mimeType || '');
  const hz = Number((mime.match(/rate=(\d+)/) || [])[1] || 24000);
  const pcm = Uint8Array.from(atob(audio.inlineData.data), c => c.charCodeAt(0));
  const wav = new ArrayBuffer(44 + pcm.length);
  const v = new DataView(wav);
  const cad = (o, t) => { for(let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  cad(0, 'RIFF'); v.setUint32(4, 36 + pcm.length, true); cad(8, 'WAVE');
  cad(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  cad(36, 'data'); v.setUint32(40, pcm.length, true);
  new Uint8Array(wav, 44).set(pcm);
  return new Blob([wav], {type:'audio/wav'});
}

/* --- Probar sonido: pitido real por WebAudio --- */
function estudioProbarSonido(){
  try{
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.frequency.value = 660;
    o.type = 'sine';
    g.gain.value = 0.25;
    o.connect(g);
    g.connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + 0.6);
    setTimeout(() => { try{ ac.close(); }catch(_){} }, 900);
    toast('Pitido enviado · si no lo has oído, revisa el volumen del sistema');
  }catch(e){ toast('Audio del navegador: ' + ((e && e.message) || e)); }
}

/* --- Compositor MP4 (motor portado de TAVARA vedExportMP4/composeVideoMP4) --- */
async function estudioAddImgs(files){
  for(const f of Array.from(files || [])){
    try{
      const blob = f;
      const img = new Image();
      img.src = URL.createObjectURL(blob);
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
      estudioImgs.push({blob, img, nombre: f.name});
    }catch(_){ toast('No se pudo cargar ' + f.name); }
  }
  renderEstudio();
  toast(estudioImgs.length + ' imagen(es) listas para el vídeo');
}
function estudioDrawSlide(ctx, canvas, it, alpha, idx, total){
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.globalAlpha = alpha;
  const sc = Math.max(W / it.img.width, H / it.img.height);
  const dw = it.img.width * sc, dh = it.img.height * sc;
  ctx.drawImage(it.img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  ctx.globalAlpha = alpha * 0.55;
  const vg = ctx.createRadialGradient(W/2, H/2, H*0.3, W/2, H/2, H*0.95);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.85)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = alpha * 0.9;
  const g = ctx.createLinearGradient(0, H*0.55, 0, H);
  g.addColorStop(0, 'rgba(8,12,18,0)');
  g.addColorStop(1, 'rgba(8,12,18,0.95)');
  ctx.fillStyle = g;
  ctx.fillRect(0, H*0.55, W, H*0.45);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#e5ecf5';
  ctx.font = '600 16px system-ui,sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌊 Mar de Vidrio · ' + (idx + 1) + '/' + total, 60, 70);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 34px system-ui,sans-serif';
  const nombre = String(it.nombre || '').replace(/\.[^.]+$/, '');
  ctx.fillText(nombre.length > 46 ? nombre.slice(0, 46) + '…' : nombre, 60, H - 50);
}
async function estudioComponer(){
  /* Compatibilidad: el antiguo compositor ya no mantiene una segunda línea de tiempo.
     Todo entra en el Compositor Multimedia único. */
  try{
    if(!estudioImgs.length){ openPanel('estudio');document.getElementById('montaje').open=true;toast('Usa el Compositor Multimedia para añadir imágenes, vídeo y múltiples pistas.');return; }
    openPanel('estudio');document.getElementById('montaje').open=true;
    for(const it of estudioImgs){
      const pieza=await galGuardar({kind:'image',blob:it.blob,nombre:it.nombre||('imagen-'+Date.now()+'.png'),prov:'Compatibilidad compositor antiguo'});
      if(pieza?.uid)await window.montarDesdeGaleria?.(pieza.uid);
    }
    const legacyAudio=$('#compAudio');
    if(legacyAudio?.value){const a=galeriaItems.find(g=>g.uid===legacyAudio.value);if(a?.uid)await window.montarDesdeGaleria?.(a.uid)}
    estudioImgs.length=0;renderEstudio();
    toast('Recursos enviados al Compositor Multimedia. Revisa la línea de tiempo y exporta.');
  }catch(e){toast('Compositor Multimedia: '+((e&&e.message)||e),'err')}
}

/* ═══ MOTORES DE IMAGEN DE LA CASA ═══
   Nada sale del equipo: o pinta la casa (sin red, sin instalar nada) o se usa un motor de imagen que
   corre en tu PC (127.0.0.1). Pollinations, AI Horde y HF Spaces ya no están: eran servicios de fuera. */
const MDV_IMAGEN_MOTORES = [
  {id:'casa', nombre:'Pintor de la casa · sin red', url:''},
  {id:'comfyui', nombre:'ComfyUI · en tu PC', url:'http://127.0.0.1:8188',
   ayuda:'Arráncalo con: python main.py --listen 127.0.0.1 --enable-cors-header'},
  {id:'forge', nombre:'Forge / A1111 · en tu PC', url:'http://127.0.0.1:7860',
   ayuda:'Arráncalo con: ./webui.sh --api --cors-allow-origins=null'},
  {id:'openai-local', nombre:'Servidor local de imágenes (LocalAI, sd.cpp, Ollama)', url:'http://127.0.0.1:8080',
   ayuda:'Cualquier servidor local con /v1/images/generations: LocalAI (8080), stable-diffusion.cpp sd-server, Ollama (11434, OLLAMA_ORIGINS=*).'}
];
function mdvImagenMotor(id){ return MDV_IMAGEN_MOTORES.find(m=>m.id===id) || MDV_IMAGEN_MOTORES[0]; }
function mdvLeerAjustesImagen(){
  try{
    const d=JSON.parse(localStorage.getItem('mdv_ajustes_imagen_v1') || 'null');
    if(d && MDV_IMAGEN_MOTORES.some(m=>m.id===d.proveedor)){
      return {proveedor:d.proveedor,url:mdvUrlLocal(d.url||mdvImagenMotor(d.proveedor).url)||mdvImagenMotor(d.proveedor).url,
        modelo:String(d.modelo||'').slice(0,240),estilo:String(d.estilo||'').slice(0,240),nombreEstilo:String(d.nombreEstilo||'').slice(0,100)};
    }
  }catch(_){}
  return {proveedor:'casa',url:'',modelo:'',estilo:'',nombreEstilo:''};
}
function mdvMostrarAjustesImagen(){
  const a=mdvLeerAjustesImagen();
  document.querySelectorAll('[data-mdv-ajustes-imagen]').forEach(e=>{
    e.textContent='Imagen: '+mdvImagenMotor(a.proveedor).nombre+(a.modelo?' · '+a.modelo:'')+(a.nombreEstilo?' · '+a.nombreEstilo:'');
  });
}
/* Solo direcciones de este equipo. */
function mdvUrlLocal(u){
  try{
    const x=new URL(String(u||''));
    if(x.protocol!=='http:' && x.protocol!=='https:') return '';
    if(!['127.0.0.1','localhost','[::1]'].includes(x.hostname)) return '';
    return x.origin;
  }catch(_){ return ''; }
}
async function mdvImageRequest(url,options={},signal){
  const target=new URL(url);
  if(!mdvUrlLocal(target.href)) throw Error('Los motores de imagen de la casa solo hablan con este equipo (127.0.0.1)');
  signal?.throwIfAborted();
  let response;
  try{ response=await fetch(target.href,{...options,signal,credentials:'omit',cache:'no-store'}); }
  catch(e){ if(signal?.aborted) throw e; throw Error('No responde el motor de imagen en '+target.origin+' (¿está arrancado y con CORS abierto?)'); }
  if(!response.ok){const e=Error('Motor de imagen: HTTP '+response.status);e.status=response.status;throw e;}
  return response;
}
function mdvImageExt(blob){
  return ({'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/gif':'gif','image/avif':'avif','image/bmp':'bmp'})[String(blob?.type||'').split(';')[0].toLowerCase()]||'';
}
function mdvImagenEspera(ms,signal){
  return new Promise((resolve,reject)=>{
    const abort=()=>{clearTimeout(timer);reject(signal.reason||new DOMException('Cancelada','AbortError'));};
    const timer=setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve();},ms);
    if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
  });
}
function mdvB64ABlob(b64,tipo){
  const raw=atob(String(b64).replace(/^data:image\/[^;]+;base64,/,''));
  return new Blob([Uint8Array.from(raw,c=>c.charCodeAt(0))],{type:tipo||'image/png'});
}
/* Modelos que tiene instalados cada motor local. */
async function mdvImagenModelos(proveedor,url,signal){
  const base=mdvUrlLocal(url); if(!base) return [];
  if(proveedor==='comfyui'){
    const d=await (await mdvImageRequest(base+'/object_info/CheckpointLoaderSimple',{},signal)).json();
    return (d?.CheckpointLoaderSimple?.input?.required?.ckpt_name?.[0]||[]).map(x=>[String(x),String(x)]);
  }
  if(proveedor==='forge'){
    const d=await (await mdvImageRequest(base+'/sdapi/v1/sd-models',{},signal)).json();
    return (Array.isArray(d)?d:[]).map(m=>[String(m.title||m.model_name),String(m.model_name||m.title)]);
  }
  if(proveedor==='openai-local'){
    const d=await (await mdvImageRequest(base+'/v1/models',{},signal)).json();
    return (d?.data||[]).map(m=>[String(m.id),String(m.id)]);
  }
  return [];
}
async function mdvComfyImagen(prompt,base,modelo,signal){
  if(!modelo){ const l=await mdvImagenModelos('comfyui',base,signal); modelo=l[0]?.[0]; }
  if(!modelo) throw Error('ComfyUI no tiene ningún modelo (checkpoint) instalado');
  const semilla=Math.floor(Math.random()*1e9);
  const flujo={
    '1':{class_type:'CheckpointLoaderSimple',inputs:{ckpt_name:modelo}},
    '2':{class_type:'CLIPTextEncode',inputs:{text:prompt,clip:['1',1]}},
    '3':{class_type:'CLIPTextEncode',inputs:{text:'blurry, lowres, watermark, text',clip:['1',1]}},
    '4':{class_type:'EmptyLatentImage',inputs:{width:768,height:768,batch_size:1}},
    '5':{class_type:'KSampler',inputs:{model:['1',0],positive:['2',0],negative:['3',0],latent_image:['4',0],seed:semilla,steps:20,cfg:6,sampler_name:'euler',scheduler:'normal',denoise:1}},
    '6':{class_type:'VAEDecode',inputs:{samples:['5',0],vae:['1',2]}},
    '7':{class_type:'SaveImage',inputs:{images:['6',0],filename_prefix:'mar_de_vidrio'}}
  };
  const r=await (await mdvImageRequest(base+'/prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:flujo,client_id:'mar-de-vidrio'})},signal)).json();
  if(!r.prompt_id) throw Error('ComfyUI no aceptó el encargo');
  for(;;){
    await mdvImagenEspera(1500,signal);
    const h=(await (await mdvImageRequest(base+'/history/'+encodeURIComponent(r.prompt_id),{},signal)).json())[r.prompt_id];
    if(!h) continue;
    if(h.status?.status_str==='error') throw Error('ComfyUI comunicó un fallo');
    const img=Object.values(h.outputs||{}).flatMap(o=>o.images||[])[0];
    if(!img) continue;
    const q=new URLSearchParams({filename:img.filename,subfolder:img.subfolder||'',type:img.type||'output'});
    return (await mdvImageRequest(base+'/view?'+q,{},signal)).blob();
  }
}
async function mdvForgeImagen(prompt,base,modelo,signal){
  const cuerpo={prompt,negative_prompt:'blurry, lowres, watermark, text',width:768,height:768,steps:20,cfg_scale:6};
  if(modelo) cuerpo.override_settings={sd_model_checkpoint:modelo};
  const d=await (await mdvImageRequest(base+'/sdapi/v1/txt2img',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(cuerpo)},signal)).json();
  if(!d.images?.[0]) throw Error('Forge no devolvió imagen');
  return mdvB64ABlob(d.images[0],'image/png');
}
async function mdvOpenAILocalImagen(prompt,base,modelo,signal){
  const cuerpo={prompt,n:1,size:'768x768',response_format:'b64_json'};
  if(modelo) cuerpo.model=modelo;
  const d=await (await mdvImageRequest(base+'/v1/images/generations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(cuerpo)},signal)).json();
  const x=d?.data?.[0];
  if(x?.b64_json) return mdvB64ABlob(x.b64_json,'image/png');
  if(x?.url) return (await mdvImageRequest(new URL(x.url,base).href,{},signal)).blob();
  throw Error('El servidor local no devolvió imagen');
}
/* Pintor de la casa: no es una IA. Pinta una composición a partir de las palabras de la
   descripción (colores, luz, formas y estilo), siempre igual para el mismo texto. */
const MDV_PINTOR_PALETAS = [
  [/mar|océano|oceano|agua|playa|lluvia|azul|sea|ocean|water/i, ['#0b3c5d','#1d70a2','#6fb7d6','#e3f4f9']],
  [/fuego|sol|atardecer|desierto|rojo|naranja|fire|sunset|desert/i, ['#3d0c02','#b3361b','#f08a24','#ffd27a']],
  [/bosque|árbol|arbol|selva|verde|jardín|jardin|forest|tree|green/i, ['#0f2e1d','#2f6b3a','#7fb069','#e6f2c2']],
  [/noche|estrella|luna|espacio|cosmos|night|star|moon|space/i, ['#05060f','#1b1f4b','#5b4fa8','#d8d4ff']],
  [/nieve|hielo|invierno|blanco|snow|ice|winter/i, ['#5c7a99','#a9c4dc','#e8f1f8','#ffffff']],
  [/oro|dorado|tesoro|rey|reina|gold|king|queen/i, ['#2b1d05','#7a5410','#d4a017','#fff1b8']],
  [/flor|amor|rosa|corazón|corazon|flower|love|pink/i, ['#3b0d2a','#a3245e','#f06fa0','#ffe0ec']]
];
function mdvPintorHash(t){ let h=2166136261; for(const c of String(t)) h=Math.imul(h^c.charCodeAt(0),16777619); return h>>>0; }
async function mdvPintorCasa(prompt){
  const texto=String(prompt||'');
  let azar=mdvPintorHash(texto)||1; const r=()=>((azar=Math.imul(azar^(azar>>>15),2246822507)+0x6d2b79f5>>>0)/4294967296);
  const pal=(MDV_PINTOR_PALETAS.find(([re])=>re.test(texto))||[null,['#141a2e','#2c3e74','#d76d77','#ffaf7b']])[1];
  const S=768, c=document.createElement('canvas'); c.width=c.height=S; const g=c.getContext('2d');
  const cielo=g.createLinearGradient(0,0,0,S); cielo.addColorStop(0,pal[0]); cielo.addColorStop(.62,pal[1]); cielo.addColorStop(1,pal[2]);
  g.fillStyle=cielo; g.fillRect(0,0,S,S);
  const luz=g.createRadialGradient(S*(.2+.6*r()),S*(.15+.25*r()),4,S*.5,S*.3,S*.6); luz.addColorStop(0,pal[3]+'cc'); luz.addColorStop(1,pal[3]+'00');
  g.fillStyle=luz; g.fillRect(0,0,S,S);
  for(let capa=0;capa<4;capa++){ /* horizontes en capas */
    g.beginPath(); const base=S*(.55+capa*.11); g.moveTo(0,S);
    for(let x=0;x<=S;x+=16) g.lineTo(x,base-Math.sin(x/(60+80*r())+capa*2+r())*(20+40*r())-r()*12);
    g.lineTo(S,S); g.closePath(); g.globalAlpha=.55+capa*.12; g.fillStyle=capa%2?pal[0]:pal[1]; g.fill();
  }
  g.globalAlpha=1;
  const estilo=texto.toLowerCase();
  if(/pixel/.test(estilo)){ const p=document.createElement('canvas'); p.width=p.height=96; const pg=p.getContext('2d'); pg.drawImage(c,0,0,96,96); g.imageSmoothingEnabled=false; g.clearRect(0,0,S,S); g.drawImage(p,0,0,S,S); }
  if(/stained glass|vidriera/.test(estilo)){ g.strokeStyle='#111'; g.lineWidth=5; for(let i=0;i<26;i++){ g.beginPath(); g.moveTo(r()*S,r()*S); g.lineTo(r()*S,r()*S); g.stroke(); } }
  if(/watercolor|acuarela|pastel/.test(estilo)){ for(let i=0;i<70;i++){ g.globalAlpha=.06; g.fillStyle=pal[Math.floor(r()*4)]; g.beginPath(); g.arc(r()*S,r()*S,30+r()*120,0,7); g.fill(); } g.globalAlpha=1; }
  if(/black and white/.test(estilo)){ g.globalCompositeOperation='saturation'; g.fillStyle='#000'; g.fillRect(0,0,S,S); g.globalCompositeOperation='source-over'; }
  return await new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('No se pudo pintar')),'image/png'));
}
/* El tercer argumento se mantiene por compatibilidad con quien la llama; ya no hay claves de fuera. */
async function mdvPedirImagenDesdeAjustes(prompt,ajustes,_clave,signal){
  const a=ajustes||mdvLeerAjustesImagen();
  const base=mdvUrlLocal(a.url||mdvImagenMotor(a.proveedor).url);
  if(a.proveedor!=='casa' && !base) throw Error('Los motores de imagen de la casa solo hablan con este equipo (127.0.0.1)');
  if(a.proveedor==='comfyui') return mdvComfyImagen(prompt,base,a.modelo,signal);
  if(a.proveedor==='forge') return mdvForgeImagen(prompt,base,a.modelo,signal);
  if(a.proveedor==='openai-local') return mdvOpenAILocalImagen(prompt,base,a.modelo,signal);
  signal?.throwIfAborted();
  return mdvPintorCasa(prompt);
}




















async function vozBlobMP3(texto, voz, rate){
  if(typeof mdvPerfilActivo === 'function' && mdvPerfilActivo()) return audioBufferToWavBlob(await vozBuffer(texto, voz, rate));
  const buf = await vozBuffer(texto, voz, rate);
  /* Sin internet puede no estar el conversor MP3: para escuchar sirve el WAV. */
  try{ return await audioBufferAMp3(buf); }catch(e){ return audioBufferToWavBlob(buf); }
}
async function vozBlobWav(texto, voz, rate){
  return audioBufferToWavBlob(await vozBuffer(texto, voz, rate));
}
/* Un solo camino de voz para toda la app: el panel "Generar WAV" del estudio usa
   EXACTAMENTE estos motores, en este orden. Antes cada uno tenia su
   cadena y por eso sonaban distinto. */

/* ============================================================================
   MOTOR DE VOZ LOCAL (MMS-TTS español) DENTRO DE UN WEB WORKER
   - El texto no sale del equipo: nada se envia a ningun servicio.
   - La inferencia va en un worker, asi que la pagina NO se congela mientras narra
     (era el problema: con la CPU ocupada la app dejaba de responder).
   - La primera vez descarga el modelo (~50 MB) y queda en cache: despues,
     sin internet.
   ========================================================================== */
const MDV_LOCAL_PARALELO = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 3) - 1));
const MDV_LOCAL_PRESO = 300;   // segundos maximos por frase antes de rendirse
let MDV_WORKER = null;
let MDV_WORKER_LISTO = null;
let MDV_WORKER_ID = 0;
const MDV_WORKER_ESPERAS = new Map();

function mdvCrearWorker(){
  if(MDV_WORKER) return MDV_WORKER;
  const codigo = `
    let synth = null, listo = false, cola = [];
    const enviar = m => self.postMessage(m);
    async function cargar(){
      if(listo) return;
      const T = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2');
      T.env.allowLocalModels = false;
      let device = 'wasm';
      try{ if(self.navigator.gpu && await self.navigator.gpu.requestAdapter()) device = 'webgpu'; }catch(e){}
      synth = await T.pipeline('text-to-speech', 'Xenova/mms-tts-spa', {dtype:'q8', device:device});
      listo = true;
      enviar({tipo:'listo', device:device});
      while(cola.length){ const j = cola.shift(); await hablar(j); }
    }
    async function hablar(j){
      try{
        const r = await synth(j.texto);
        const a = r.audio || r, sr = r.sampling_rate || 16000;
        enviar({tipo:'audio', id:j.id, sr:sr, audio:a.buffer}, [a.buffer]);
      }catch(e){ enviar({tipo:'error', id:j.id, error:String((e && e.message) || e)}); }
    }
    self.onmessage = ev => {
      const m = ev.data;
      if(m.tipo === 'init'){ cargar().catch(e => enviar({tipo:'error', id:m.id, error:String((e && e.message) || e)})); }
      else if(m.tipo === 'habla'){ if(listo) hablar(m); else cola.push(m); }
    };
  `;
  try{
    MDV_WORKER = new Worker(URL.createObjectURL(new Blob([codigo], {type:'text/javascript'})));
  }catch(e){ throw new Error('no se pudo crear el worker de voz: ' + (e && e.message)); }
  MDV_WORKER_LISTO = new Promise((resolve, reject) => {
    const espera=typeof localNet!=='undefined'?Number(localNet.firstMs)||0:0; const t=espera>0?setTimeout(() => reject(new Error('el worker de voz no arrancó dentro del tiempo configurado')),espera):null;
    MDV_WORKER.onmessage = ev => {
      const m = ev.data;
      if(m.tipo === 'listo'){ if(t)clearTimeout(t); resolve(m.device); }
      else if(m.tipo === 'error' && !m.id){ if(t)clearTimeout(t); reject(new Error(m.error)); }
      else if(m.tipo === 'audio'){
        const w = MDV_WORKER_ESPERAS.get(m.id);
        if(w){ MDV_WORKER_ESPERAS.delete(m.id); w.resolve({audio:new Float32Array(m.audio), sr:m.sr}); }
      }
      else if(m.tipo === 'error' && m.id){
        const w = MDV_WORKER_ESPERAS.get(m.id);
        if(w){ MDV_WORKER_ESPERAS.delete(m.id); w.reject(new Error(m.error)); }
      }
    };
    MDV_WORKER.onerror = e => { clearTimeout(t); reject(new Error('worker de voz: ' + ((e && e.message) || 'error'))); };
  });
  /* Si la carga falla (sin internet), se puede volver a intentar sin recargar la página. */
  MDV_WORKER_LISTO.catch(() => { try{ MDV_WORKER.terminate(); }catch(_){} MDV_WORKER = null; });
  MDV_WORKER.postMessage({tipo:'init'});
  return MDV_WORKER;
}
function mdvPcmAWav(a, sr){
  const n = a.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const wr = (o, st) => { for(let i = 0; i < st.length; i++) v.setUint8(o + i, st.charCodeAt(i)); };
  wr(0,'RIFF'); v.setUint32(4, 36 + n*2, true); wr(8,'WAVE'); wr(12,'fmt ');
  v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true);
  v.setUint32(24,sr,true); v.setUint32(28,sr*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true);
  wr(36,'data'); v.setUint32(40, n*2, true);
  for(let i = 0; i < n; i++){ const s = Math.max(-1, Math.min(1, a[i])); v.setInt16(44 + i*2, s < 0 ? s*32768 : s*32767, true); }
  return new Blob([buf], {type:'audio/wav'});
}
async function mdvVozLocalWav(texto, signal, onProg){
  const limpio = String(texto || '').trim();
  if(!limpio) throw new Error('sin texto que narrar');
  const trozos = ttsChunks(limpio, 220);
  const worker = mdvCrearWorker();
  if(onProg) onProg('Motor local: cargando el modelo (solo la primera vez, ~50 MB)');
  const device = await MDV_WORKER_LISTO;
  if(onProg) onProg('Motor local listo (' + device + ')');
  const partes = new Array(trozos.length);
  let hechos = 0, siguiente = 0;
  const t0 = Date.now();
  const latido = setInterval(() => {
    try{ onProg && onProg('Motor local: ' + hechos + '/' + trozos.length + ' frases · ' + Math.round((Date.now() - t0)/1000) + ' s'); }catch(e){}
  }, 2000);
  async function hablarTrozo(i){
    const id = ++MDV_WORKER_ID;
    const p = new Promise((resolve, reject) => {
      MDV_WORKER_ESPERAS.set(id, {resolve, reject});
      const t = setTimeout(() => { MDV_WORKER_ESPERAS.delete(id); reject(new Error('la frase tardó más de ' + MDV_LOCAL_PRESO + ' s')); }, MDV_LOCAL_PRESO * 1000);
      MDV_WORKER_ESPERAS.set(id, {resolve: v => { clearTimeout(t); resolve(v); }, reject: e => { clearTimeout(t); reject(e); }});
    });
    worker.postMessage({tipo:'habla', id:id, texto:trozos[i]});
    const r = await p;
    partes[i] = r;
    hechos++;
    try{ onProg && onProg('Motor local: ' + hechos + '/' + trozos.length + ' frases listas'); }catch(e){}
  }
  try{
    await Promise.all(Array.from({length: Math.min(MDV_LOCAL_PARALELO, trozos.length)}, () => (async () => {
      while(true){
        const i = siguiente++;
        if(i >= trozos.length) return;
        if(signal) signal.throwIfAborted();
        await hablarTrozo(i);
      }
    })()));
  }finally{ clearInterval(latido); }
  const hechas = partes.filter(Boolean);
  if(!hechas.length) throw new Error('el motor local no devolvió audio');
  let total = 0; for(const p of hechas) total += p.audio.length;
  const out = new Float32Array(total);
  let o = 0;
  for(const p of hechas){ out.set(p.audio, o); o += p.audio.length; }
  return mdvPcmAWav(out, hechas[0].sr);
}

/* Un solo camino de voz en toda la app (el estudio usa este) y SOLO local:
   el texto se sintetiza en el equipo y no se envia a ningun sitio. */
let mdvSinRedHasta = 0;
async function mdvVozBlob(texto, voz, rate, signal, onProg){
  const limpio = String(texto || '').trim();
  if(!limpio) throw new Error('sin texto para narrar');
  /* Orden original de la app: primero los motores que usan la voz que elegiste.
     El motor local (MMS) va el ULTIMO, solo si no hay conexion: asi no se pierde
     ninguna capacidad y la voz elegida es la que suena. */
  const motores = [];
  /* Sin red (o si hace poco fallaron todos) no se pierde tiempo con los de internet. */
  if(globalThis.navigator?.onLine === false || Date.now() < mdvSinRedHasta) motores.length = 0;
  const online = motores.length;
  /* MMS local primero y automática: se descarga sola una vez y después habla sin internet. */
  if(typeof mdvVozLocalWav === 'function') motores.push({n:'Local', f:async () => { const w = await mdvVozLocalWav(limpio, signal, onProg); try{ localStorage.setItem('mdv_voz_local_ok', '1'); }catch(_){} return w; }});
  if(typeof mdvVozCasaWav === 'function') motores.push({n:'Casa', f:() => mdvVozCasaWav(limpio)});
  const fallos = [];
  for(let i = 0; i < motores.length; i++){
    if(signal) signal.throwIfAborted();
    try{
      if(onProg) onProg('Voz: ' + motores[i].n + (i ? ' (alternativa)' : ''));
      const blob = await motores[i].f();
      if(blob && blob.size){ if(i >= online && online) mdvSinRedHasta = Date.now() + 120000; return blob; }
      throw new Error('audio vacío');
    }catch(e){
      if(e && e.name === 'AbortError') throw e;
      const msg = (e && e.message) || 'no respondió';
      fallos.push(motores[i].n + ': ' + msg);
      if(onProg) onProg('⚠️ ' + motores[i].n + ': ' + msg);
    }
  }
  throw new Error(fallos.join(' · ') || 'ningún motor de voz respondió');
}
/* Wifi puesto pero sin internet: las voces de fuera pueden tardar minutos en rendirse.
   Pasado el tope se cortan, habla la casa y no se vuelve a probar en 2 minutos. */
async function mdvConTope(hacer, texto){
  const ctl = new AbortController(); let reloj;
  const tope = new Promise((_, no) => { reloj = setTimeout(() => { mdvSinRedHasta = Date.now() + 120000; ctl.abort(); no(new Error('la voz de internet no responde')); }, 7000 + String(texto || '').length * 15); });
  try{ return await Promise.race([hacer(ctl.signal), tope]); }finally{ clearTimeout(reloj); }
}
async function vozBufferBloque(texto, voz, rate){
  /* Primero las voces por internet; la local, como último recurso. Antes esto se llamaba a sí
     mismo (vozBuffer → vozBufferBloque → vozBuffer) y sin internet no terminaba nunca bien. */
  if(globalThis.navigator?.onLine !== false && typeof vozBufferFiable === 'function'){
    if(Date.now() >= mdvSinRedHasta){
      try{ const b = await mdvConTope(s => vozBufferFiable(texto, voz, rate, 'Voz', s), texto); globalThis._mdvUltimoMotorVoz = 'internet'; return b; }catch(e){}
    }
  }
  if(typeof globalThis.mdvVozMmsAuto === 'function'){ const b = await globalThis.mdvVozMmsAuto(texto); if(b) return b; }
  globalThis._mdvUltimoMotorVoz = 'eSpeak';
  return await decodificarBlob(await mdvVozCasaWav(texto));
}
/* Orden de chat «descarga la voz»: se baja una vez con internet y luego habla sin él. */
async function mdvChatVozLocal(raw){
  if(!/^\s*(?:descarga|instala|prepara)(?:me)?\s+(?:la\s+)?voz(?:\s+local|\s+sin\s+internet)?[\s.!]*$/i.test(String(raw || ''))) return false;
  const decir = t => { appendMsg('assistant', t, {modelName:'Voz local'}); saveCurrentChat(); };
  try{
    showProg('🔊 Voz local');
    const wav = await mdvVozLocalWav('La voz local ya está lista.', null, p => updateProg(p, 50, ''));
    localStorage.setItem('mdv_voz_local_ok', '1'); hideProg(); decir('Voz local descargada. «Escuchar» la usará cuando no haya internet.');
    new Audio(URL.createObjectURL(wav)).play().catch(() => {});
  }catch(e){ hideProg(); decir('No pude descargar la voz local: ' + e.message + '. Hace falta internet esta vez.'); }
  return true;
}
/* El panel: primero su camino original; el motor local, ultimo recurso. */
async function vozBuffer(texto, voz, rate){
  /* El texto ENTERO para todos los motores. Antes Edge troceaba bien, pero los de reserva
     (Google, OVH) recibian el texto de una vez y lo recortaban: el WAV salia incompleto. */
  const trozos = ttsChunks(String(texto || ''), 1200);
  const partes = [];
  for(const t of trozos){
    if(!t || !t.trim()) continue;
    partes.push(await vozBufferBloque(t, voz, rate));
  }
  if(!partes.length) throw new Error('No hay texto para narrar');
  if(partes.length === 1) return partes[0];
  return await unirAudioBuffersMono24(partes, 0.25);
}
/* Union en mono 24 kHz. Es una funcion nueva: unirAudioBuffers se deja intacta porque
   la usan otras partes de la app. */
async function unirAudioBuffersMono24(buffers, gap){
  if(!buffers.length) throw new Error('Sin audio para unir');
  gap = gap == null ? 0.3 : gap;
  const SR = 24000;
  const total = buffers.reduce((n, b) => n + b.duration + gap, 0);
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(SR * total)), SR);
  let t = 0;
  for(const b of buffers){
    const src = off.createBufferSource(); src.buffer = b; src.connect(off.destination); src.start(t);
    t += b.duration + gap;
  }
  return await off.startRendering();
}
/* Union en mono 24 kHz escribiendo el WAV directamente, sin renderizar un AudioBuffer
   gigante: antes se creaba el audio entero en memoria y de ahi salia el "navegador
   saturado" en las narraciones largas. */
async function unirAudioWav24(buffers){
  if(!buffers.length) throw new Error('Sin audio para unir');
  const SR = 24000, gap = 0.3, gapN = Math.round(gap * SR);
  let totalN = 0;
  for(const b of buffers) totalN += Math.max(1, Math.ceil(b.duration * SR));
  totalN += gapN * Math.max(0, buffers.length - 1);
  const dataSize = totalN * 2;
  const out = new Uint8Array(44 + dataSize);
  const v = new DataView(out.buffer);
  const wr = (o, st) => { for(let i = 0; i < st.length; i++) v.setUint8(o + i, st.charCodeAt(i)); };
  wr(0,'RIFF'); v.setUint32(4, 36 + dataSize, true); wr(8,'WAVE'); wr(12,'fmt ');
  v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true);
  v.setUint32(24,SR,true); v.setUint32(28,SR*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true);
  wr(36,'data'); v.setUint32(40, dataSize, true);
  let o = 44;
  for(let k = 0; k < buffers.length; k++){
    const b = buffers[k];
    const n = Math.max(1, Math.ceil(b.duration * SR));
    const off = new OfflineAudioContext(1, n, SR);
    const src = off.createBufferSource(); src.buffer = b; src.connect(off.destination); src.start(0);
    const r = await off.startRendering();
    const ch = r.getChannelData(0);
    for(let i = 0; i < ch.length; i++){
      const s = Math.max(-1, Math.min(1, ch[i]));
      v.setInt16(o + i*2, s < 0 ? s * 32768 : s * 32767, true);
    }
    o += n * 2;
    if(k < buffers.length - 1) o += gapN * 2;   // el hueco ya esta a cero
  }
  return new Blob([out], {type:'audio/wav'});
}
/* Un buffer a mono 24 kHz: se guarda asi en vez del original a 48 kHz estereo (4x menos RAM). */
async function mdvMono24(buf){
  const n = Math.max(1, Math.ceil(buf.duration * 24000));
  const off = new OfflineAudioContext(1, n, 24000);
  const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start(0);
  return await off.startRendering();
}
async function decodificarBlob(blob){
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  try{ return await ac.decodeAudioData(await blob.arrayBuffer()); }
  finally{ try{ ac.close(); }catch(_){}}
}


function mdvVozClave(texto, voz, rate){
  const s = (voz || '') + '|' + (rate || '') + '|' + texto;
  let h = 5381;
  for(let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return 'voz_' + h.toString(36);
}
async function mdvVozGuarda(buf, clave, etiqueta){
  try{
    const wav = audioBufferToWavBlob(buf);
    const it = {uid: clave, t: Date.now(), blob: wav, kind: 'audio', nombre: clave + '_' + String(etiqueta || 'voz').replace(/[^\w.\-]+/g, '_').slice(-40) + '.wav', url: URL.createObjectURL(wav), temporal: false};
    await galIdbPut(it);
    if(!galeriaItems.some(g => g.uid === clave)){ galeriaItems.push(it); try{ renderEstudio(); }catch(_){ } }
  }catch(_){ }
}
async function mdvVozLocal(clave, signal){
  try{
    let it = galeriaItems.find(g => g.uid === clave) || null;
    if(!it){ const todos = await galIdbAll(); it = (todos || []).find(g => g.uid === clave) || null; }
    if(!it || !(it.blob instanceof Blob) || !it.blob.size) return null;
    signal?.throwIfAborted();
    const buf = await decodificarBlob(it.blob);
    return (buf && buf.duration > 0.4) ? buf : null;
  }catch(_){ return null; }
}


async function unirAudioBuffers(buffers, gap){
  if(!buffers.length) throw new Error('Sin audio para unir');
  gap = gap == null ? 0.35 : gap;
  const SR = Math.max(...buffers.map(b => b.sampleRate || 24000)) || 24000;
  const total = buffers.reduce((n, b) => n + b.duration + gap, 0);
  const off = new OfflineAudioContext(2, Math.max(1, Math.ceil(SR * total)), SR);
  let t = 0;
  for(const b of buffers){
    const src = off.createBufferSource();
    src.buffer = b; src.connect(off.destination); src.start(t);
    t += b.duration + gap;
  }
  return off.startRendering();
}




/* Renderizadores de vídeo (port de TAVARA, marca Mar de Vidrio) */
function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines){maxLines=maxLines||99;const words=String(text).split(' ');let line='',lines=[];for(const w of words){const test=line?line+' '+w:w;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=w;if(lines.length>=maxLines)break}else line=test}if(line&&lines.length<maxLines)lines.push(line);lines.forEach((l,i)=>ctx.fillText(l,x,y+i*lineHeight))}







/* Equipo real: lo da el lanzador (/api/equipo); sin él, lo que declare el navegador. */
let mdvEquipoDatos = null;
async function mdvEquipo(){
  if(mdvEquipoDatos) return mdvEquipoDatos;
  try{
    if(location.protocol.startsWith('http')){
      const r = await fetch('/api/equipo', {cache:'no-store'});
      const j = r.ok ? await r.json() : null;
      if(j && j.ramGB) return (mdvEquipoDatos = j);
    }
  }catch(_){}
  const hilos = Number(navigator.hardwareConcurrency) || 2;
  return {ramGB:Number(navigator.deviceMemory)||0, hilos, nucleos:hilos, libreGB:null};
}
mdvEquipo().catch(()=>{});
/* Hilos para un modelo local: los núcleos reales, dejando siempre uno libre para el equipo. */
function mdvHilosLocales(){
  const e = mdvEquipoDatos, hilos = e?.hilos || Number(globalThis.navigator?.hardwareConcurrency) || 0;
  return hilos >= 3 ? Math.max(1, Math.min(e?.nucleos || hilos, hilos - 1)) : 0;
}

/* Peticiones */
function buildRequest(m, messages, maxTokens){
  if(m.type === 'gemini' || m.id === 'minimax' || m.engine === 'minimax'){
    const mismatch = keyProviderMismatch(m);
    if(mismatch) throw new Error(mismatch);
    m = {...m, url:providerRequestUrl(m)};
  }
  if(m.id==='cloudflare'){
    if(!/^[a-f0-9]{32}$/i.test(m.account||''))throw Error('Introduce el ID de cuenta de Cloudflare de 32 caracteres.');
    if(!m.key?.trim())throw Error('Introduce el token de Workers AI.');
    m={...m,url:'https://api.cloudflare.com/client/v4/accounts/'+m.account+'/ai/v1/chat/completions'};
  }
  /* Imágenes multimodal: Ollama usa .images, Gemini/OpenAI/Anthropic usan _visionB64 */
  if(m.type!=='ollama') messages = messages.map(x => { if(!x.images) return x; const {images, ...rest} = x; return rest; });
  if(m.type==='ollama'){
    const systems=messages.filter(x=>x.role==='system');
    if(systems.length>1) messages=[{role:'system',content:systems.map(x=>String(x.content||'')).join('\n\n')},...messages.filter(x=>x.role!=='system')];
    const options = {};
    if(Number(maxTokens)>0) options.num_predict=Math.max(1,Math.round(Number(maxTokens)));
    const ctx = typeof mdvEffectiveLocalContext==='function' ? mdvEffectiveLocalContext(m) : numCtxOf(m);
    if(ctx) options.num_ctx = ctx;
    let propio = false;
    try{ propio = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])[:\/]/.test(m.url); }catch(_){}
    const hilos = propio && typeof mdvHilosLocales==='function' ? mdvHilosLocales() : 0;
    if(hilos) options.num_thread = hilos;
    return {url:m.url, headers:{'Content-Type':'application/json'},
      body:{model:m.model, messages, stream:false, think:false, options}};
  }
  if(m.type==='gemini'){
    let url = m.url.replace(/\/+$/,'');
    if(!/:generateContent$/.test(url)) url += '/' + m.model + ':generateContent';
    const headers = {'Content-Type':'application/json'};
    if(m.key) headers['x-goog-api-key'] = m.key;
    const contents = [], instructions = [];
    for(const x of messages){
      if(x.role==='system'){instructions.push(String(x.content||''));continue;}
      const role = x.role==='assistant' ? 'model' : 'user';
      const text=String(x.content||'');
      const parts = [{text}];
      /* Multimodal: si el mensaje lleva imagen, meterla como inline_data */
      if(x._visionB64 && x._visionMime) parts.push({inline_data:{mime_type:x._visionMime, data:x._visionB64}});
      const last = contents[contents.length-1];
      // Gemini agrupa intervenciones del mismo rol: preservar la frontera textual.
      if(last && last.role===role){ parts[0].text = '\n\n' + parts[0].text; last.parts.push(...parts); }
      else contents.push({role, parts});
    }
    const body={contents};
    if(Number(maxTokens)>0)body.generationConfig={maxOutputTokens:Math.max(1,Math.round(Number(maxTokens)))};
    if(instructions.length)body.systemInstruction={parts:[{text:instructions.join('\n\n')}]};
    return {url, headers, body};
  }
  if(m.type==='anthropic'){
    // Claude (API de Anthropic): las instrucciones van aparte y los turnos deben alternar usuario/asistente.
    const system=messages.filter(x=>x.role==='system').map(x=>String(x.content||'')).join('\n\n');
    const turnos=[];
    for(const x of messages){
      if(x.role==='system')continue;
      const role=x.role==='assistant'?'assistant':'user', text=String(x.content||'');
      /* Multimodal: Anthropic usa content como array de bloques */
      if(x._visionB64 && x._visionMime && role==='user'){
        const content=[{type:'text',text},{type:'image',source:{type:'base64',media_type:x._visionMime,data:x._visionB64}}];
        const last=turnos[turnos.length-1];
        if(last&&last.role===role&&Array.isArray(last.content))last.content.push(...content);
        else turnos.push({role,content});
        continue;
      }
      const last=turnos[turnos.length-1];
      if(last&&last.role===role){
        if(Array.isArray(last.content))last.content.push({type:'text',text});
        else last.content+='\n\n'+text;
      } else turnos.push({role,content:text});
    }
    if(!turnos.length||turnos[0].role!=='user')turnos.unshift({role:'user',content:'Continúa.'});
    const headers={'Content-Type':'application/json','anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'};
    if(m.key)headers['x-api-key']=m.key;
    const body={model:m.model||'claude-sonnet-5-5',max_tokens:Number(maxTokens)>0?Math.max(1,Math.round(Number(maxTokens))):8192,messages:turnos};
    if(system)body.system=system;
    return {url:m.url, headers, body};
  }
  const headers = {'Content-Type':'application/json'};
  if(m.key) headers['Authorization'] = 'Bearer ' + m.key;
  /* Multimodal: convertir _visionB64 a formato OpenAI content parts */
  const oaiMsgs = messages.map(x => {
    if(!x._visionB64 || !x._visionMime) return x;
    const {_visionB64, _visionMime, ...rest} = x;
    return {...rest, content:[
      {type:'text', text:String(x.content||'')},
      {type:'image_url', image_url:{url:'data:'+_visionMime+';base64,'+_visionB64}}
    ]};
  });
  const body={model:m.model || 'default', messages:oaiMsgs};
  // Los modelos nuevos de OpenAI exigen max_completion_tokens en lugar de max_tokens.
  if(Number(maxTokens)>0){ if(/^https:\/\/api\.openai\.com\//i.test(String(m.url||''))) body.max_completion_tokens=Math.max(1,Math.round(Number(maxTokens))); else body.max_tokens=Math.max(1,Math.round(Number(maxTokens))); }
  return {url:m.url, headers, body};
}

async function chromeChat(msgs, signal){
  const lm = window.LanguageModel || (window.ai && window.ai.languageModel);
  if(!lm) throw new Error('Chrome IA no disponible (necesita Chrome reciente + GPU).');
  let av = 'unknown';
  try{ av = await lm.availability(); }catch(_){}
  if(av==='unavailable') throw new Error('IA integrada no disponible en este hardware.');
  signal?.throwIfAborted();
  const s = await lm.create(signal ? {signal} : {});
  try{
    const prompt = msgs.map(x=>(x.role==='assistant'?'Asistente: ':'Usuario: ')+x.content).join('\n') + '\nAsistente:';
    return await s.prompt(prompt, signal ? {signal} : {});
  }finally{ try{ s.destroy(); }catch(_){}}
}

/* ===== WebLLM: motor dentro del navegador (experimental, requiere WebGPU) ===== */
let webllmMod = null, webllmEngine = null, webllmModelo = '';
async function webllmModulo(){
  if(webllmMod) return webllmMod;
  await ensureNet('el motor WebLLM');
  print('Descargando el motor WebLLM… (solo la primera vez)', 'dim');
  webllmMod = await import('https://esm.run/@mlc-ai/web-llm');
  return webllmMod;
}
async function webllmEnginePara(modelo, onProgress){
  if(webllmEngine && webllmModelo === modelo) return webllmEngine;
  if(webllmEngine && webllmModelo !== modelo){ try{ webllmEngine.unload(); }catch(_){} webllmEngine = null; }
  const mod = await webllmModulo();
  let lastP = 0;
  webllmEngine = await mod.CreateMLCEngine(modelo, {
    initProgressCallback: (p) => {
      const pct = Math.round((p.progress || 0) * 100);
      if(onProgress) onProgress(pct, p.text || '');
      if(pct - lastP >= 10){ lastP = pct; print('WebLLM: ' + pct + '% · ' + String(p.text || '').slice(0, 70), 'dim'); }
    }
  });
  webllmModelo = modelo;
  return webllmEngine;
}
async function webllmChat(m, msgs, maxTokens, signal){
  if(!navigator.gpu) throw new Error('Este navegador o PC no tiene WebGPU: el motor del navegador no está disponible.');
  toast('WebLLM: cargando ' + m.model + ' (la primera vez descarga el modelo)…');
  const engine = await webllmEnginePara(m.model, null);
  signal?.throwIfAborted();
  const interrupt = () => { try { engine.interruptGenerate(); } catch (_) {} };
  signal?.addEventListener('abort',interrupt,{once:true});
  let j;
  try {
    const req={messages:msgs,stream:false};if(Number(maxTokens)>0)req.max_tokens=Math.max(1,Math.round(Number(maxTokens)));
    j = await engine.chat.completions.create(req);
    signal?.throwIfAborted();
  } finally { signal?.removeEventListener('abort',interrupt); }
  mdvFinishReason(m, j);
  const txt = String((j.choices?.[0]?.message?.content) || '').trim();
  if(!txt) throw new Error('Respuesta vacía de WebLLM');
  return txt;
}

function refreshModelUI(){
  saveModels(); updateChip();
  if(!$('#engineModal').hidden){ renderEngineList(); renderEngineDetail(); }
}
async function testConnection(m){
  if(m.type==='chrome'){
    m._st='busy'; refreshModelUI();
    print('== ' + m.name + ' ==');
    try{
      const r = await chromeChat([{role:'user', content:'Di OK'}]);
      m._st='ok';
      print('[OK] disponible', 'ok');
      print(r.slice(0,200), 'dim');
    }catch(e){
      m._st='fail';
      print('[NO DISPONIBLE] ' + e.message, 'err');
    }
    refreshModelUI();
    return;
  }
  if(m.type==='cascade'){
    m._st='busy'; refreshModelUI();
    print('== ' + m.name + ' ==');
    const t0 = performance.now();
    try{
      const txt = await cascadeChat([{role:'user', content:'Di OK'}], 16);
      const ms = (performance.now()-t0).toFixed(0);
      m._st='ok';
      print('[OK] ' + ms + ' ms · responde ' + cascadeLastProvider, 'ok');
      print(txt.slice(0,200), 'dim');
    }catch(e){
      m._st='fail';
      print('[SIN RESPUESTA] ' + e.message, 'err');
    }
    refreshModelUI();
    return;
  }
  if(!m.url){ toast('Pon la URL primero'); return; }
  m._st = 'busy'; refreshModelUI();
  print('== ' + m.name + ' ==');
  const t0 = performance.now();
  try{
    const r = buildRequest(m, [{role:'user', content:'Di OK'}], 10);
    const res = await fetch(r.url, {method:'POST', headers:r.headers, body:JSON.stringify(r.body)});
    const ms = (performance.now()-t0).toFixed(0);
    const txt = await res.text();
    if(res.ok){
      m._st='ok';
      print('[OK] HTTP ' + res.status + ' (' + ms + ' ms)', 'ok');
      print(txt.slice(0,200), 'dim');
    }else{
      m._st='warn';
      print('[HTTP ' + res.status + '] ' + txt.slice(0,200), 'err');
    }
  }catch(e){
    m._st='fail';
    print('[ERROR] ' + e.message, 'err');
    print('CORS o red: revisa que el servidor local esté encendido.', 'dim');
  }
  refreshModelUI();
}
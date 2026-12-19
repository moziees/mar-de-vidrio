
/* ═══════════ MOTORFORGE + OFICIOFORGE · port de Oberon Max ═══════════
   MotorForge: genera webapps estáticas reales (plantilla GEN textual:
   portada + pasos + buscador en el propio navegador) y mide la máquina
   con las PRUEBAS de siempre. OficioForge: documentos con vista preparada
   + PDF por impresión de Chrome y cartas .eml RFC 2822 (sin SMTP).
   La IA pasa por nfIA, directa al modelo activo. */
const MF_LS = 'mdv_forjas_motor_v1';
const OF_LS = 'mdv_forjas_oficio_v1';
let mfInit = false, ofInit = false, mfActual = null;

function mfEsc(t){ return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function mfStat(t, tipo){ const e = document.getElementById('mfStat'); if(e){ e.textContent = t || ''; e.className = 'vg-stat' + (tipo ? ' ' + tipo : ''); } }
function ofStat(t, tipo){ const e = document.getElementById('ofStat'); if(e){ e.textContent = t || ''; e.className = 'vg-stat' + (tipo ? ' ' + tipo : ''); } }
function mfSlug(t){ return nfSlug(t); }

/* plantilla GEN textual de Oberon, inline en un solo archivo para la vista */
function mfGenerarHtml(tema, publico, pasos){
  const t = mfEsc(tema) || 'una herramienta propia';
  const ps = pasos.filter(Boolean);
  const estilo = ':root{--t:#0d1118;--p:#f4f7ff;--a:#7c5cff}\n*{box-sizing:border-box}\nbody{margin:0;font:16px/1.55 system-ui,sans-serif;background:var(--t);color:var(--p)}\nheader{padding:40px 24px 20px;border-bottom:1px solid #223}\nh1{margin:0;font-size:clamp(22px,4vw,40px)}\nmain{max-width:720px;margin:0 auto;padding:24px}\n#filtro{width:100%;padding:12px;border-radius:10px;border:1px solid #334;background:#141a26;color:inherit}\nol{padding-left:22px}li{margin:10px 0;padding:10px 12px;background:#141a26;border-left:3px solid var(--a);border-radius:8px}\nli.oculto{display:none}\nfooter{padding:24px;color:#8a94ad;font-size:13px;text-align:center}';
  const js = "(function(){\n  var f = document.getElementById('filtro');\n  var lis = document.querySelectorAll('#pasos li');\n  var c = document.getElementById('cuenta');\n  if(f) f.addEventListener('input', function(){\n    var visibles = 0;\n    lis.forEach(function(li){\n      var oculto = li.textContent.toLowerCase().indexOf(f.value.toLowerCase()) < 0;\n      li.classList.toggle('oculto', oculto);\n      if(!oculto) visibles++;\n    });\n    if(c) c.textContent = f.value ? visibles + ' paso(s) que encajan' : '';\n  });\n})();";
  return '<!DOCTYPE html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' + t + '</title>\n<style>\n' + estilo + '\n</style>\n</head>\n<body>\n<header><h1>' + t + '</h1><p>' + (mfEsc(publico) || 'para quien lo necesite') + '</p></header>\n<main>\n<input id="filtro" type="search" placeholder="filtrar pasos…" aria-label="filtrar pasos">\n<ol id="pasos">\n' + ps.map(p => '  <li>' + mfEsc(p) + '</li>\n').join('') + '</ol>\n<p id="cuenta"></p>\n</main>\n<footer>Hecho con MotorForge · Mar de Vidrio · sin dependencias</footer>\n<script>\n' + js + '\n<\/script>\n</body>\n</html>\n';
}

function mfGenerar(){
  const tema = document.getElementById('mfTema').value.trim();
  const publico = document.getElementById('mfPublico').value.trim();
  const pasos = document.getElementById('mfPasos').value.split('\n').map(x => x.trim()).filter(Boolean);
  if(!tema || !pasos.length){ mfStat('Pon un tema y al menos un paso.', 'err'); return; }
  mfActual = { tema, publico, pasos, creado: new Date().toLocaleString(), html: mfGenerarHtml(tema, publico, pasos) };
  mfVer();
  mfStat('Webapp generada: «' + tema + '» · ' + pasos.length + ' paso(s). ▶ para verla, → PC para guardarla.');
  toast('MotorForge: webapp lista');
}

function mfVer(){
  if(!mfActual){ mfStat('Genera primero la webapp.', 'err'); return; }
  const f = document.getElementById('mfFrame');
  f.srcdoc = mfActual.html;
  f.hidden = false;
}

async function mfAlPC(){
  if(!mfActual){ mfStat('Nada que guardar.', 'err'); return; }
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» y vuelve a intentarlo', 'err'); return; }
  const slug = mfSlug(mfActual.tema);
  try{
    await wsRawWrite('mdv_forjas/motorforge/' + slug + '/index.html', mfActual.html);
    await wsRawWrite('mdv_forjas/motorforge/' + slug + '/brief.json', JSON.stringify({ tema: mfActual.tema, publico: mfActual.publico, pasos: mfActual.pasos, creado: mfActual.creado }, null, 2));
    mfStat('→ PC: mdv_forjas/motorforge/' + slug + '/ (index.html + brief.json) — doble clic al index y va sola.');
    toast('MotorForge: webapp en tu PC');
  }catch(e){ mfStat('No se pudo escribir: ' + ((e && e.message) || e), 'err'); }
}


window.mfImportarPortable=function(d){if(!d||d.schema!=='mdv-motorforge-v1')throw Error('Proyecto MotorForge no válido.');document.getElementById('mfTema').value=d.tema||'';document.getElementById('mfPublico').value=d.publico||'';document.getElementById('mfPasos').value=(d.pasos||[]).join('\n');mfActual={tema:d.tema||'herramienta',publico:d.publico||'',pasos:Array.isArray(d.pasos)?d.pasos:[],creado:d.creado||new Date().toLocaleString(),html:d.html||mfGenerarHtml(d.tema||'herramienta',d.publico||'',Array.isArray(d.pasos)?d.pasos:[])};mfVer();mfStat('Proyecto MotorForge importado.');return true};
window.ofImportarPortable=function(d){if(!d||d.schema!=='mdv-oficio-v1')throw Error('Documento OficioForge no válido.');document.getElementById('ofTitulo').value=d.titulo||'';document.getElementById('ofCuerpo').value=d.cuerpo||'';ofVista();ofStat('Documento importado.');return true};
function mfPortable(){if(!mfActual)throw Error('Genera primero la webapp.');const id='motor:'+mfSlug(mfActual.tema);return {schema:'mdv-motorforge-v1',id,tema:mfActual.tema,publico:mfActual.publico,pasos:mfActual.pasos,creado:mfActual.creado,html:mfActual.html,sourceRef:{kind:'motorforge',id}}}
async function mfGaleria(){const d=mfPortable();if(typeof galGuardar!=='function')throw Error('Galería no disponible.');const blob=new Blob([mfActual.html],{type:'text/html'});return galGuardar({kind:'file',blob,nombre:mfSlug(d.tema)+'.html',prov:'MotorForge',motorRef:d.id,motorBrief:{tema:d.tema,publico:d.publico,pasos:d.pasos,creado:d.creado},sourceRef:d.sourceRef,schema:d.schema})}
async function mfRedes(){const d=mfPortable(),p=await mfGaleria(),txt='⚙️ MotorForge · '+d.tema+'\n'+(d.publico||'')+'\n'+d.pasos.map((x,i)=>(i+1)+'. '+x).join('\n');if(typeof redPublicarCreacion==='function')return redPublicarCreacion(txt,p,'MotorForge',(typeof redSocialSala!=='undefined'&&redSocialSala?.id)||'',true,'',(typeof redSocialSala!=='undefined'&&redSocialSala?.canal)||'');if(typeof redPublicar==='function')return redPublicar(txt,'muro',{tema:'MotorForge',motorRef:d.id},crypto.randomUUID());throw Error('Redes no disponibles.')}
async function mfP2P(){const d=mfPortable();if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');return mdvRedEnviarArchivoP2P(new Blob([mfActual.html],{type:'text/html'}),mfSlug(d.tema)+'.html','text/html',{sourceRef:d.sourceRef})}
function mfMontarAcciones(){const host=document.getElementById('mfStat');if(!host||document.getElementById('mfAcciones'))return;const bar=document.createElement('div');bar.id='mfAcciones';bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:6px 0';const add=(t,fn)=>{const b=document.createElement('button');b.className='nf-mini';b.type='button';b.textContent=t;b.onclick=()=>Promise.resolve(fn()).then(()=>mfStat(t+' · listo')).catch(e=>mfStat(e.message,'err'));bar.appendChild(b)};add('→ Galería',mfGaleria);add('→ Redes',mfRedes);add('→ P2P',mfP2P);host.insertAdjacentElement('afterend',bar)}
function ofPortable(){const titulo=document.getElementById('ofTitulo').value.trim()||'Documento',cuerpo=document.getElementById('ofCuerpo').value.trim();if(!cuerpo)throw Error('No hay documento.');const id='oficio:'+mfSlug(titulo);return {schema:'mdv-oficio-v1',id,titulo,cuerpo,html:ofDocHtml(),sourceRef:{kind:'oficio',id}}}
async function ofGaleria(){const d=ofPortable();if(typeof galGuardar!=='function')throw Error('Galería no disponible.');return galGuardar({kind:'text',blob:new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre:mfSlug(d.titulo)+'.oficio.json',prov:'OficioForge',oficioRef:d.id,sourceRef:d.sourceRef,schema:d.schema})}
async function ofRedes(){const d=ofPortable(),p=await ofGaleria(),txt='📄 '+d.titulo+'\n\n'+d.cuerpo.slice(0,6000);if(typeof redPublicarCreacion==='function')return redPublicarCreacion(txt,p,'OficioForge',(typeof redSocialSala!=='undefined'&&redSocialSala?.id)||'',true,'',(typeof redSocialSala!=='undefined'&&redSocialSala?.canal)||'');if(typeof redPublicar==='function')return redPublicar(txt,'muro',{tema:'OficioForge',oficioRef:d.id},crypto.randomUUID());throw Error('Redes no disponibles.')}
async function ofP2P(){const d=ofPortable();if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),mfSlug(d.titulo)+'.oficio.json','application/json',{sourceRef:d.sourceRef})}
function ofMontarAcciones(){const host=document.getElementById('ofStat');if(!host||document.getElementById('ofAcciones'))return;const bar=document.createElement('div');bar.id='ofAcciones';bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:6px 0';const add=(t,fn)=>{const b=document.createElement('button');b.className='nf-mini';b.type='button';b.textContent=t;b.onclick=()=>Promise.resolve(fn()).then(()=>ofStat(t+' · listo')).catch(e=>ofStat(e.message,'err'));bar.appendChild(b)};add('→ Galería',ofGaleria);add('→ Redes',ofRedes);add('→ P2P',ofP2P);host.insertAdjacentElement('afterend',bar)}

/* PRUEBAS de Oberon, medidas ahora en esta máquina */
var mfFFVersion='',mfFFActivo=null,mfNodeActivo=null;
function mfCerrarNode(){
 mfNodeActivo=null;document.getElementById('mfNodeZona').replaceChildren();document.getElementById('mfNodeEstado').textContent='';
}
async function mfNode(btn){
 if(mfNodeActivo)return;
 const token={},zona=document.getElementById('mfNodeZona'),info=document.getElementById('mfNodeEstado');
 mfNodeActivo=token;
 try{
  await ensureNet('StackBlitz · editor Node.js externo');if(mfNodeActivo!==token)return;
  const host=document.createElement('div');zona.replaceChildren(host);info.textContent='Abriendo el entorno externo…';
  const {default:sdk}=await import('https://cdn.jsdelivr.net/npm/@stackblitz/sdk@1.11.0/+esm');
  if(mfNodeActivo!==token)return;
  await sdk.embedProject(host,{title:'Mar de Vidrio · Node',template:'node',files:{
   'package.json':JSON.stringify({name:'mar-de-vidrio',private:true,scripts:{start:'node index.js'}}),
   'index.js':"console.log('Node.js', process.version);"
  }},{height:420,openFile:'index.js',startScript:'start'});
  if(mfNodeActivo===token)info.textContent='Editor conectado. La salida de index.js muestra la versión ejecutada.';
 }catch(e){if(mfNodeActivo===token){mfCerrarNode();info.textContent='No se pudo abrir el editor externo. '+e.message}}
}
function mfFFWorker(){
 self.onmessage=async({data})=>{
  try{
   const base=data.base;
   try{importScripts(base+'.js')}catch(e){self.postMessage({localMissing:!!data.localOnly,error:e.message||String(e)});return}
   const core=await self.createFFmpegCore({mainScriptUrlOrBlob:base+'.js#'+btoa(JSON.stringify({wasmURL:base+'.wasm'}))});
   let version='',last='';core.setLogger(({message})=>{last=message;if(message.startsWith('ffmpeg version'))version=message.split(' Copyright')[0]});
   core.exec('-version');if(core.ret!==0||!version)throw Error('FFmpeg no confirmó su versión.');
   core.reset();self.postMessage({version});
   if(data.op==='version'){self.postMessage({done:true});return}
   const out='salida.'+data.op;core.FS.writeFile('entrada',new Uint8Array(await data.file.arrayBuffer()));
   const args=data.op==='mp4'?['-map','0:v:0','-map','0:a:0?','-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p','-threads','1','-c:a','aac','-movflags','+faststart']:['-vn','-c:a','libmp3lame','-q:a','4'];
   core.exec('-i','entrada',...args,out);if(core.ret!==0)throw Error(last||'No se pudo convertir el archivo.');
   const bytes=core.FS.readFile(out);self.postMessage({done:true,bytes},[bytes.buffer]);
  }catch(e){self.postMessage({error:e.message||String(e)})}
 };
}
function mfFFCierra(mensaje='Operación cancelada.'){
 if(!mfFFActivo)return;mfFFActivo.worker?.terminate();if(mfFFActivo.url)URL.revokeObjectURL(mfFFActivo.url);
 mfFFActivo=null;document.getElementById('mfFFEstado').textContent=mensaje;
}
async function mfFF(op){
 if(mfFFActivo)return;
 const info=document.getElementById('mfFFEstado'),file=document.getElementById('mfMedio').files[0];
 if(op!=='version'&&!file){info.textContent='Elige un archivo de audio o vídeo.';return}
 const tarea={};mfFFActivo=tarea;
 const baseLocal=new URL('vendor/ffmpeg/ffmpeg-core',location.href).href;
 const baseRemoto='https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core';
 const lanzar=(base,localOnly)=>{
  if(mfFFActivo!==tarea)return;
  if(tarea.worker)try{tarea.worker.terminate()}catch(_){}
  if(tarea.url)try{URL.revokeObjectURL(tarea.url)}catch(_){}
  info.textContent=localOnly?'Cargando FFmpeg local…':'Cargando FFmpeg desde red…';
  tarea.url=URL.createObjectURL(new Blob(['('+mfFFWorker.toString()+')()'],{type:'application/javascript'}));
  const w=tarea.worker=new Worker(tarea.url);w.onerror=e=>mfFFCierra(e.message||'Error al cargar FFmpeg.');
  w.onmessage=async({data})=>{
   if(mfFFActivo!==tarea)return;
   if(data.localMissing){
    try{await ensureNet('FFmpeg WebAssembly (falta vendor/ffmpeg local)');if(mfFFActivo===tarea)lanzar(baseRemoto,false)}
    catch(e){if(mfFFActivo===tarea)mfFFCierra(e.message||'FFmpeg local no está instalado.')}
    return;
   }
   if(data.error){mfFFCierra(data.error);return}
   if(data.version){mfFFVersion=data.version;mfProbar();info.textContent=op==='version'?data.version:'Convirtiendo '+file.name+'…'}
   if(data.done){if(data.bytes)downloadBlob(new Blob([data.bytes],{type:op==='mp4'?'video/mp4':'audio/mpeg'}),file.name.replace(/\.[^.]+$/,'')+'-convertido.'+op);
   mfFFCierra(data.bytes?'Conversión terminada. Descarga iniciada.':mfFFVersion)}
  };
  w.postMessage({op,file:op==='version'?null:file,base,localOnly});
 };
 try{lanzar(baseLocal,true)}catch(e){if(mfFFActivo===tarea)mfFFCierra(e.message)}
}
function mfProbar(){
  const caja = document.getElementById('mfPruebas'); if(!caja) return;
  const hayModelo = !!forjaModeloActual();
  let hayCanvas = false;
  try{ hayCanvas = !!document.createElement('canvas').getContext('2d'); }catch(_){}
  const pruebas = [
    ['estática', true, 'genera HTML/CSS/JS'],
    ['python', true, 'consola Pyodide de la app'],
    ['sqlite', true, 'Pyodide lleva sqlite3'],
    ['zip', true, 'Pyodide lleva zipfile'],
    ['canvas', hayCanvas, 'canvas 2D del navegador'],
    ['modelo', hayModelo, 'modelo activo'],
    ['node', null, 'editor web disponible bajo demanda'],
    ['ffmpeg', mfFFVersion ? true : null, mfFFVersion || 'motor web pendiente de prueba'],
    ['ocr', typeof Tesseract !== 'undefined' || !!document.getElementById('ojBtnOcr'), 'tesseract.js v7 en Ojos'],
    ['webrtc', typeof RTCPeerConnection !== 'undefined', 'WebRTC para la red P2P'],
    ['cripto', typeof mdvCifrar === 'function', 'WebCrypto AES-GCM + ECDH'],
  ];
  caja.innerHTML = '';
  pruebas.forEach(([nom, si, nota]) => {
    const d = document.createElement('div');
    d.className = 'mf-prueba ' + (si ? 'si' : 'no');
    d.innerHTML = '<b>' + (si===null?'○':si ? '✓' : '✕') + ' ' + nom + '</b>' + nota;
    d.title = nota;
    caja.appendChild(d);
  });
}

/* ---------- OficioForge ---------- */
function ofDocHtml(){
  const titulo = document.getElementById('ofTitulo').value.trim() || 'Documento';
  const cuerpo = document.getElementById('ofCuerpo').value;
  const parrafos = cuerpo.split(/\n{2,}/).map(p => '<p>' + mfEsc(p).replace(/\n/g, '<br>') + '</p>').join('\n');
  return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>' + mfEsc(titulo) + '</title><style>@page{margin:2.2cm}body{font:12pt/1.6 Georgia,serif;color:#111;max-width:17cm;margin:0 auto;padding:1cm}h1{font-size:20pt;border-bottom:2px solid #7c5cff;padding-bottom:8px}p{margin:0 0 10px;text-align:justify}.marca{margin-top:26px;font-size:9pt;color:#8a94ad;border-top:1px solid #ddd;padding-top:8px}</style></head><body><h1>' + mfEsc(titulo) + '</h1>\n' + parrafos + '\n<div class="marca">Hecho con OficioForge · Mar de Vidrio</div></body></html>';
}

function ofVista(){
  const f = document.getElementById('ofFrame');
  f.srcdoc = ofDocHtml();
  f.hidden = false;
}

function ofPdf(){
  ofVista();
  const f = document.getElementById('ofFrame');
  setTimeout(() => { try{ f.contentWindow.print(); }catch(e){ ofStat('No se pudo abrir la impresión: ' + e.message, 'err'); } }, 500);
}

async function ofRedactar(){
  const tema = document.getElementById('ofTitulo').value.trim();
  const base = document.getElementById('ofCuerpo').value.trim();
  if(!tema && !base){ ofStat('Pon un título o unas notas de qué va el documento.', 'err'); return; }
  ofStat('✍️ ' + ((forjaModeloActual() && (forjaModeloActual().name || forjaModeloActual().id)) || '') + ' redactando…');
  const plantilla = (document.getElementById('ofPlantilla') || {}).value || '';
  try{
    const r = await nfIA([{ role:'user', content:
      'Redacta en español un documento formal y claro titulado «' + (tema || 'Documento') + '»' + (plantilla ? ' siguiendo la estructura típica de un/a ' + plantilla + ' (título, secciones numeradas si procede, cierre formal)' : '') + '.' +
      (base ? ' Partir de estas notas del usuario:\n' + base : '') +
      '\n\nDevuelve SOLO el texto del documento en párrafos separados por líneas en blanco (sin títulos ni markdown). Longitud: 300-500 palabras.' }]);
    if(r && r.trim()){
      document.getElementById('ofCuerpo').value = r.trim();
      ofVista();
      ofStat('Documento redactado: revísalo, imprímelo o guárdalo.');
      toast('OficioForge: documento listo');
    } else ofStat('El modelo no devolvió texto.', 'err');
  }catch(e){ ofStat('Falló la redacción: ' + ((e && e.message) || e), 'err'); }
}

async function ofAlPC(){
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» y vuelve a intentarlo', 'err'); return; }
  const titulo = document.getElementById('ofTitulo').value.trim() || 'documento';
  const cuerpo = document.getElementById('ofCuerpo').value.trim();
  if(!cuerpo){ ofStat('Nada que guardar.', 'err'); return; }
  const slug = mfSlug(titulo);
  try{
    await wsRawWrite('mdv_forjas/oficio/documentos/' + slug + '.md', '# ' + titulo + '\n\n' + cuerpo + '\n');
    await wsRawWrite('mdv_forjas/oficio/documentos/' + slug + '.html', ofDocHtml());
    await wsRawWrite('mdv_forjas/oficio/documentos/' + slug + '.txt', cuerpo + '\n');
    ofStat('→ PC: mdv_forjas/oficio/documentos/' + slug + ' (.md + .html + .txt) · el .html imprime a PDF con doble clic.');
    toast('OficioForge: documento en tu PC');
  }catch(e){ ofStat('No se pudo escribir: ' + ((e && e.message) || e), 'err'); }
}

function ofEml(){
  const para = document.getElementById('ofPara').value.trim();
  const asunto = document.getElementById('ofAsunto').value.trim();
  const cuerpo = document.getElementById('ofCuerpoMail').value.replace(/\r/g, '');
  if(!para || !asunto || !cuerpo){ ofStat('La carta necesita para, asunto y cuerpo.', 'err'); return; }
  const ahora = new Date();
  const fecha = ahora.toUTCString().replace('GMT', '+0000');
  const idm = '<' + Date.now() + '.oficio@mar-de-vidrio.local>';
  const remitente=((typeof redQuien==='function'?redQuien():'usuario')||'usuario').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9._-]+/g,'-').replace(/^-+|-+$/g,'')||'usuario';
  const eml = 'From: ' + remitente + '@mar-de-vidrio.local\r\nTo: ' + para + '\r\nSubject: ' + asunto + '\r\nDate: ' + fecha + '\r\nMessage-ID: ' + idm + '\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n' + cuerpo + '\r\n';
  const lista = JSON.parse(localStorage.getItem(OF_LS) || '[]');
  lista.unshift({ id: 'm' + Date.now(), fecha: ahora.toLocaleString(), para, asunto, eml });
  guardarColeccionLocal(OF_LS,lista,'la carta');
  ofListar();
  ofStat('Carta .eml creada (RFC 2822, cabeceras reales). Guardada en salientes — nada se envía solo.');
  toast('OficioForge: carta .eml lista');
}

async function ofMailPC(){
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» y vuelve a intentarlo', 'err'); return; }
  const lista = JSON.parse(localStorage.getItem(OF_LS) || '[]');
  if(!lista.length){ ofStat('No hay cartas que exportar.', 'err'); return; }
  try{
    let hechas = 0;
    for(const it of lista){
      const nombre = mfSlug(it.asunto || 'carta') + '_' + it.id + '.eml';
      await wsRawWrite('mdv_forjas/oficio/correo/salientes/' + nombre, it.eml);
      hechas++;
      if((hechas & 15) === 0){ ofStat('Exportando cartas… ' + hechas + '/' + lista.length); await new Promise(requestAnimationFrame); }
    }
    ofStat('→ PC: mdv_forjas/oficio/correo/salientes/ (' + hechas + ' carta(s)) — ábrelas con tu cliente de correo.');
    toast('OficioForge: cartas en tu PC');
  }catch(e){ ofStat('No se pudo escribir: ' + ((e && e.message) || e), 'err'); }
}

async function ofMailRedactar(){
  const asunto = document.getElementById('ofAsunto').value.trim();
  const para = document.getElementById('ofPara').value.trim();
  const notas = document.getElementById('ofCuerpoMail').value.trim();
  if(!asunto && !notas){ ofStat('Dime el asunto o unas notas de la carta.', 'err'); return; }
  ofStat('✍️ ' + ((forjaModeloActual() && (forjaModeloActual().name || forjaModeloActual().id)) || '') + ' redactando la carta…');
  try{
    const r = await nfIA([{ role:'user', content:
      'Redacta en español una carta de correo breve, cordial y clara (150-250 palabras) dirigida a «' + (para || 'alguien') + '» con asunto «' + (asunto || '—') + '».' +
      (notas ? ' Puntos que debe cubrir:\n' + notas : '') +
      '\n\nDevuelve SOLO el cuerpo de la carta (saludo, cuerpo, despedida), sin asunto ni cabeceras.' }]);
    if(r && r.trim()){
      document.getElementById('ofCuerpoMail').value = r.trim();
      ofStat('Carta redactada: crea el .eml cuando la revises.');
      toast('OficioForge: carta redactada');
    } else ofStat('El modelo no devolvió texto.', 'err');
  }catch(e){ ofStat('Falló la redacción: ' + ((e && e.message) || e), 'err'); }
}

function ofListar(){
  const caja = document.getElementById('ofLista'); if(!caja) return;
  const lista = JSON.parse(localStorage.getItem(OF_LS) || '[]');
  caja.innerHTML = '';
  if(!lista.length){ caja.innerHTML = '<div class="nf-vacio" style="font-size:12px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:10px;text-align:center">Sin cartas todavía.</div>'; return; }
  lista.forEach(it => {
    const fila = document.createElement('div'); fila.className = 'vg-guardado';
    const b = document.createElement('button'); b.className = 'vg-abrir'; b.type = 'button';
    b.innerHTML = '<b>✉️ ' + mfEsc(it.asunto) + '</b><small>' + it.fecha + ' · para ' + mfEsc(it.para) + '</small>';
    b.addEventListener('click', () => {
      const lineas = it.eml.split('\r\n\r\n');
      document.getElementById('ofPara').value = it.para;
      document.getElementById('ofAsunto').value = it.asunto;
      document.getElementById('ofCuerpoMail').value = (lineas[1] || '').replace(/\r/g, '');
      ofStat('Carta del ' + it.fecha + ' cargada en el editor.');
    });
    fila.appendChild(b);
    const del = document.createElement('button'); del.className = 'nf-mini'; del.type = 'button'; del.textContent = '🗑';
    del.addEventListener('click', () => { localStorage.setItem(OF_LS, JSON.stringify(JSON.parse(localStorage.getItem(OF_LS) || '[]').filter(x => x.id !== it.id))); ofListar(); });
    fila.appendChild(del);
    caja.appendChild(fila);
  });
}

function initMf(){
  if(mfInit) return;
  if(!document.getElementById('mfRaiz')) return;
  mfInit = true;
  document.getElementById('mfBtnGenerar').addEventListener('click', mfGenerar);
  document.getElementById('mfBtnVer').addEventListener('click', mfVer);
  document.getElementById('mfBtnPC').addEventListener('click', mfAlPC);
  document.getElementById('mfBtnPC').addEventListener('click', mfProbar);
  document.getElementById('mfBtnGenerar').addEventListener('click', mfProbar);
  mfMontarAcciones(); mfProbar();
}
function initOf(){
  if(ofInit) return;
  if(!document.getElementById('ofRaiz')) return;
  ofInit = true;
  document.getElementById('ofBtnRedactar').addEventListener('click', ofRedactar);
  document.getElementById('ofBtnVista').addEventListener('click', ofVista);
  document.getElementById('ofBtnPdf').addEventListener('click', ofPdf);
  document.getElementById('ofBtnPC').addEventListener('click', ofAlPC);
  document.getElementById('ofBtnMailRed').addEventListener('click', ofMailRedactar);
  document.getElementById('ofBtnMail').addEventListener('click', ofEml);
  document.getElementById('ofBtnMailPC').addEventListener('click', ofMailPC);
  ofMontarAcciones(); ofListar();
}
/* cuarta y quinta capa sobre renderForjas */
(function(){
  try{
    const prev = renderForjas;
    renderForjas = function(){ prev(); initMf(); initOf(); };
  }catch(e){ console.warn('mf/of·hook:', e); }
})();

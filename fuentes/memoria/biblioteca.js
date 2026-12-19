

/* ===== Biblioteca BM25: chatea con tus archivos (sin embeddings) ===== */
let biblio = {docs: [], trozos: [], df: null, N: 0, fecha: 0, activa: localStorage.getItem('mdv_biblio_chat') === '1'};
const BIBLIO_STOP = new Set(['de','la','el','los','las','un','una','unos','unas','y','o','u','a','en','que','del','al','se','su','sus','con','por','para','es','son','the','and','of','to','in','is','are','was','for','on','it','as','be','this','that','me','mi','lo','le','les','no','ni','si','ha','he','hay','mas','más','pero','como','cuando','donde','yo','tu','él','ella','nos','esto','esta','este','muy','ya','fue','ser','ver']);
function biblioTokens(s){
  return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/).filter(t => t.length > 1 && !BIBLIO_STOP.has(t));
}
function renderBiblioEstado(){
  const st = $('#biblioStatus'), btn = $('#biblioBtn'), uso = $('#biblioUsoBtn');
  if(st) st.innerHTML = biblio.trozos.length
    ? 'Índice listo: <b>' + biblio.N + ' trozos</b> de ' + new Set(biblio.trozos.map(t => t.f)).size + ' archivo(s) · ' + new Date(biblio.fecha).toLocaleTimeString('es-ES')
    : 'Sin índice. Elige la carpeta del PC (Archivos del PC) y pulsa «Actualizar índice».';
  if(btn) btn.disabled = false;
  if(uso) uso.textContent = 'Usar biblioteca en el chat y las forjas: ' + (biblio.activa ? 'SÍ' : 'NO');
}
function toggleBiblioChat(){
  biblio.activa = !biblio.activa;
  localStorage.setItem('mdv_biblio_chat', biblio.activa ? '1' : '0');
  renderBiblioEstado();
  toast(biblio.activa
    ? (biblio.trozos.length ? 'Biblioteca activa: la IA y las forjas consultan tus archivos' : 'Biblioteca activada — construye el índice primero')
    : 'Biblioteca desactivada en el chat y las forjas');
}
async function biblioConstruir(){
  if(!wsHandle){ toast('Elige la carpeta del PC primero'); openPanel('workspace'); return; }
  const btn = $('#biblioBtn');
  if(btn) btn.disabled = true;
  const st = $('#biblioStatus');
  if(st) st.textContent = 'Leyendo tu carpeta…';
  const BIBLIO_EXT = /\.(txt|md|markdown|py|js|mjs|ts|html|htm|css|json|csv|tsv|xml|yaml|yml|log|ini|conf|tex|sh|sql|r|docx)$/i;
  const SALTAR = new Set(['mdv_archivo', 'mdv_copias']);
  const trozos = [];
  const incidencias=[];
  let archivos = 0;
  try{
    async function walk(dir, prefix, depth){
      if(archivos >= 300 || trozos.length >= 5000 || depth > 4) return;
      for await (const [name, h] of dir.entries()){
        if(archivos >= 300 || trozos.length >= 5000) return;
        if(name.startsWith('.') || name === 'node_modules' || SALTAR.has(name)) continue;
        const rel = prefix ? prefix + '/' + name : name;
        if(h.kind === 'directory'){ await walk(h, rel, depth + 1); continue; }
        if(wsIsSecretPath(rel)||!BIBLIO_EXT.test(name)) continue;
        try{
          const f = await h.getFile();
          const docx=/\.docx$/i.test(name);
          if(!docx && (f.size > 200 * 1024 || f.size < 10))continue;
          const text = docx ? await mdvAbrirPaquete(f,true) : await f.text();
          archivos++;
          for(let i = 0, c = 0; i < text.length && (docx || c < 60) && trozos.length < 5000; i += 800, c++){
            const t = text.slice(i, i + 900).trim();
            if(t.length < 40 && !docx) break;
            if(!t)continue;
            trozos.push({f: rel, t});
          }
        }catch(e){if(/\.docx$/i.test(name))incidencias.push(rel+' · '+e.message)}
      }
    }
    await walk(wsHandle, '', 0);
  }catch(e){
    if(st) st.textContent = 'No se pudo leer la carpeta: ' + e.message;
    if(btn) btn.disabled = false;
    return;
  }
  if(!trozos.length){
    biblio={docs:[],trozos:[],df:new Map(),N:0,fecha:Date.now(),activa:biblio.activa};
    if(st) st.textContent = 'No se encontraron archivos de texto indexables en «' + wsName + '». '+incidencias.join(' | ');
    if(btn) btn.disabled = false;
    return;
  }
  const df = new Map();
  const docs = trozos.map(z => {
    const toks = biblioTokens(z.t);
    const tf = new Map();
    const set = new Set(toks);
    set.forEach(t => { df.set(t, (df.get(t) || 0) + 1); });
    toks.forEach(t => { tf.set(t, (tf.get(t) || 0) + 1); });
    return {toks, tf};
  });
  biblio = {docs, trozos, df, N: trozos.length, fecha: Date.now(), activa: biblio.activa};
  renderBiblioEstado();
  if(st && incidencias.length)st.append(document.createTextNode(" · DOCX omitidos: "+incidencias.join(" | ")));
  toast('Biblioteca indexada: ' + archivos + ' archivos · ' + trozos.length + ' trozos');
}
function biblioBuscar(q, n){
  if(!biblio.docs || !biblio.docs.length) return [];
  const qT = [...new Set(biblioTokens(q))];
  if(!qT.length) return [];
  const k1 = 1.5, b = 0.75;
  const avgLen = biblio.docs.reduce((a, d) => a + d.toks.length, 0) / biblio.docs.length || 1;
  const res = [];
  for(let i = 0; i < biblio.docs.length; i++){
    const d = biblio.docs[i];
    let s = 0;
    for(const t of qT){
      const f = d.tf.get(t);
      if(!f) continue;
      const df = biblio.df.get(t) || 1;
      const idf = Math.log(1 + (biblio.N - df + 0.5) / (df + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * d.toks.length / avgLen));
    }
    if(s > 0.15) res.push({i, s});
  }
  res.sort((a, b) => b.s - a.s);
  return res.slice(0, n || 3).map(r => biblio.trozos[r.i]);
}
function bibliotecaPrompt(msgs){
  if(!biblio.activa || !biblio.docs || !biblio.docs.length) return null;
  let ultimo = '';
  for(let i = msgs.length - 1; i >= 0; i--){
    if(msgs[i] && msgs[i].role === 'user'){ ultimo = String(msgs[i].content || ''); break; }
  }
  if(!ultimo || ultimo.startsWith('[') || ultimo.startsWith('```')) return null;
  const hits = biblioBuscar(ultimo, 3);
  if(!hits.length) return null;
  const cuerpo = hits.map((h, i) => '[Archivo: ' + h.f + ']\n' + h.t.slice(0, 900)).join('\n\n---\n\n');
  return {role:'system', content: 'Fragmentos relevantes de la biblioteca local del usuario (archivos de su carpeta). Úsalos si sirven para responder y cita el archivo si te apoyas en uno; ignora los que no apliquen.\n' + cuerpo.slice(0, 3500)};
}
function biblioProbar(){
  const box = $('#biblioHits');
  if(!box) return;
  const q = ($('#biblioQuery') || {}).value || '';
  if(!q.trim()){ box.innerHTML = '<div class="hint" style="padding:6px">Escribe algo para buscar.</div>'; return; }
  const hits = biblioBuscar(q, 5);
  box.innerHTML = hits.length
    ? hits.map(h => '<div class="hf-row"><div class="hf-top"><span class="hf-id" style="cursor:default">' + esc(h.f) + '</span></div><div class="hf-sub">' + esc(h.t.slice(0, 150)) + '…</div></div>').join('')
    : '<div class="hint" style="padding:6px">Sin resultados (¿índice actualizado?)</div>';
}

/* ===== Leer en voz alta (TTS del navegador, gratis) ===== */
function toggleVoz(){
  if(!('speechSynthesis' in window) && typeof playText !== 'function'){ toast('Este navegador no sabe leer en voz alta'); return; }
  if(typeof _playAudio !== 'undefined' && _playAudio && !_playAudio.paused){ stopPlayback(); $('#vozBtn')?.classList.remove('rec'); toast('Lectura parada'); return; }
  if(window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)){
    speechSynthesis.cancel();
    $('#vozBtn')?.classList.remove('rec');
    toast('Lectura parada');
    return;
  }
  let txt = '';
  for(let i = history.length - 1; i >= 0; i--){
    if(history[i].role === 'assistant'){ txt = String(history[i].content || ''); break; }
  }
  txt = stripThinking(txt)
    .replace(/```[\s\S]*?```/g, ' Bloque de código omitido. ')
    .replace(/[#*`>|]/g, '')
    .replace(/\s+/g, ' ').trim();
  if(!txt){ toast('No hay respuesta que leer'); return; }
  /* Sin una voz en español que funcione en este aparato, habla la casa (antes se quedaba muda). */
  const sirve = window.speechSynthesis?.getVoices().some(v => /^es/i.test(v.lang) && (navigator.onLine !== false || v.localService !== false));
  if(!sirve && typeof playText === 'function'){
    $('#vozBtn')?.classList.add('rec'); toast('Leyendo… pulsa otra vez para parar');
    playText(txt.slice(0, 3000)).catch(e => toast('No pude leer: ' + e.message)).finally(() => $('#vozBtn')?.classList.remove('rec'));
    return;
  }
  const hablar = () => {
    const u = new SpeechSynthesisUtterance(txt.slice(0, 3000));
    u.lang = 'es-ES'; u.rate = 1.05; u.volume = 1;
    const voces = speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang));
    if(voces.length) u.voice = voces.find(v => /es[-_](ES|MX|AR|US)/i.test(v.lang)) || voces[0];
    u.onstart = () => { $('#vozBtn')?.classList.add('rec'); toast('Leyendo… pulsa otra vez para parar'); };
    u.onend = () => { $('#vozBtn')?.classList.remove('rec'); };
    u.onerror = (e) => {
      $('#vozBtn')?.classList.remove('rec');
      toast('La voz del navegador falló (' + (e.error || 'error') + '). Usa el Estudio: genera un WAV, ese suena seguro.');
    };
    speechSynthesis.speak(u);
    /* si en 3 s no ha empezado, avisa: suele ser sistema sin voces */
    setTimeout(() => {
      if(!speechSynthesis.speaking){
        toast('Sin sonido: tu sistema no tiene voces instaladas. Genera un WAV en el Estudio (suena seguro).');
        $('#vozBtn')?.classList.remove('rec');
      }
    }, 3000);
  };
  const voces = speechSynthesis.getVoices();
  if(!voces.length){
    let esperas = 0;
    const espera = setInterval(() => {
      const v = speechSynthesis.getVoices();
      if(v.length || ++esperas > 20){
        clearInterval(espera);
        if(!v.length){
          toast('Tu sistema no tiene voces instaladas: genera un WAV en el Estudio (suena seguro).');
          return;
        }
        hablar();
      }
    }, 150);
  } else hablar();
}

/* ===== Exportar la conversación como página web de vidrio ===== */
function exportChatHtml(){
  const mensajes = history.filter(m => m.role === 'user' || m.role === 'assistant');
  if(!mensajes.length){ toast('No hay conversación que exportar'); return; }
  const filas = mensajes.map((m,i) => {
    const who = m.role === 'user' ? 'Tú' : esc(m.modelName || 'IA');
    const cls = m.role === 'user' ? 'u' : 'a';
    const hora=mdvMessageTimeLabel(m);
    return '<div class="m ' + cls + '"><div class="w">' + who + '</div><div class="c">' + mdToHtml(String(m.content || '')) + '</div>'+(hora?'<small>'+esc(hora)+'</small>':'')+'<button type="button" class="copy" data-copy="'+i+'">Copiar mensaje</button></div>';
  }).join('\n');
  const fecha = new Date().toLocaleString('es-ES');
  const raw = JSON.stringify(mensajes.map(m=>String(m.content||''))).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
  const last = mensajes.length-1;
  const html = '<!doctype html>\n<html lang="es"><head><meta charset="utf-8"><title>Mar de Vidrio · conversación</title><style>' +
    'body{margin:0;background:linear-gradient(180deg,#0e1520,#16202e);color:#e5ecf5;font-family:system-ui,-apple-system,sans-serif;line-height:1.6}' +
    '.wrap{max-width:820px;margin:0 auto;padding:40px 20px 60px}' +
    'header{border-bottom:1px solid #2c3c51;padding-bottom:16px;margin-bottom:24px}' +
    'h1{font-size:20px;margin:0 0 4px}small{color:#8ea1ba}' +
    '.m{margin:18px 0;padding:14px 16px;border-radius:14px}' +
    '.m.u{background:rgba(47,107,255,.12);border-left:3px solid #2f6bff}' +
    '.m.a{background:rgba(255,255,255,.05);border-left:3px solid #10b981}' +
    '.w{font-size:11px;text-transform:uppercase;letter-spacing:.5px;color:#8ea1ba;margin-bottom:6px}' +
    'pre{background:#101820;padding:12px;border-radius:8px;overflow:auto}code{font-family:ui-monospace,monospace;font-size:13px}' +
    '.copy{display:inline-block;margin:8px 0 0 10px;padding:5px 10px;background:#24364b;color:#e5ecf5;border:1px solid #53667c;border-radius:6px;cursor:pointer;font:inherit;font-size:12px}' +
    'footer{margin-top:40px;color:#8ea1ba;font-size:12px;border-top:1px solid #2c3c51;padding-top:12px}' +
    '</style></head><body><div class="wrap">' +
    '<header><h1>🌊 Mar de Vidrio</h1><small>Conversación exportada · ' + fecha + '</small><button type="button" class="copy" data-copy="'+last+'">Copiar último mensaje</button></header>' +
    filas +
    '<footer>Generado con Mar de Vidrio v3.8 · todo local, sin cuentas</footer>' +
    '</div><script type="application/json" id="mdv-export-messages">'+raw+'</script><script>'+
    '(function(){const messages=JSON.parse(document.getElementById("mdv-export-messages").textContent);document.addEventListener("click",async function(e){const b=e.target.closest("button[data-copy]");if(!b)return;const value=messages[Number(b.dataset.copy)];if(typeof value!=="string")return;let ok=false;try{await navigator.clipboard.writeText(value);ok=true}catch(_){const t=document.createElement("textarea");t.value=value;t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();try{ok=document.execCommand("copy")}catch(_){}t.remove()}b.textContent=ok?"Copiado":"No se pudo copiar";if(!ok)window.prompt("Copia el mensaje",value);});})();'+
    '</script></body></html>';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], {type:'text/html'}));
  a.download = 'conversacion_mdv_' + new Date().toISOString().slice(0, 10) + '.html';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  toast('Conversación exportada como página web');
}

/* ===== Diagnóstico del sistema ===== */
async function diagnostico(){
  const lineas = [];
  const ua = (navigator.userAgent.match(/(Chromium|Chrome|Firefox|Safari|Edg)\/[\d.]+/g) || ['?']).join(' · ');
  lineas.push('· Navegador: ' + ua);
  lineas.push('· Archivos del PC: ' + (wsHandle ? 'conectado «' + wsName + '»' : (wsSavedName ? 'guardado «' + wsSavedName + '» (reconectar)' : 'sin carpeta')));
  lineas.push('· Escritura: ' + WS_LABEL[wsMode] + ' · Internet: ' + WEB_LABEL[webMode]);
  lineas.push('· Modelo activo: ' + ((getActive() || {}).name || 'ninguno'));
  const locales = LOCAL_ENGINES.filter(e => e.type !== 'webllm' && localScan[e.id] && localScan[e.id].status === 'ok');
  lineas.push('· Motores locales en línea: ' + (locales.length ? locales.map(e => e.name).join(', ') : 'ninguno detectado ahora mismo'));
  lineas.push('· WebGPU (motor del navegador): ' + (navigator.gpu ? 'disponible' : 'no disponible'));
  lineas.push('· Voz (TTS): ' + (('speechSynthesis' in window) ? 'disponible' : 'no disponible'));
  lineas.push('· Compositor de vídeo (WebCodecs): ' + (typeof VideoEncoder !== 'undefined' && typeof AudioEncoder !== 'undefined' ? 'disponible' : 'no disponible en este navegador'));
  try{
    const bytes = JSON.stringify(localStorage).length;
    const pct = Math.round(bytes / (5*1024*1024) * 100);
    lineas.push('· Memoria del navegador (localStorage): ' + wsSize(bytes) + ' — ~' + pct + '% del techo de 5 MB');
    if(pct >= 80) lineas.push('⚠️ Memoria casi llena (' + pct + '%): archiva o borra chats viejos para que nada se pierda');
  }catch(_){ lineas.push('· Memoria del navegador: no accesible'); }
  try{
    const top = Object.keys(localStorage)
      .map(k => [k, (localStorage.getItem(k) || '').length])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .filter(([, v]) => v > 0);
    lineas.push('· Lo más pesado guardado: ' + (top.length ? top.map(([k, v]) => k.replace(/^mdv_/, '') + ' ' + wsSize(v)).join(' · ') : 'nada'));
  }catch(_){ }
  lineas.push('· Chats: ' + loadChats().length + ' · Trabajos: ' + jobs.length + ' · Perfiles: ' + profiles.length + ' · Agentes: ' + agentCards.length);
  lineas.push('· Biblioteca: ' + (biblio.trozos.length ? biblio.trozos.length + ' trozos indexados' : 'sin índice') + (biblio.activa ? ' · activa en el chat y las forjas' : ''));
  lineas.push('· Galería: ' + (galeriaItems.length ? galeriaItems.length + ' pieza(s)' : 'vacía'));
  if(wsHandle){
    let copias = 0;
    try{
      const dir = await wsDirAt('mdv_copias', false);
      for await (const [name] of dir.entries()){ if(/^copia_/.test(name)) copias++; }
    }catch(_){}
    lineas.push('· Copias de seguridad: ' + (copias ? copias + ' copia(s) en mdv_copias/' : 'aún ninguna (se hace sola a diario)'));
  }else{
    lineas.push('· Copias de seguridad: requieren la carpeta del PC');
  }
  if(typeof webMode !== 'undefined' && webMode !== 'off'){
    const pings = [
      ['Kilo', 'https://ai-gateway.kilo.ai/api/v1/models', {method:'GET'}],
      ['OVH chat', 'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/models', {method:'GET'}],
      ['Pollinations', 'https://gen.pollinations.ai/text/models', {method:'GET'}],
      ['LLM7', 'https://api.llm7.io/v1/models', {method:'GET'}],
      ['AI Horde', 'https://aihorde.net/api/v2/status/models?type=text', {method:'GET'}]
    ];
    const pruebas = await Promise.allSettled(pings.map(async ([nombre, url, opts]) => {
      try{
        const r = await fetch(url, Object.assign({}, opts, {signal: AbortSignal.timeout(9000)}));
        if(r.ok) return nombre + ' vivo';
        if(r.status === 429) return nombre + ' vivo (cuota llena ahora mismo)';
        return nombre + ' HTTP ' + r.status;
      }catch(_){ return nombre + ' no alcanzable (red o CORS)'; }
    }));
    lineas.push('· Sitios vivos: ' + pruebas.map(p => p.value).join(' · '));
  }
  if(navigator.storage && navigator.storage.estimate){
    try{
      const {usage, quota} = await navigator.storage.estimate();
      lineas.push('· Cuota total del origen: ' + wsSize(usage || 0) + ' usados de ' + wsSize(quota || 0) + ' (incluye galeria)');
    }catch(_){}
  }
  appendMsg('assistant', '**Diagnóstico del sistema** · ' + new Date().toLocaleString('es-ES') + '\n' + lineas.join('\n'), {modelName: 'Diagnóstico'});
  toast('Diagnóstico generado');
}

/* ===== Global MDVBiblioteca ===== */
window.MDVBiblioteca = {
  buscar: (q, n) => biblioBuscar(q, n),
  construir: () => biblioConstruir(),
  estado: () => ({activa: biblio.activa, docs: biblio.docs?.length || 0, trozos: biblio.trozos?.length || 0, fecha: biblio.fecha}),
  activar: () => { if(!biblio.activa) toggleBiblioChat(); },
  desactivar: () => { if(biblio.activa) toggleBiblioChat(); },
  get activa(){ return biblio.activa; }
};
/* Registrar como Forja */
(function(){
  function reg(){
    try{
      const F=window.MDVForjaOro;
      if(F&&typeof F.register==='function'&&!F.get('biblioteca')){
        F.register({id:'biblioteca',name:'Biblioteca',file:'fuentes/memoria/biblioteca.js',description:'Búsqueda semántica en documentos del workspace',capabilities:[
          {id:'biblioteca.buscar',label:'Buscar en la biblioteca',handler:'MDVBiblioteca.buscar',tags:['biblioteca','buscar','rag'],inputs:['consulta','n?'],outputs:['json'],cost:'low'},
          {id:'biblioteca.estado',label:'Estado de la biblioteca',handler:'MDVBiblioteca.estado',tags:['biblioteca','estado'],outputs:['json'],cost:'low'},
          {id:'biblioteca.construir',label:'Construir/actualizar índice de la biblioteca',handler:'MDVBiblioteca.construir',tags:['biblioteca','construir','indexar'],outputs:['json'],cost:'medium'}
        ]});
      }
    }catch(_){}
  }
  reg(); document.addEventListener('DOMContentLoaded',()=>setTimeout(reg,0),{once:true});
})();
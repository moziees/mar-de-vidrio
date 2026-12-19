/* Voz de la casa (eSpeak): suena sin internet y sin descargar nada. Y «hablemos»: conversación por voz. */
let mdvEspeakListo = null;
function mdvEspeakCargar(){
  if(!mdvEspeakListo) mdvEspeakListo = (async () => {
    const uno = src => new Promise((si, no) => { const e = document.createElement('script'); e.src = src; e.onload = si; e.onerror = () => { e.remove(); no(new Error('falta ' + src)); }; document.head.appendChild(e); });
    await uno('vendor/voz/espeak/espeak.js'); await uno('vendor/voz/espeak/datos-es.js');
    meSpeak.loadConfig(MDV_ESPEAK_DATOS.config); meSpeak.loadVoice(MDV_ESPEAK_DATOS.voz);
  })().catch(e => { mdvEspeakListo = null; throw e; });
  return mdvEspeakListo;
}
/* Voz natural de Piper (si el equipo la tiene): la pide al servidor local y vuelve en WAV. Sin internet. */
async function mdvVozPiperWav(texto, voz, velocidad){
  const limpio = String(texto || '').trim();
  if(!limpio) throw new Error('sin texto que narrar');
  const r = await fetch('/api/voz/piper', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({texto:limpio, voz:voz || '', velocidad:velocidad || 0}), signal:AbortSignal.timeout(60000)});
  if(!r.ok) throw new Error('Piper: ' + r.status + ' ' + (await r.text()).slice(0, 160));
  const b = await r.blob();
  if(!b.size) throw new Error('Piper no devolvió audio');
  return b;
}
async function mdvVozCasaWav(texto, extra){
  const limpio = String(texto || '').trim();
  if(!limpio) throw new Error('sin texto que narrar');
  await mdvEspeakCargar();
  const datos = meSpeak.speak(limpio, Object.assign({rawdata:'arraybuffer', speed:165, pitch:48, wordgap:1}, JSON.parse(JSON.stringify(extra || {}))));
  if(!datos) throw new Error('la voz de la casa no devolvió audio');
  return new Blob([datos], {type:'audio/wav'});
}

/* Oído de la casa (Vosk): convierte voz en texto dentro del navegador, sin internet. */
let mdvOidoListo = null;
function mdvOidoCargar(){
  if(!mdvOidoListo) mdvOidoListo = (async () => {
    await new Promise((si, no) => { const e = document.createElement('script'); e.src = 'vendor/voz/vosk/vosk.js'; e.onload = si; e.onerror = () => { e.remove(); no(new Error('falta vendor/voz/vosk')); }; document.head.appendChild(e); });
    const modelo = await Vosk.createModel(new URL('vendor/voz/vosk/es.tar.gz', location.href).href);
    if(!modelo.ready) throw new Error('el modelo de oído no cargó');
    return modelo;
  })().catch(e => { mdvOidoListo = null; throw e; });
  return mdvOidoListo;
}
/* Escucha una frase del micrófono y la entrega. Devuelve {abort} como el dictado del navegador. */
function mdvOidoEscuchar(alTerminar, alFallar){
  let flujo = null, ctx = null, nodo = null, rec = null, fuera = false, frase = '', espera = null;
  const cerrar = () => {
    fuera = true; clearTimeout(espera);
    try{ nodo?.disconnect(); ctx?.close(); flujo?.getTracks().forEach(t => t.stop()); rec?.remove(); }catch(e){}
  };
  (async () => {
    const modelo = await mdvOidoCargar(); if(fuera) return;
    flujo = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, channelCount:1}});
    if(fuera) return flujo.getTracks().forEach(t => t.stop());
    ctx = new AudioContext();
    rec = new modelo.KaldiRecognizer(ctx.sampleRate);
    /* VAD inteligente: si la frase termina en punto, interrogación o exclamación,
       corta en 400ms (cierre gramatical fuerte). Si hay duda ("ehh", "a ver"),
       espera 2s. Por defecto 1,5s. */
    const timeoutVAD = () => {
      const t = frase.trim();
      if(/[.?!¿¡]$/.test(t)) return 400;
      if(/(ehh?|umm?|a ver|pues|bueno)\s*$/i.test(t)) return 2000;
      return 1500;
    };
    const aguarda = () => { clearTimeout(espera); if(frase) espera = setTimeout(() => { if(!fuera){ cerrar(); alTerminar(frase.trim()); } }, timeoutVAD()); };
    rec.on('result', m => { const dicho = String(m.result?.text || '').trim(); if(dicho && !fuera){ frase += dicho + ' '; aguarda(); } });
    rec.on('partialresult', m => { if(String(m.result?.partial || '').trim() && !fuera) clearTimeout(espera); });
    nodo = ctx.createScriptProcessor(4096, 1, 1);
    nodo.onaudioprocess = e => { if(!fuera){ try{ rec.acceptWaveform(e.inputBuffer); }catch(err){} } };
    ctx.createMediaStreamSource(flujo).connect(nodo); nodo.connect(ctx.destination);
  })().catch(e => { if(!fuera){ cerrar(); alFallar(e); } });
  return {abort:cerrar};
}

/* Conversación: la respuesta se lee en voz alta y después se vuelve a escuchar.
   Con internet escucha el dictado del navegador; sin él, el oído de la casa. */
let mdvConversa = null;
/* Botón visible mientras dura la conversación por voz: corta la voz, deja de escuchar y para la respuesta. */
function mdvConversaBoton(ver){
  let b = document.getElementById('mdvConversaParar');
  if(!ver){ if(b) b.hidden = true; return; }
  if(!b){
    b = document.createElement('button');
    b.id = 'mdvConversaParar'; b.type = 'button';
    b.textContent = '⏹ Detener conversación';
    b.setAttribute('aria-label', 'Detener la conversación por voz');
    b.style.cssText = 'position:fixed;right:18px;bottom:96px;z-index:2147483000;padding:10px 16px;border-radius:999px;border:2px solid var(--accent,#fff);background:var(--bg-app,#111);color:var(--text-main,#fff);font:600 14px system-ui;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.45)';
    b.addEventListener('click', () => mdvConversaFin('Conversación por voz terminada.'));
    document.body.appendChild(b);
  }
  b.hidden = false;
}
function mdvConversaFin(aviso){
  if(!mdvConversa) return;
  clearInterval(mdvConversa.reloj); try{ mdvConversa.oido?.abort(); }catch(e){}
  mdvConversa = null; stopPlayback();
  try{ speechSynthesis.cancel(); }catch(e){}
  /* Para también la respuesta que esté generando la IA: terminar es terminar de verdad. */
  try{ if(typeof chatBusy !== 'undefined' && chatBusy && typeof stopChat === 'function') stopChat(); }catch(e){}
  mdvConversaBoton(false);
  if(aviso) toast(aviso);
}
function mdvConversaEscuchar(){
  const c = mdvConversa; if(!c || c.sinOido || c.oido || c.hablando || chatBusy) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const enviar = dicho => { chatInput.value = dicho; chatInput.dispatchEvent(new Event('input')); sendMessage(); };
  if(!SR || navigator.onLine === false || c.casa){
    c.casa = true;
    c.oido = mdvOidoEscuchar(
      dicho => { if(mdvConversa !== c) return; c.oido = null; enviar(dicho); },
      e => { c.oido = null; c.sinOido = true; toast('No puedo escucharte (' + e.message + '): escribe y te contesto en voz.'); });
    return;
  }
  const oido = new SR(); oido.lang = 'es-ES'; oido.continuous = false; oido.interimResults = false;
  let dicho = '';
  oido.onresult = e => { for(const r of e.results) dicho += r[0].transcript + ' '; };
  oido.onerror = e => {
    if(e.error === 'network'){ c.casa = true; return; }
    if(e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture'){
      c.sinOido = true; toast('No puedo usar el micrófono: escribe y te contesto en voz.');
    }
  };
  oido.onend = () => {
    if(mdvConversa !== c) return;
    c.oido = null; dicho = dicho.trim();
    if(dicho) enviar(dicho);
  };
  c.oido = oido;
  try{ oido.start(); }catch(e){ c.oido = null; }
}
async function mdvConversaPaso(){
  const c = mdvConversa; if(!c || c.hablando || chatBusy) return;
  const ultimo = history[history.length - 1];
  if(history.length > c.visto && ultimo?.role === 'assistant'){
    c.visto = history.length;
    const texto = stripThinking(String(ultimo.content || '')).replace(/```[\s\S]*?```/g, ' Te dejo el código en pantalla. ').replace(/[#*`>|_]/g, '').trim();
    if(!texto) return;
    c.hablando = true;
    try{ await mdvConversaHablar(texto.slice(0, 2000), c); }
    catch(e){ toast('No pude leer la respuesta: ' + e.message); }
    finally{ c.hablando = false; }
    /* Auto-guardado en memoria: resumen del turno de voz */
    try{
      const user = history[history.length - 2];
      if(user?.role === 'user' && typeof MDVMemoria?.guardar === 'function'){
        const resumen = '🗣️ ' + String(user.content||'').slice(0,120) + ' → ' + texto.slice(0,120);
        MDVMemoria.guardar(resumen, 'turno-voz').catch(()=>{});
      }
    }catch(_){}
    return;
  }
  if(history.length < c.visto) c.visto = history.length;
  mdvConversaEscuchar();
}
/* TTS con barge-in: si llega voz del micro mientras habla, corta y escucha */
async function mdvConversaHablar(texto, c){
  if(!c || c !== mdvConversa) return;
  /* Usamos playText que ya encadena chunks. Para barge-in vigilamos
     si el micrófono capta voz mientras hablamos. */
  const trozos = typeof ttsChunks === 'function' ? ttsChunks(texto, 800) : [texto];
  for(const trozo of trozos){
    if(!trozo?.trim() || c !== mdvConversa || c.bargeIn) break;
    await playText(trozo);
  }
  c.bargeIn = false;
}
/* Cortar el habla al instante (barge-in desde fuera) */
function mdvConversaBargeIn(){
  const c = mdvConversa; if(!c || !c.hablando) return;
  c.bargeIn = true;
  try{ stopPlayback(); }catch(e){}
  try{ speechSynthesis.cancel(); }catch(e){}
}
async function mdvChatConversa(raw){
  const s = String(raw || '').trim();
  if(mdvConversa && /^(adi[oó]s|para( de hablar)?|deja de hablar|fin de la conversaci[oó]n|c[aá]llate)[\s.!]*$/i.test(s)){
    mdvConversaFin(); mdvDiceLocal('Conversación por voz terminada.', {modelName:'Voz'}); saveCurrentChat(); return true;
  }
  /* Multimodal: "mira esto" / "qué ves" captura cámara/pantalla y lo manda al LLM */
  if(mdvConversa && /^(mira\s*(esto|aqu[ií]|la pantalla)?|qu[eé]\s*ves|ens[eé][ñn]ame\s*(qu[eé]\s*ves|la pantalla)|analiza\s*(esto|la pantalla|lo que ves))[\s.!?]*$/i.test(s)){
    mdvConversaVision(s);
    return true;
  }
  if(!/^(hablemos|hablamos|habla conmigo|modo (conversaci[oó]n|voz)|conversemos|quiero hablar contigo)( (por|de|con) voz)?[\s.!]*$/i.test(s)) return false;
  mdvConversaFin();
  const sinRed = navigator.onLine === false;
  const texto = 'Conversación por voz activada. ' + (sinRed ? 'Sin internet te escucho con el oído de la casa (la primera vez tarda unos segundos). Necesito un modelo local activo. Para terminar di «adiós».' : 'Habla cuando quieras. Para terminar di «adiós».');
  mdvDiceLocal(texto, {modelName:'Voz'}); saveCurrentChat();
  mdvConversa = {visto:history.length, hablando:true, oido:null, sinOido:false, reloj:setInterval(mdvConversaPaso, 600)};
  mdvConversaBoton(true);
  const c = mdvConversa;
  playText(texto).catch(() => {}).finally(() => { c.hablando = false; });
  return true;
}

/* ═══════════ MULTIMODALIDAD: captura visual en conversación de voz ═══════════ */
let _mdvCamStream = null;
async function mdvConversaCaptura(){
  /* Intenta cámara primero (móvil/portátil); si falla, pantalla */
  let stream = _mdvCamStream;
  if(!stream || !stream.active){
    try{ stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:640}},audio:false});
      _mdvCamStream = stream;
    }catch(_){
      try{ stream = await navigator.mediaDevices.getDisplayMedia({video:{width:{ideal:1280}},audio:false});
      }catch(e){ throw new Error('No puedo acceder a la cámara ni a la pantalla: ' + e.message); }
    }
  }
  const video = document.createElement('video');
  video.srcObject = stream; video.muted = true;
  await video.play();
  /* Espera un frame real */
  await new Promise(r => { video.requestVideoFrameCallback ? video.requestVideoFrameCallback(r) : setTimeout(r, 200); });
  const w = Math.min(video.videoWidth || 640, 1024);
  const h = Math.round((video.videoHeight || 480) * (w / (video.videoWidth || 640)));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  cv.getContext('2d').drawImage(video, 0, 0, w, h);
  video.pause(); video.srcObject = null;
  /* No cerrar _mdvCamStream si es cámara (reutilizable); sí cerrar getDisplayMedia */
  if(stream !== _mdvCamStream) stream.getTracks().forEach(t => t.stop());
  return cv.toDataURL('image/jpeg', 0.75);
}
async function mdvConversaVision(dicho){
  const c = mdvConversa; if(!c) return;
  c.hablando = true;
  try{
    mdvDiceLocal('Capturando imagen…', {modelName:'Ojos'});
    const dataUrl = await mdvConversaCaptura();
    const b64 = dataUrl.split(',')[1];
    /* Mete el mensaje con imagen en el history para que el LLM lo vea */
    const userContent = (dicho || 'Mira esto') + '\n\n(Imagen capturada adjunta)';
    const userMsg = {role:'user', content: userContent, _visionB64: b64, _visionMime: 'image/jpeg'};
    if(typeof mdvHistoryAdd === 'function') mdvHistoryAdd(userMsg);
    if(typeof appendMsg === 'function') appendMsg('user', dicho || 'Mira esto', {});
    if(typeof saveCurrentChat === 'function') saveCurrentChat();
    /* Llama al motor con la imagen */
    const m = typeof getActive === 'function' ? getActive() : null;
    if(!m) throw new Error('No hay modelo activo');
    const msgs = typeof history !== 'undefined' ? [...history] : [userMsg];
    const sig = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(120000) : null;
    const respuesta = await chatCall(m, msgs, false, false, sig, false, false, true);
    const texto = typeof stripThinking === 'function' ? stripThinking(respuesta || '') : (respuesta || '');
    if(typeof mdvHistoryAdd === 'function') mdvHistoryAdd({role:'assistant', content:texto});
    if(typeof appendMsg === 'function') appendMsg('assistant', texto, {modelName: m.name || 'Ojos'});
    if(typeof saveCurrentChat === 'function') saveCurrentChat();
    /* Lee la respuesta en voz alta */
    const limpio = texto.replace(/```[\s\S]*?```/g, ' Te dejo el detalle en pantalla. ').replace(/[#*`>|_]/g, '').trim();
    if(limpio) await mdvConversaHablar(limpio.slice(0, 2000), c);
  }catch(e){
    const err = 'No pude analizar la imagen: ' + e.message;
    if(typeof toast === 'function') toast(err);
    if(typeof mdvDiceLocal === 'function') mdvDiceLocal(err, {modelName:'Ojos'});
  }finally{
    if(c === mdvConversa) c.hablando = false;
  }
}
/* Cerrar stream de cámara al terminar conversación */
const _origConversaFin = mdvConversaFin;
mdvConversaFin = function(aviso){
  if(_mdvCamStream){ try{ _mdvCamStream.getTracks().forEach(t => t.stop()); }catch(_){} _mdvCamStream = null; }
  _origConversaFin(aviso);
};

/* ═══════════ PROSODIA DINÁMICA: ajuste de rate según tono ═══════════ */
function mdvProsodiaRate(texto){
  const t = String(texto || '').trim();
  if(!t) return 1.0;
  /* Exclamaciones y emoción: más rápido */
  const excl = (t.match(/[!¡]/g) || []).length;
  /* Preguntas: ligeramente más lento (pensar) */
  const preg = (t.match(/[?¿]/g) || []).length;
  /* Puntos suspensivos: pausa dramática → más lento */
  const susp = (t.match(/\.{2,}/g) || []).length;
  /* Listas o datos técnicos: neutro-lento para claridad */
  const tech = /\d{3,}|https?:|```/.test(t);
  /* Palabras emotivas */
  const emotivo = /(!+|increíble|genial|fantástico|terrible|urgente|cuidado|atención|peligro|wow|bravo)/i.test(t);
  /* Cálculo: base 1.0, rango [0.8, 1.25] */
  let rate = 1.0;
  if(excl >= 3 || emotivo) rate += 0.15;
  else if(excl >= 1) rate += 0.08;
  if(preg >= 2) rate -= 0.1;
  else if(preg >= 1) rate -= 0.05;
  if(susp >= 2) rate -= 0.15;
  else if(susp >= 1) rate -= 0.08;
  if(tech) rate -= 0.1;
  /* Frases cortas: más rápido; frases muy largas: algo más lento para no atropellar */
  if(t.length < 40) rate += 0.05;
  else if(t.length > 300) rate -= 0.05;
  return Math.max(0.8, Math.min(1.25, Math.round(rate * 100) / 100));
}
globalThis.mdvProsodiaRate = mdvProsodiaRate;

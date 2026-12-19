


/* ═════════ Utilidades compartidas (descarga / audio / progreso) ═════════ */
function md(s){return renderRich(s)}
const orcAlert = m => toast(String(m));
function downloadText(txt, name){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function downloadBlob(blob, name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}

async function idbDel(){return null}
let _playAudio = null;
function stopPlayback(){if(_playAudio){try{_playAudio.pause()}catch(e){}_playAudio=null}try{speechSynthesis.cancel()}catch(e){}}
async function playText(text){
  const clean=textoParaVoz(text);if(!clean)return;
  /* Prosodia dinámica: ajustar rate según tono del texto */
  const prosRate = typeof mdvProsodiaRate === 'function' ? mdvProsodiaRate(clean) : undefined;
  /* En el móvil habla la voz del propio teléfono: al instante y sin depender de internet. */
  if(!(typeof mdvPerfilActivo==='function'&&mdvPerfilActivo())&&/Android/i.test(globalThis.navigator?.userAgent||'')&&'speechSynthesis' in globalThis){stopPlayback();await playTTSInBrowser(clean, prosRate);return;}
  for(const parte of ttsChunks(clean,898)){
    let blob;
    try{blob=await vozBlobMP3(parte, undefined, prosRate);}
    catch(e){await playTTSInBrowser(parte, prosRate);continue;}
    const url=URL.createObjectURL(blob);
    const audio=new Audio(url);
    /* Prosodia: ajustar velocidad de reproducción si el motor no lo soportó */
    if(prosRate && prosRate !== 1.0) audio.playbackRate = prosRate;
    stopPlayback();_playAudio=audio;
    try{
      await new Promise((resolve,reject)=>{
        audio.onended=resolve;audio.onpause=resolve;
        audio.onerror=()=>reject(new Error('No se pudo reproducir el audio'));
        audio.play().catch(reject);
      });
    }finally{URL.revokeObjectURL(url);if(_playAudio===audio)_playAudio=null;}
  }
}
async function playTTSInBrowser(text, prosRate){
  if(!('speechSynthesis' in window))throw new Error('Sin TTS');
  const voz=speechSynthesis.getVoices().find(x=>/^es/i.test(x.lang));
  for(const parte of ttsChunks(text,180)){
    const u=new SpeechSynthesisUtterance(parte);u.lang='es-ES';
    u.rate = typeof prosRate === 'number' ? prosRate : 1.05;
    if(voz)u.voice=voz;
    await new Promise((resolve,reject)=>{
      u.onend=resolve;u.onerror=e=>/cancel|interrupt/i.test(e.error||'')?resolve():reject(new Error(e.error || 'Error de voz'));
      speechSynthesis.speak(u);
    });
  }
}
function showProg(title){document.getElementById('mini-progOverlay')?.remove();document.getElementById('progOverlay').style.removeProperty('display');document.getElementById('progTitle').textContent=title||'🎬';document.getElementById('progStep').textContent='Iniciando…';document.getElementById('progBar').style.width='0%';document.getElementById('progSub').textContent='';const pv=document.getElementById('progPreview');if(pv){pv.classList.remove('on');pv.innerHTML=''}const pc=document.getElementById('progCancel');if(pc){pc.style.display='inline-block';pc.disabled=false}document.getElementById('progOverlay').classList.add('on')}
function updateProg(step,pct,sub){document.getElementById('progStep').textContent=step||'';document.getElementById('progBar').style.width=Math.max(0,Math.min(100,pct||0))+'%';document.getElementById('progSub').textContent=sub||''}
function hideProg(){document.getElementById('mini-progOverlay')?.remove();document.getElementById('progOverlay').style.removeProperty('display');document.getElementById('progOverlay').classList.remove('on')}






















async function unirAudioWav(buffers){
  return audioBufferToWavBlob(await unirAudioBuffers(buffers, 0.35));
}



function mdvSlug(s){
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48).toLowerCase() || 'voz';
}

function mdvVozActual(){ return ($('#estVoz') || {}).value || 'es-ES-ElviraNeural'; }


























/* INICIO */
applyTheme();
applyAccent();
applyBg();
applyFinish();
renderApariencia();
if(winActual) cerrarVentana();
applySidebar();
loadEnginePrefs();
loadLocalNet();
renderLocalNetInputs();
loadJobs();

loadProfiles();
loadAgentCards();
const mdvGalleryReady = galCargar();
initChats();
buildWebMenu();
renderWebMode();
initTerm();
buildLangSelect();
renderTabs();
ideCode.value = tabs[activeTab].content;
updateChip();
renderEngineList();
loadMesaSel();
renderMesaSelect();
renderHfCatalog();
renderJobPanel();
renderProfilePanel();
renderAgentPanel();
maybeDailyWelcome();
applyAgentUI();
applySmartUI();
scanLocals();

window.addEventListener('beforeunload', () => { if(window.mdvRestaurandoCasa)return;try{ saveActiveProfile(false); }catch(_){} });
/* Las copias se realizan desde su acción explícita; abrir el programa no crea copias. */
setTimeout(() => {
  try{
    const bytes = JSON.stringify(localStorage).length;
    const pct = Math.round(bytes / (5*1024*1024) * 100);
    if(pct >= 80) toast('⚠️ Memoria del navegador al ' + pct + '%: archiva o limpia chats viejos (Ajustes) para no perder nada');
  }catch(_){}
}, 9000); /* guardian de cuota: aviso si localStorage pasa del 80% */
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && !$('#engineModal').hidden) closeEngineModal();
  if((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k'){ e.preventDefault(); openEngineModal(); }
});

/* ═════════ Accesibilidad (a11y) ═════════ */

/* --- Subtítulos para sordos: muestra el texto que se habla --- */
globalThis._mdvSubON = false;
function mdvSubtitulosToggle(forzar){
  _mdvSubON = typeof forzar === 'boolean' ? forzar : !_mdvSubON;
  const el = document.getElementById('mdvSubtitulos');
  if(el && !_mdvSubON){ el.hidden = true; el.textContent = ''; }
  toast(_mdvSubON ? '📺 Subtítulos activados' : '📺 Subtítulos desactivados');
}
function mdvSubtituloMostrar(texto){
  if(!_mdvSubON) return;
  const el = document.getElementById('mdvSubtitulos');
  if(!el) return;
  el.textContent = String(texto || '').slice(0, 300);
  el.hidden = false;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.hidden = true; el.textContent = ''; }, Math.max(3000, texto.length * 60));
}
function mdvSubtituloOcultar(){
  const el = document.getElementById('mdvSubtitulos');
  if(el){ el.hidden = true; el.textContent = ''; }
}

/* Parchear playText para mostrar subtítulos */
const _origPlayText = playText;
playText = async function(text){
  mdvSubtituloMostrar(text);
  try{ return await _origPlayText(text); }
  finally{ mdvSubtituloOcultar(); }
};

/* --- Anuncios para lectores de pantalla --- */
function mdvA11yAnunciar(texto, urgente){
  const el = document.getElementById('mdvA11yToast');
  if(!el) return;
  el.setAttribute('aria-live', urgente ? 'assertive' : 'polite');
  el.textContent = '';
  /* El vaciado y reasignación fuerza al lector de pantalla a releer */
  requestAnimationFrame(() => { el.textContent = String(texto || ''); });
}

/* Parchear appendMsg para anunciar mensajes nuevos al lector de pantalla */
const _origAppendMsg = appendMsg;
appendMsg = function(role, text, opts){
  const div = _origAppendMsg(role, text, opts);
  if(!opts?.historical){
    const resumen = role === 'user' ? 'Tú: ' : 'Respuesta: ';
    const limpio = String(text || '').replace(/```[\s\S]*?```/g, 'bloque de código').replace(/[#*`>|_]/g, '').slice(0, 200);
    mdvA11yAnunciar(resumen + limpio);
  }
  return div;
};

/* --- Atajos de teclado (accesibilidad) --- */
document.addEventListener('keydown', e => {
  /* Alt+C → ir al campo de chat */
  if(e.altKey && e.key.toLowerCase() === 'c'){
    e.preventDefault();
    const inp = document.getElementById('chatInput');
    if(inp){ inp.focus(); mdvA11yAnunciar('Campo de chat enfocado'); }
    return;
  }
  /* Alt+V → activar/desactivar subtítulos */
  if(e.altKey && e.key.toLowerCase() === 'v'){
    e.preventDefault(); mdvSubtitulosToggle(); return;
  }
  /* Alt+H → activar/desactivar conversación por voz */
  if(e.altKey && e.key.toLowerCase() === 'h'){
    e.preventDefault();
    if(mdvConversa){ mdvConversaFin('Conversación por voz terminada.'); mdvA11yAnunciar('Conversación por voz terminada'); }
    else{ chatInput.value = 'hablemos'; chatInput.dispatchEvent(new Event('input')); sendMessage(); mdvA11yAnunciar('Activando conversación por voz'); }
    return;
  }
  /* Alt+L → leer último mensaje */
  if(e.altKey && e.key.toLowerCase() === 'l'){
    e.preventDefault();
    const msgs = document.querySelectorAll('#chatMessages .msg');
    const ultimo = msgs[msgs.length - 1];
    if(ultimo){
      const texto = ultimo.querySelector('.msg-bubble')?.textContent || '';
      if(texto) playText(texto.slice(0, 2000));
      mdvA11yAnunciar('Leyendo último mensaje');
    }
    return;
  }
  /* Escape → cerrar panel flotante si hay uno abierto */
  if(e.key === 'Escape'){
    const win = document.getElementById('mdvWin');
    if(win && !win.hidden){ cerrarVentana(); mdvA11yAnunciar('Panel cerrado'); return; }
  }
});

/* --- Comandos de voz para navegación (integración con el chat) --- */
function mdvChatA11y(raw){
  const s = String(raw || '').trim().toLowerCase();
  /* Subtítulos */
  if(/^(activar?|pon(er|me)?|encender?) sub(t[ií]tulos)?$/i.test(s)){ mdvSubtitulosToggle(true); mdvDiceLocal('Subtítulos activados. Verás el texto de lo que se lee en voz alta.', {modelName:'Accesibilidad'}); return true; }
  if(/^(desactivar?|quit(ar?|a(r|me)?)|apagar?) sub(t[ií]tulos)?$/i.test(s)){ mdvSubtitulosToggle(false); mdvDiceLocal('Subtítulos desactivados.', {modelName:'Accesibilidad'}); return true; }
  /* Navegación por voz */
  if(/^ir al? chat$/i.test(s)){ document.getElementById('chatInput')?.focus(); mdvDiceLocal('Estás en el chat.', {modelName:'Accesibilidad'}); return true; }
  if(/^(abrir?|ir a(l?| las?)?|mostrar?) (forjas|consola|perfiles?|red|workspace|biblioteca|escuela|estudio|apariencia|funciones|mesa|or[aá]culo)$/i.test(s)){
    const m = s.match(/(forjas|consola|perfiles?|red|workspace|biblioteca|escuela|estudio|apariencia|funciones|mesa|or[aá]culo)$/i);
    if(m){
      const sec = m[1].toLowerCase().replace(/^perfiles?$/, 'perfiles').replace(/^oráculo$/, 'oraculo');
      const id = 'sec-' + sec;
      const el = document.getElementById(id);
      if(el){
        try{ abrirModuloSocial(id); }catch(e){ try{ cargarSeccion(id); }catch(e2){} }
        mdvDiceLocal('Abriendo ' + m[1] + '.', {modelName:'Accesibilidad'});
        return true;
      }
    }
  }
  /* Leer último mensaje en voz alta */
  if(/^(lee|leer?|repite|repetir?) (el )?(último|anterior) mensaje$/i.test(s)){
    const msgs = document.querySelectorAll('#chatMessages .msg');
    const ultimo = msgs[msgs.length - 1];
    if(ultimo){
      const texto = ultimo.querySelector('.msg-bubble')?.textContent || '';
      if(texto) playText(texto.slice(0, 2000));
      mdvDiceLocal('Leyendo último mensaje.', {modelName:'Accesibilidad'});
    }
    return true;
  }
  /* ¿Qué puedo hacer? / ayuda accesibilidad */
  /* «ayuda» la atiende la lista de órdenes del chat; aquí, los atajos de accesibilidad. */
  if(/^(qu[eé] puedo (hacer|decir)|atajos|accesibilidad|ayuda de accesibilidad)[\s?]*$/i.test(s)){
    mdvDiceLocal(
      '♿ Atajos de teclado:\n' +
      '• Alt+C → Ir al chat\n' +
      '• Alt+V → Subtítulos on/off\n' +
      '• Alt+H → Conversación por voz on/off\n' +
      '• Alt+L → Leer último mensaje\n' +
      '• Escape → Cerrar panel\n\n' +
      'Comandos de voz:\n' +
      '• «activar subtítulos» / «desactivar subtítulos»\n' +
      '• «ir al chat»\n' +
      '• «abrir forjas» / «abrir consola» / etc.\n' +
      '• «leer último mensaje»\n' +
      '• «hablemos» → conversación por voz\n' +
      '• «adiós» → terminar conversación por voz',
      {modelName:'Accesibilidad'}
    );
    return true;
  }
  return false;
}

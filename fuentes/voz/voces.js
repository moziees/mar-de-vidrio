/* Voces ya hechas, timbre a voluntad y tu propia voz. Todo con órdenes de chat.
   Casa (eSpeak): sin internet. Gemini: con internet y tu clave. «Mía»: clonada en Gradium. */
const MDV_VOCES_CASA = {
  'hombre':{variante:'m3'}, 'hombre grave':{variante:'m7', tono:30}, 'mujer':{variante:'f2'}, 'mujer joven':{variante:'f5'},
  'niño':{variante:'f4', tono:80}, 'abuelo':{variante:'croak'}, 'susurro':{variante:'whisper'}, 'robot':{variante:'klatt', tono:35}
};
/* De una sola voz salen muchas: tono (grave/agudo), cuerpo (tamaño de la garganta: hombre, mujer, niño),
   ritmo, entonación y algún efecto. tono y cuerpo van en semitonos. */
const MDV_PERSONAJES = {
  'hombre':{tono:-4, cuerpo:-2.5}, 'mujer':{tono:7, cuerpo:3}, 'niño':{tono:8, cuerpo:5}, 'niña':{tono:10, cuerpo:5},
  'abuelo':{tono:-1, cuerpo:-1, ritmo:0.86, temblor:1}, 'abuela':{tono:5, cuerpo:2, ritmo:0.86, temblor:1},
  'gigante':{tono:-7, cuerpo:-5.5, ritmo:0.9}, 'duende':{tono:10, cuerpo:7, ritmo:1.1}, 'locutor':{tono:-2, cuerpo:-1.5, ritmo:0.95, entonacion:1.15},
  'monocorde':{plano:true}, 'por teléfono':{efecto:'telefono'}, 'en una cueva':{efecto:'cueva'},
  /* Todas las edades, de los dos sexos */
  'bebé':{tono:12, cuerpo:8, ritmo:0.9}, 'niño pequeño':{tono:10, cuerpo:6.5}, 'niña pequeña':{tono:12, cuerpo:6.5},
  'adolescente chico':{tono:2, cuerpo:1.5}, 'adolescente chica':{tono:8, cuerpo:3.5},
  'chico joven':{tono:-2, cuerpo:-1}, 'chica joven':{tono:8, cuerpo:3.5, ritmo:1.05},
  'hombre adulto':{tono:-4, cuerpo:-2.5}, 'mujer adulta':{tono:6, cuerpo:2.5},
  'hombre mayor':{tono:-3, cuerpo:-2, ritmo:0.92, temblor:0.4}, 'mujer mayor':{tono:4, cuerpo:1.5, ritmo:0.92, temblor:0.4},
  'anciano':{tono:-2, cuerpo:-1.5, ritmo:0.8, temblor:1.4}, 'anciana':{tono:4, cuerpo:1.5, ritmo:0.8, temblor:1.4},
  /* Oficios y papeles */
  'narrador':{tono:-3, cuerpo:-2, ritmo:0.92, entonacion:1.2}, 'narradora':{tono:5, cuerpo:2, ritmo:0.92, entonacion:1.2},
  'presentador':{tono:-1, cuerpo:-1.5, ritmo:1.05, entonacion:1.35}, 'presentadora':{tono:6, cuerpo:2.5, ritmo:1.05, entonacion:1.35},
  'locutora':{tono:5, cuerpo:2, ritmo:0.95, entonacion:1.15}, 'cuentacuentos':{tono:1, ritmo:0.88, entonacion:1.6},
  'sabio':{tono:-3, cuerpo:-2, ritmo:0.8, entonacion:0.9, temblor:0.5}, 'sabia':{tono:4, cuerpo:1.5, ritmo:0.8, entonacion:0.9, temblor:0.5},
  'villano':{tono:-6, cuerpo:-4, ritmo:0.88, entonacion:1.3}, 'villana':{tono:2, cuerpo:1, ritmo:0.88, entonacion:1.3},
  'héroe':{tono:-3, cuerpo:-2.5, entonacion:1.25}, 'heroína':{tono:5, cuerpo:2.5, entonacion:1.25}
};
const MDV_FORMAS = {
  'alegre':{tono:2, ritmo:1.1, entonacion:1.5}, 'triste':{tono:-2, ritmo:0.82, entonacion:0.55}, 'nervioso':{tono:1.5, ritmo:1.25, temblor:0.6},
  'tranquilo':{tono:-0.5, ritmo:0.87, entonacion:0.8}, 'expresivo':{entonacion:1.8}, 'serio':{tono:-1, ritmo:0.95, entonacion:0.5},
  'sorpresa':{tono:4, ritmo:1.12, entonacion:1.9}, 'asombro':{tono:3, ritmo:0.92, entonacion:1.8}, 'susto':{tono:5, ritmo:1.3, entonacion:1.6, temblor:0.8},
  'miedo':{tono:2.5, ritmo:1.15, entonacion:0.9, temblor:1.2}, 'enfadado':{tono:-1, ritmo:1.12, entonacion:1.45},
  'emocionado':{tono:3, ritmo:1.18, entonacion:1.7}, 'entusiasmado':{tono:3.5, ritmo:1.15, entonacion:1.8},
  'cansado':{tono:-2.5, ritmo:0.78, entonacion:0.5}, 'misterioso':{tono:-2, ritmo:0.82, entonacion:1.1},
  'épico':{tono:-1.5, ritmo:0.88, entonacion:1.5}, 'solemne':{tono:-2, ritmo:0.85, entonacion:0.7},
  'cariñoso':{tono:1.5, ritmo:0.9, entonacion:1.3}, 'burlón':{tono:2, ritmo:1.05, entonacion:1.7}, 'burlona':{tono:2, ritmo:1.05, entonacion:1.7},
  'llorando':{tono:1, ritmo:0.8, entonacion:0.7, temblor:1.6}
};
/* Se busca primero el nombre más largo: «mujer adulta» antes que «mujer», «niña pequeña» antes que «niña». */
const mdvPorLargo = o => Object.keys(o).sort((a, b) => b.length - a.length);
const MDV_VOCES_GEMINI = ['Kore','Puck','Charon','Zephyr','Fenrir','Aoede','Leda','Orus'];
/* Voces naturales de Piper instaladas en el equipo (servidor local /api/voz/piper). */
const MDV_VOCES_PIPER = {
  'sharvard':{modelo:'es_ES-sharvard-medium'}, 'davefx':{modelo:'es_ES-davefx-medium'},
  'es_ES-sharvard-medium':{modelo:'es_ES-sharvard-medium'}, 'es_ES-davefx-medium':{modelo:'es_ES-davefx-medium'}
};
const mdvLee = (k, d) => { try{ return JSON.parse(localStorage.getItem(k)) || d; }catch(e){ return d; } };
function mdvPerfil(){ return Object.assign({base:'', nombre:'normal', personaje:'', forma:'', semitonos:0, ritmo:1}, mdvLee('mdv_voz_perfil', {})); }
function mdvPerfilPon(p){ localStorage.setItem('mdv_voz_perfil', JSON.stringify(p)); }
function mdvPerfilActivo(){ const p = mdvPerfil(); return !!(p.base || p.personaje || p.forma) || p.semitonos !== 0 || p.ritmo !== 1; }
function mdvNombreVoz(p){
  const extra = (p.semitonos ? ', tono ' + (p.semitonos > 0 ? '+' : '') + p.semitonos : '') + (p.ritmo !== 1 ? ', ritmo ' + p.ritmo : '');
  return ([p.personaje, p.forma].filter(Boolean).join(' ') || (p.base === 'mia' ? 'mía' : p.voz || p.gemini || 'normal')) + extra;
}

/* Alargar o acortar sin cambiar el tono (solapar y sumar buscando el mejor encaje). */
function mdvEstirar(x, k){
  if(Math.abs(k - 1) < 0.01 || x.length < 4096) return x;
  const N = 1024, H = 512, B = 256, out = new Float32Array(Math.ceil(x.length * k) + N);
  let prev = 0, fin = 0;
  for(let o = 0; o + N < out.length; o += H){
    let ini = Math.round(o / k);
    if(o){
      const ideal = prev + H; let mejor = -Infinity, elegido = ini;
      for(let d = -B; d <= B; d += 4){
        const c = ini + d; if(c < 0 || c + N >= x.length || ideal + H >= x.length) continue;
        let s = 0; for(let i = 0; i < H; i += 4) s += x[c + i] * x[ideal + i];
        if(s > mejor){ mejor = s; elegido = c; }
      }
      ini = elegido;
    }
    if(ini + N >= x.length) break;
    for(let i = 0; i < N; i++){ const v = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N); out[o + i] += x[ini + i] * ((!o && i < H) ? 1 : v); }
    prev = ini; fin = o + N;
  }
  return out.subarray(0, fin);
}
/* Altura de la voz cada 10 ms (0 = tramo sin voz, como una «s»). */
function mdvAlturas(x, sr){
  const paso = Math.round(sr / 100), N = paso * 3, min = Math.floor(sr / 450), max = Math.ceil(sr / 60), f = [];
  for(let o = 0; o < x.length; o += paso){
    let z = 0; for(let i = 0; i < N; i += 2) z += (x[o + i] || 0) ** 2;
    let mejor = 0, T = 0;
    if(z / (N / 2) > 1e-4) for(let L = min; L <= max; L++){
      let a = 0, b = 0; for(let i = 0; i < N; i += 2){ const v = x[o + i + L] || 0; a += (x[o + i] || 0) * v; b += v * v; }
      const r = a / Math.sqrt(z * b + 1e-12);
      if(r > mejor + 0.04){ mejor = r; T = L; }
    }
    f.push(mejor > 0.45 ? T : 0);
  }
  return {T:f, paso};
}
/* Cambia el tono y la entonación sin tocar el cuerpo de la voz (periodo a periodo). */
function mdvRetonar(x, sr, razon, entonacion, plano, temblor){
  const {T, paso} = mdvAlturas(x, sr), hay = T.filter(Boolean).sort((a, b) => a - b);
  if(!hay.length) return x;
  const medio = hay[hay.length >> 1], suelto = Math.round(sr / 200);
  const periodo = i => T[Math.min(T.length - 1, Math.max(0, Math.floor(i / paso)))] || 0;
  /* Marcas en la onda original: una por periodo, ajustada al pico. */
  const marcas = [];
  for(let m = 0; m < x.length;){
    const P = periodo(m), L = P || suelto;
    if(P && marcas.length && marcas[marcas.length - 1].voz){
      let mejor = -Infinity, en = m; const d = Math.round(L * 0.2);
      for(let i = m - d; i <= m + d; i++) if((x[i] || 0) > mejor){ mejor = x[i] || 0; en = i; }
      m = Math.max(en, marcas[marcas.length - 1].m + Math.round(L * 0.6));
    }
    marcas.push({m, L, voz:!!P}); m += L;
  }
  const sal = new Float32Array(x.length), peso = new Float32Array(x.length);
  for(let s = 0, k = 0; s < x.length;){
    while(k + 1 < marcas.length && Math.abs(marcas[k + 1].m - s) <= Math.abs(marcas[k].m - s)) k++;
    const g = marcas[k]; let avance = g.L;
    if(g.voz){
      let f = plano ? sr / medio : (sr / medio) * Math.pow(medio / g.L, entonacion);
      f *= razon * (1 + (temblor || 0) * 0.035 * Math.sin(2 * Math.PI * 6 * s / sr));
      avance = Math.max(20, Math.round(sr / Math.max(55, Math.min(700, f))));
    }
    const medioVent = g.L;
    for(let i = -medioVent; i < medioVent; i++){
      const d = s + i, o = g.m + i; if(d < 0 || d >= sal.length || o < 0 || o >= x.length) continue;
      const w = 0.5 + 0.5 * Math.cos(Math.PI * i / medioVent); sal[d] += x[o] * w; peso[d] += w;
    }
    s += avance;
  }
  for(let i = 0; i < sal.length; i++) if(peso[i] > 0.2) sal[i] /= peso[i];
  return sal;
}
function mdvEfecto(y, sr, cual){
  if(cual === 'cueva'){
    const d = Math.round(sr * 0.13), z = new Float32Array(y.length + d * 4); z.set(y);
    for(let i = d; i < z.length; i++) z[i] += z[i - d] * 0.45;
    return z;
  }
  if(cual === 'telefono'){
    const z = new Float32Array(y.length), a = Math.exp(-2 * Math.PI * 500 / sr), b = Math.exp(-2 * Math.PI * 2800 / sr);
    let h = 0, ant = 0, l1 = 0, l2 = 0;
    for(let i = 0; i < y.length; i++){ h = a * (h + y[i] - ant); ant = y[i]; l1 = (1 - b) * h + b * l1; l2 = (1 - b) * l1 + b * l2; z[i] = l2 * 2.2; }
    return z;
  }
  return y;
}
function mdvModular(buf, p){
  const per = MDV_PERSONAJES[p.personaje] || {}, forma = MDV_FORMAS[p.forma] || {};
  const tono = (p.semitonos || 0) + (per.tono || 0) + (forma.tono || 0), cuerpo = per.cuerpo || 0;
  const ritmo = Math.max(0.5, Math.min(2, (p.ritmo || 1) * (per.ritmo || 1) * (forma.ritmo || 1)));
  const entonacion = (per.entonacion || 1) * (forma.entonacion || 1), temblor = (per.temblor || 0) + (forma.temblor || 0);
  if(!tono && !cuerpo && ritmo === 1 && entonacion === 1 && !temblor && !per.plano && !per.efecto) return buf;
  const sr = buf.sampleRate, F = Math.pow(2, cuerpo / 12), P = Math.pow(2, tono / 12);
  let x = buf.getChannelData(0);
  if(Math.abs(P / F - 1) > 0.01 || entonacion !== 1 || temblor || per.plano) x = mdvRetonar(x, sr, P / F, entonacion, per.plano, temblor);
  const e = mdvEstirar(x, F / ritmo), n = Math.max(1, Math.floor(e.length / F));
  let y = new Float32Array(n);
  for(let i = 0; i < n; i++){ const q = i * F, j = Math.floor(q), r = q - j; y[i] = (e[j] || 0) * (1 - r) + (e[j + 1] || 0) * r; }
  y = mdvEfecto(y, sr, per.efecto);
  let pico = 0; for(const v of y) pico = Math.max(pico, Math.abs(v));
  if(pico > 0.95) for(let i = 0; i < y.length; i++) y[i] *= 0.95 / pico;
  const sal = new AudioBuffer({length:y.length, sampleRate:sr, numberOfChannels:1}); sal.copyToChannel(y, 0);
  return sal;
}

/* ---- Tu voz ---- */
function mdvVozDB(modo, hacer){
  return new Promise((si, no) => {
    const q = indexedDB.open('mdv_voces', 1);
    q.onupgradeneeded = () => q.result.createObjectStore('v');
    q.onerror = () => no(q.error);
    q.onsuccess = () => { const t = q.result.transaction('v', modo), r = hacer(t.objectStore('v')); t.oncomplete = () => { q.result.close(); si(r.result); }; t.onerror = () => no(t.error); };
  });
}
async function mdvGrabarMiVoz(seg){
  const s = await navigator.mediaDevices.getUserMedia({audio:true});
  try{
    const rec = new MediaRecorder(s), trozos = [];
    rec.ondataavailable = e => trozos.push(e.data);
    const fin = new Promise(si => rec.onstop = si);
    rec.start(); await new Promise(r => setTimeout(r, seg * 1000)); rec.stop(); await fin;
    const audio = await decodificarBlob(new Blob(trozos, {type:rec.mimeType}));
    let pico = 0; for(const v of audio.getChannelData(0)) pico = Math.max(pico, Math.abs(v));
    if(pico < 0.01) throw new Error('el micrófono no ha recogido sonido');
    const wav = audioBufferToWavBlob(audio);
    await mdvVozDB('readwrite', a => a.put(wav, 'base'));
    return wav;
  }finally{ s.getTracks().forEach(t => t.stop()); }
}
/* La clave solo vive en este navegador; nunca pasa por el chat. */
async function mdvGradium(que, cuerpo, tipo){
  const clave = localStorage.getItem('mdv_voz_clave');
  if(!clave) throw new Error('falta la clave de voz (escribe «clave de voz»)');
  const casa = /^https?:$/.test(location.protocol) && /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  const url = casa ? '/api/voz/gradium/' + que : 'https://api.gradium.ai/api/' + (que === 'voices' ? 'voices/' : 'post/speech/tts');
  const h = casa ? {'x-voz-key':clave} : {'x-api-key':clave};
  if(tipo) h['Content-Type'] = tipo;
  const r = await fetch(url, {method:'POST', headers:h, body:cuerpo, signal:AbortSignal.timeout(90000)});
  if(!r.ok) throw new Error('Gradium: ' + r.status + ' ' + (await r.text()).slice(0, 160));
  return r;
}

/* LA VOZ DE LA CASA: la voz MMS local va PRIMERO y es automática (se descarga sola una vez y desde
   entonces habla en tu equipo, sin internet). Si aún no se pudo descargar, Piper si lo tienes; eSpeak,
   el robótico, solo como último recurso. Encima, siempre, tus modulaciones. */
let mdvPiperNoHay = false;
let mdvMmsFalloHasta = 0;
async function mdvVozMmsAuto(texto){
  if(typeof mdvVozLocalWav !== 'function' || Date.now() < mdvMmsFalloHasta) return null;
  try{
    const b = await decodificarBlob(await mdvVozLocalWav(texto, null, null));
    try{ globalThis.localStorage?.setItem('mdv_voz_local_ok', '1'); }catch(_){}
    globalThis._mdvUltimoMotorVoz = 'local';
    return b;
  }catch(e){ mdvMmsFalloHasta = Date.now() + 120000; return null; }
}
globalThis.mdvVozMmsAuto = mdvVozMmsAuto;
async function mdvVozNaturalCasa(texto, voz){
  /* 1) Piper, la voz natural de la casa, si está instalada (INSTALAR_VOZ_PIPER.sh). */
  const enCasa = /^https?:$/.test(location.protocol) && /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  if(enCasa && !mdvPiperNoHay){
    try{ const b = await decodificarBlob(await mdvVozPiperWav(texto, voz)); globalThis._mdvUltimoMotorVoz = 'Piper'; return b; }
    catch(e){ if(/\b(501|404)\b/.test(String(e && e.message))) mdvPiperNoHay = true; }
  }
  /* 2) Si no hay Piper, la voz MMS local (se descarga sola una vez). */
  const mms = await mdvVozMmsAuto(texto);
  if(mms) return mms;
  globalThis._mdvUltimoMotorVoz = 'eSpeak';
  return decodificarBlob(await mdvVozCasaWav(texto));
}
async function mdvVozPerfilada(texto, rate){
  const p = mdvPerfil(), limpio = String(texto || '').trim();
  const casa = async (extra) => decodificarBlob(await mdvVozCasaWav(limpio, extra));
  let buf;
  try{
    if(p.base === 'piper'){
      buf = await decodificarBlob(await mdvVozPiperWav(limpio, (MDV_VOCES_PIPER[p.voz] || {}).modelo || p.voz));
    } else if(p.base === 'casa'){
      const v = MDV_VOCES_CASA[p.voz] || {};
      buf = await casa({variant:v.variante, pitch:v.tono});
    }
    /* Solo si TÚ la eliges a propósito (orden «voz Kore» o «voz mía») se usa una voz de fuera. */
    else if(p.base === 'gemini') buf = await decodificarBlob(await geminiTTSWav(limpio));
    else if(p.base === 'mia') buf = await decodificarBlob(await (await mdvGradium('tts', JSON.stringify({text:limpio, voice_id:localStorage.getItem('mdv_voz_mia'), output_format:'wav', only_audio:true}), 'application/json')).blob());
    else buf = await mdvVozNaturalCasa(limpio);
  }catch(e){
    toast('No pude usar esa voz (' + e.message + '). Hablo con la de casa.');
    buf = await casa();
  }
  return mdvModular(buf, p);
}

/* Para que cualquier IA pueda usarlo, como una forja más. */
async function mdvForjaAnimacion(input){
  const idea = String(input?.idea ?? input ?? '').trim();
  if(!idea) throw new Error('Falta la idea de la animación');
  const pedido = {frases:input?.frases};
  await mdvChatAnimacion('animación de ' + idea, pedido);
  return pedido.hecho || {ok:false, error:'ya se estaba montando otra animación'};
}
async function mdvForjaVoz(input){
  const texto = String(input?.texto ?? input ?? '').trim().slice(0, 1200);
  if(!texto) throw new Error('Falta el texto');
  const antes = localStorage.getItem('mdv_voz_perfil');
  try{
    if(input?.voz){
      const q = String(input.voz).toLowerCase().trim(), personaje = mdvPorLargo(MDV_PERSONAJES).find(k => q === k || q.startsWith(k + ' ')) || '';
      const forma = Object.keys(MDV_FORMAS).find(k => k === q.slice(personaje.length).trim()) || '';
      mdvPerfilPon(Object.assign(mdvPerfil(), {personaje, forma, semitonos:0, ritmo:1}));
    }
    const wav = audioBufferToWavBlob(await vozBuffer(textoParaVoz(texto), mdvVozActual(), '+0%'));
    const nombre = 'voz-' + Date.now() + '.wav', it = await galGuardar({kind:'audio', blob:wav, nombre, prov:'voz · ' + (mdvPerfil().nombre || 'normal'), t:Date.now()});
    /* Reproductor visible en el chat para que se oiga al momento */
    try{
      const el = typeof appendMsg === 'function' && appendMsg('assistant', '🔊 **Narración** (' + (typeof galTamano === 'function' ? galTamano(wav) : Math.round(wav.size/1024) + ' kB') + ')', {modelName:'Voz'});
      if(el){
        const audio = document.createElement('audio');
        audio.controls = true; audio.style.cssText = 'width:100%;margin-top:6px';
        audio.preload = 'auto'; audio.autoplay = true;
        try{ audio.src = (it && it.url) ? it.url : URL.createObjectURL(wav); }catch(e){}
        const mc = el.querySelector('.msg-content'); if(mc) mc.appendChild(audio);
        if(typeof scrollBottom === 'function') scrollBottom();
        if(typeof saveCurrentChat === 'function') saveCurrentChat();
      } else { await mdvSonar(wav); }
    }catch(e){ await mdvSonar(wav); }
    return {ok:true, nombre, galeria:it?.uid, bytes:wav.size};
  }finally{ if(input?.voz){ if(antes === null) localStorage.removeItem('mdv_voz_perfil'); else localStorage.setItem('mdv_voz_perfil', antes); } }
}
function mdvRegistrarForjas(){
  globalThis.MDVForjaOro?.register({id:'voz-animacion', name:'Voz y Animación', file:'fuentes/voz/voces.js', capabilities:[
    {id:'animacion.crear', label:'Animación 2D en MP4. input: {"idea":"un perro en la playa","frases":[4 frases cortas: pasea, salta, saluda, duerme]}', handler:'mdvForjaAnimacion', tags:['animacion','video','2d'], inputs:['idea','frases?'], outputs:['mp4']},
    {id:'voz.narrar', label:'Decir un texto en voz alta y guardarlo. input: {"texto":"...","voz":"mujer alegre (opcional)"}', handler:'mdvForjaVoz', tags:['voz','audio','narrar'], inputs:['texto','voz?'], outputs:['wav']}
  ]});
}

/* Se enganchan en el mismo sitio por donde ya pide voz toda la app, cuando ya está toda cargada. */
let mdvFiableDeCasa = null, mdvEdgeCaido = false;
function mdvEngancharVoces(){
  mdvFiableDeCasa = globalThis.vozBufferFiable;
  /* Toda la app (chat, estudio, oráculos, campaña, animación, forjas) habla con la voz de la casa. Los textos
     largos se trocean y se unen como antes. */
  const porTrozos = async (t, r) => {
    const trozos = typeof ttsChunks === 'function' ? ttsChunks(String(t || ''), 1200).filter(x => x && x.trim()) : [String(t || '')];
    if(!trozos.length) throw new Error('No hay texto para narrar');
    const partes = [];
    for(const x of trozos) partes.push(await mdvVozPerfilada(x, r));
    return partes.length === 1 ? partes[0] : unirAudioBuffersMono24(partes, 0.25);
  };
  globalThis.vozBuffer = (t, v, r) => porTrozos(t, r);
  globalThis.vozBufferFiable = (t, v, r) => porTrozos(t, r);
  globalThis.mdvVozBlob = async (t, v, r) => audioBufferToWavBlob(await porTrozos(t, r));
  /* Los antiguos motores de voz de internet se quitaron: casaTTS es la voz de la casa. */
  const casaWav = async t => audioBufferToWavBlob(await porTrozos(t));
  for(const n of ['casaTTS'])
    if(typeof globalThis[n] === 'function') globalThis[n] = (t) => casaWav(t);
}
const mdvArrancaVoces = () => { mdvEngancharVoces(); mdvRegistrarForjas(); };
if(typeof document === 'undefined') { /* sin DOM (pruebas): se arranca a mano */ }
else if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mdvArrancaVoces); else mdvArrancaVoces();

async function mdvSonar(blob){
  stopPlayback(); const a = new Audio(URL.createObjectURL(blob)); _playAudio = a;
  await a.play().catch(() => {});
}
async function mdvChatVoces(raw){
  const t = String(raw || '').trim(), s = t.toLowerCase().replace(/[.!¡]+$/, '');
  const decir = x => { mdvDiceLocal(x, {modelName:'Voces'}); saveCurrentChat(); };
  const elegir = p => { mdvPerfilPon(p); decir('Voz: **' + p.nombre + '**.'); playText('Esta es la voz ' + p.nombre + '.').catch(e => toast(e.message)); };
  const mias = mdvLee('mdv_voces_mias', {});
  let m;
  try{
    if(/^(voces|mis voces|qu[eé] voces (hay|tienes))$/.test(s)){
      decir('**De una voz, muchas** (sobre la voz que tengas, también tu grabación): ' + Object.keys(MDV_PERSONAJES).join(', ') + '.\n**Formas de hablar:** ' + Object.keys(MDV_FORMAS).join(', ') + '. Se combinan: `voz mujer alegre`.\n**Voces de partida sin internet** (`voz casa mujer`): ' + Object.keys(MDV_VOCES_CASA).join(', ') + '.\n**Gemini** (internet y tu clave): ' + MDV_VOCES_GEMINI.join(', ') + '.\n**Guardadas:** ' + (Object.keys(mias).join(', ') || 'ninguna') +
        '.\n\nOrdenes: `voz abuelo triste` · `voz más grave` / `aguda` / `lenta` / `rápida` · `guarda esta voz como X` · `voz normal` · `di: texto` · `graba mi voz` · `escucha mi voz` · `clave de voz` · `clona mi voz` · `voz mía`');
      return true;
    }
    if((m = s.match(/^(?:pon |usa )?(?:la )?voz m[aá]s (grave|aguda|lenta|r[aá]pida)$/))){
      const p = mdvPerfil(), q = m[1];
      if(q === 'grave') p.semitonos -= 2; else if(q === 'aguda') p.semitonos += 2; else p.ritmo = Math.round(Math.max(0.6, Math.min(1.6, p.ritmo + (q === 'lenta' ? -0.15 : 0.15))) * 100) / 100;
      p.semitonos = Math.max(-10, Math.min(10, p.semitonos));
      p.nombre = mdvNombreVoz(p); elegir(p); return true;
    }
    if((m = s.match(/^guarda (?:esta |la )?voz como (.{1,30})$/))){ const p = Object.assign(mdvPerfil(), {nombre:m[1]}); mias[m[1]] = p; localStorage.setItem('mdv_voces_mias', JSON.stringify(mias)); mdvPerfilPon(p); decir('Guardada como **' + m[1] + '**.'); return true; }
    if(s === 'voz mía' || s === 'voz mia'){
      if(!localStorage.getItem('mdv_voz_mia')){ decir('Aún no está clonada. Primero `graba mi voz`, luego `clave de voz` y `clona mi voz`.'); return true; }
      elegir({base:'mia', nombre:'mía', semitonos:0, ritmo:1}); return true;
    }
    if((m = s.match(/^(?:pon |usa |cambia a )?(?:la )?voz (?:de )?(.{1,30})$/))){
      const q = m[1];
      if(q === 'normal'){ mdvPerfilPon({}); decir('Voz normal de la casa.'); return true; }
      if(mias[q]){ elegir(mias[q]); return true; }
      /* «voz casa X» y Gemini eligen de qué voz se parte; personaje y forma la moldean sin cambiarla. */
      const c = q.replace(/^casa /, '');
      if(/^casa /.test(q) && MDV_VOCES_CASA[c]){ elegir({base:'casa', voz:c, nombre:'casa ' + c, personaje:'', forma:'', semitonos:0, ritmo:1}); return true; }
      if(MDV_VOCES_PIPER[q]){ elegir({base:'piper', voz:MDV_VOCES_PIPER[q].modelo, nombre:'piper ' + q, personaje:'', forma:'', semitonos:0, ritmo:1}); return true; }
      const personaje = mdvPorLargo(MDV_PERSONAJES).find(k => q === k || q.startsWith(k + ' ')) || '';
      const resto = q.slice(personaje.length).trim().replace(/a$/, 'o');
      const forma = !resto ? '' : Object.keys(MDV_FORMAS).find(k => k === resto || k === q.slice(personaje.length).trim());
      if((personaje || forma) && forma !== undefined){
        const p = Object.assign(mdvPerfil(), {personaje, forma, semitonos:0, ritmo:1}); p.nombre = mdvNombreVoz(p); elegir(p); return true;
      }
      if(MDV_VOCES_CASA[q]){ elegir({base:'casa', voz:q, nombre:q, personaje:'', forma:'', semitonos:0, ritmo:1}); return true; }
      const g = MDV_VOCES_GEMINI.find(x => x.toLowerCase() === q);
      if(g){ elegir({base:'gemini', gemini:g, nombre:g, semitonos:0, ritmo:1}); return true; }
      return false;
    }
    if((m = t.match(/^di:\s*([\s\S]{1,1200})$/i))){
      const wav = audioBufferToWavBlob(await vozBuffer(textoParaVoz(m[1]), mdvVozActual(), '+0%'));
      const it = await galGuardar({kind:'audio', blob:wav, nombre:'voz-' + Date.now() + '.wav', prov:'voz ' + mdvPerfil().nombre, t:Date.now()});
      const el = typeof appendMsg === 'function' && appendMsg('assistant', '🔊 **Dicho y guardado** (' + (typeof galTamano === 'function' ? galTamano(wav) : Math.round(wav.size/1024) + ' kB') + ')', {modelName:'Voces'});
      if(el){
        const audio = document.createElement('audio'); audio.controls = true; audio.autoplay = true;
        audio.style.cssText = 'width:100%;margin-top:6px'; audio.preload = 'auto';
        try{ audio.src = (it && it.url) ? it.url : URL.createObjectURL(wav); }catch(e){}
        const mc = el.querySelector('.msg-content'); if(mc) mc.appendChild(audio);
        if(typeof scrollBottom === 'function') scrollBottom();
        if(typeof saveCurrentChat === 'function') saveCurrentChat();
      } else { decir('Dicho y guardado en la galería.'); await mdvSonar(wav); }
      return true;
    }
    if(s === 'graba mi voz'){
      decir('Grabando 15 segundos: habla normal, sin ruido de fondo. Por ejemplo, cuenta qué has hecho hoy.');
      await mdvGrabarMiVoz(15); decir('Grabada y guardada como base. `escucha mi voz` la pone con el timbre que tengas elegido.'); return true;
    }
    if(s === 'escucha mi voz'){
      const base = await mdvVozDB('readonly', a => a.get('base'));
      if(!base){ decir('No hay grabación. Escribe `graba mi voz`.'); return true; }
      const p = mdvPerfil(), wav = audioBufferToWavBlob(mdvModular(await decodificarBlob(base), p));
      decir('Tu grabación como **' + (p.personaje || p.forma || p.semitonos || p.ritmo !== 1 ? mdvNombreVoz(p) : 'es') + '**.'); await mdvSonar(wav); return true;
    }
    if(s === 'clave de voz'){
      const c = prompt('Clave de Gradium (gratis en gradium.ai). Se guarda solo en este navegador:');
      if(c && c.trim()){ localStorage.setItem('mdv_voz_clave', c.trim()); decir('Clave guardada en este equipo.'); } return true;
    }
    if(s === 'clona mi voz'){
      const base = await mdvVozDB('readonly', a => a.get('base'));
      if(!base){ decir('Primero escribe `graba mi voz`.'); return true; }
      if(!confirm('Se va a enviar tu grabación a Gradium (gradium.ai) para crear tu voz. ¿Seguir?')) return true;
      const f = new FormData(); f.append('audio_file', base, 'mi-voz.wav'); f.append('name', 'Mar de Vidrio'); f.append('language', 'es');
      const j = await (await mdvGradium('voices', f)).json();
      if(!j.uid) throw new Error(JSON.stringify(j).slice(0, 160));
      localStorage.setItem('mdv_voz_mia', j.uid); elegir({base:'mia', nombre:'mía', semitonos:0, ritmo:1}); return true;
    }
  }catch(e){ decir('No pude: ' + e.message); return true; }
  return false;
}

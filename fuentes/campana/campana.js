/* Campaña con una sola orden en el chat: textos, carteles, voz y vídeo.
   Usa el modelo activo, las imágenes, voces y galería de la casa. No publica nada. */
let mdvCampanaEnCurso = false;
function mdvCampanaGatillo(raw){
  const s = String(raw || '').toLowerCase();
  if(/^\s*¿/.test(s) || /(c[oó]mo|qu[eé] es|expl[ií]ca)/.test(s)) return false;
  if(/(juego|videojuego|partida|\brol\b)/.test(s) && !/publicitari|publicidad/.test(s)) return false;
  return /(haz|hazme|crea|cr[eé]ame|quiero|necesito|prepara|monta|genera)\b/.test(s) && /campa[ñn]a(\s+publicitaria)?\s+(de|del|para|sobre)\b/.test(s);
}
function mdvCampanaJSON(txt){
  const t = String(txt || ''), a = t.indexOf('{'), b = t.lastIndexOf('}');
  if(a < 0 || b <= a) return null;
  try{ const j = JSON.parse(t.slice(a, b + 1)); return Array.isArray(j.escenas) && j.escenas.length ? j : null; }catch(_){ return null; }
}
function mdvCampanaRenglones(x, texto, ancho){
  const out = []; let linea = '';
  for(const p of String(texto).split(/\s+/)){
    if(linea && x.measureText(linea + ' ' + p).width > ancho){ out.push(linea); linea = p; }
    else linea = linea ? linea + ' ' + p : p;
  }
  if(linea) out.push(linea);
  return out;
}
/* Un fotograma: imagen con acercamiento lento, título y texto sobre banda sólida. */
function mdvCampanaPinta(x, W, H, img, titulo, texto, p){
  x.fillStyle = '#0a0c11'; x.fillRect(0, 0, W, H);
  if(img){
    const e = Math.max(W / img.width, H / img.height) * (1 + 0.08 * p);
    x.drawImage(img, (W - img.width * e) / 2, (H - img.height * e) / 2, img.width * e, img.height * e);
  }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  const tam = Math.round(W / 34);
  x.font = tam + 'px system-ui, sans-serif';
  const cuerpo = mdvCampanaRenglones(x, texto, W * 0.86).slice(0, 4);
  const alto = tam * 1.4 * (cuerpo.length + 2.4);
  x.fillStyle = 'rgba(8,10,16,0.82)'; x.fillRect(0, H - alto, W, alto);
  x.fillStyle = '#e2b93b'; x.font = 'bold ' + Math.round(tam * 1.5) + 'px system-ui, sans-serif';
  x.fillText(String(titulo), W / 2, H - alto + tam * 1.9, W * 0.9);
  x.fillStyle = '#ffffff'; x.font = tam + 'px system-ui, sans-serif';
  cuerpo.forEach((l, i) => x.fillText(l, W / 2, H - alto + tam * (3.5 + i * 1.4)));
}
async function mdvCampanaVideo(escenas, signal, onProg){
  if(!window.VideoEncoder) throw new Error('Este navegador no puede montar MP4 (sin WebCodecs)');
  const W = 1280, H = 720, FPS = 24, SR = 48000;
  const total = escenas.reduce((n, e) => n + e.audio.duration + 0.4, 0);
  const mezcla = new OfflineAudioContext(2, Math.ceil(SR * total), SR);
  let t = 0;
  for(const e of escenas){
    const src = mezcla.createBufferSource(); src.buffer = e.audio; src.connect(mezcla.destination); src.start(t);
    e.inicio = t; e.dur = e.audio.duration + 0.4; t += e.dur;
  }
  const sonido = await mezcla.startRendering();
  const M = await import('../../vendor/motores/mp4-muxer/mp4-muxer.mjs');
  const h264 = (await VideoEncoder.isConfigSupported({codec:'avc1.42001f', width:W, height:H, bitrate:3000000, framerate:FPS})).supported;
  const codec = await pickAudioCodec(SR);
  const opts = {target:new M.ArrayBufferTarget(), video:{codec:h264 ? 'avc' : 'vp9', width:W, height:H}, fastStart:'in-memory'};
  if(codec) opts.audio = {codec:codec.mux, numberOfChannels:2, sampleRate:SR};
  const mux = new M.Muxer(opts);
  let fallo = null;
  const venc = new VideoEncoder({output:(c, m) => mux.addVideoChunk(c, m), error:e => { fallo = e; }});
  venc.configure({codec:h264 ? 'avc1.42001f' : 'vp09.00.31.08', width:W, height:H, bitrate:3000000, framerate:FPS});
  const lienzo = document.createElement('canvas'); lienzo.width = W; lienzo.height = H;
  const x = lienzo.getContext('2d');
  let n = 0;
  for(const e of escenas){
    const img = e.pinta ? null : await createImageBitmap(e.imagen).catch(() => null);
    const cuadros = Math.round(e.dur * FPS);
    for(let i = 0; i < cuadros; i++, n++){
      if(signal?.aborted) throw new DOMException('Cancelado', 'AbortError');
      if(fallo) throw fallo;
      if(e.pinta) await e.pinta(x, W, H, i / cuadros, i / FPS); else mdvCampanaPinta(x, W, H, img, e.titulo, e.texto, i / cuadros);
      const f = new VideoFrame(lienzo, {timestamp:Math.round(n * 1e6 / FPS), duration:Math.round(1e6 / FPS)});
      venc.encode(f, {keyFrame:n % (FPS * 4) === 0}); f.close();
      if(venc.encodeQueueSize > 8) await new Promise(r => setTimeout(r, 15));
      if(n % 48 === 0){ onProg(n / (total * FPS)); await new Promise(r => setTimeout(r, 0)); }
    }
  }
  await venc.flush(); venc.close();
  if(codec){
    const aenc = new AudioEncoder({output:(c, m) => mux.addAudioChunk(c, m), error:e => { fallo = e; }});
    aenc.configure({codec:codec.enc, sampleRate:SR, numberOfChannels:2, bitrate:128000});
    const izq = sonido.getChannelData(0), der = sonido.getChannelData(1), paso = 4800;
    for(let o = 0; o < sonido.length; o += paso){
      const len = Math.min(paso, sonido.length - o);
      const datos = new Float32Array(len * 2);
      datos.set(izq.subarray(o, o + len), 0); datos.set(der.subarray(o, o + len), len);
      const a = new AudioData({format:'f32-planar', sampleRate:SR, numberOfFrames:len, numberOfChannels:2, timestamp:Math.round(o * 1e6 / SR), data:datos});
      aenc.encode(a); a.close();
    }
    await aenc.flush(); aenc.close();
  }
  if(fallo) throw fallo;
  mux.finalize();
  return {video:new Blob([mux.target.buffer], {type:'video/mp4'}), audio:audioBufferToWavBlob(sonido)};
}
function mdvCampanaLamina(titulo){
  const c = document.createElement('canvas'); c.width = 1280; c.height = 720;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 1280, 720);
  g.addColorStop(0, '#1d3b5c'); g.addColorStop(1, '#14102a'); x.fillStyle = g; x.fillRect(0, 0, 1280, 720);
  x.fillStyle = '#e2b93b'; x.textAlign = 'center'; x.font = 'bold 64px system-ui, sans-serif';
  mdvCampanaRenglones(x, titulo, 1100).slice(0, 3).forEach((l, i) => x.fillText(l, 640, 260 + i * 80));
  return new Promise(r => c.toBlob(r, 'image/png'));
}
async function mdvChatCampana(raw){
  if(!mdvCampanaGatillo(raw)) return false;
  const decir = (t) => { const el = appendMsg('assistant', t, {modelName:'Campaña'}); saveCurrentChat(); return el; };
  if(mdvCampanaEnCurso){ decir('Ya estoy montando una campaña. Espera a que termine.'); return true; }
  if(!getActive()){ decir('Elige antes un modelo en **Motores** y repite la orden: él escribe la campaña.'); return true; }
  mdvCampanaEnCurso = true;
  const signal = new AbortController().signal;
  try{
    showProg('📣 Campaña');
    updateProg('✍️ Escribiendo…', 5, '');
    const sys = 'Eres redactor publicitario. Responde SOLO con JSON válido, sin texto alrededor: {"nombre":"","eslogan":"","instagram":"","facebook":"","prensa":"","google":{"titulares":["","",""],"descripciones":["",""]},"escenas":[{"titulo":"","texto":"una o dos frases para locutar","imagen":"descripción visual en inglés"}]}. 4 escenas. Todo en español salvo "imagen". No inventes precios, cifras, direcciones, premios ni testimonios: si faltan, no los pongas. Titulares de Google: máximo 30 caracteres; descripciones: máximo 90.';
    let j = null, ultimo = '';
    for(let intento = 0; intento < 2 && !j; intento++){
      ultimo = await oracleIAConReintento([{role:'system', content:sys}, {role:'user', content:raw}], signal);
      j = mdvCampanaJSON(ultimo);
    }
    if(!j) throw new Error('El modelo no devolvió la campaña en el formato pedido. Prueba otra vez o con otro modelo.\n\n' + ultimo.slice(0, 600));
    const nombre = String(j.nombre || 'campaña');
    const g = j.google || {};
    const textos = '# ' + nombre + '\n\n**' + (j.eslogan || '') + '**\n\n## Instagram\n' + (j.instagram || '') + '\n\n## Facebook\n' + (j.facebook || '') +
      '\n\n## Prensa\n' + (j.prensa || '') + '\n\n## Google\nTitulares: ' + (g.titulares || []).join(' · ') + '\nDescripciones: ' + (g.descripciones || []).join(' · ') +
      '\n\n## Guion\n' + j.escenas.map((e, i) => (i + 1) + '. **' + e.titulo + '** — ' + e.texto).join('\n');
    decir(textos);
    const escenas = [], avisos = [];
    let sinImagen = '', sinVoz = '';
    const voz = mdvVozActual();
    for(let i = 0; i < Math.min(j.escenas.length, 8); i++){
      const e = j.escenas[i];
      updateProg('🎨 Cartel ' + (i + 1) + '/' + j.escenas.length, 10 + i * 8, '');
      let imagen = null;
      if(!sinImagen){ try{ imagen = await oracleGenImage(String(e.imagen || e.titulo), signal); }catch(err){ sinImagen = err.message; } }
      if(!imagen) imagen = await mdvCampanaLamina(e.titulo || nombre);
      updateProg('🔊 Voz ' + (i + 1) + '/' + j.escenas.length, 14 + i * 8, '');
      let audio = null;
      if(!sinVoz){ try{ audio = await vozBufferFiable(textoParaVoz(e.titulo + '. ' + e.texto), voz, '+0%', 'Escena ' + (i + 1), signal); }catch(err){ sinVoz = err.message; } }
      if(!audio){ const s = Math.min(10, Math.max(4, String(e.texto).length / 18)); audio = await new OfflineAudioContext(1, Math.ceil(24000 * s), 24000).startRendering(); }
      escenas.push({titulo:e.titulo || nombre, texto:e.texto || '', imagen, audio});
    }
    if(sinImagen) avisos.push('⚠️ Sin imágenes generadas (carteles de texto): ' + sinImagen);
    if(sinVoz) avisos.push('⚠️ Sin voz (vídeo en silencio): ' + sinVoz);
    const carteles = [];
    for(const e of escenas){
      const c = document.createElement('canvas'); c.width = 1280; c.height = 720;
      const img = await createImageBitmap(e.imagen).catch(() => null);
      mdvCampanaPinta(c.getContext('2d'), 1280, 720, img, e.titulo, e.texto, 0);
      carteles.push(await new Promise(r => c.toBlob(r, 'image/png')));
    }
    updateProg('🎬 Montando el vídeo…', 75, '');
    const med = await mdvCampanaVideo(escenas, signal, p => updateProg('🎬 Montando el vídeo…', 75 + p * 22, ''));
    const base = mdvSlug(nombre), sello = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    const archivos = [[base + '-textos.md', new Blob([textos], {type:'text/markdown'}), 'text'],
      ...carteles.map((b, i) => [base + '-cartel-' + (i + 1) + '.png', b, 'image']),
      [base + '-locucion.wav', med.audio, 'audio'], [base + '.mp4', med.video, 'video']];
    let video = null;
    for(const [n, blob, kind] of archivos){
      const it = await galGuardar({kind, blob, nombre:n, prov:'campaña · ' + nombre, t:Date.now()});
      if(kind === 'video') video = it;
    }
    let donde = 'en la galería (elige carpeta en Archivos del PC para tenerlo también en disco)';
    if(wsHandle && wsMode !== 'read' && (wsMode !== 'ask' || confirm('¿Guardar la campaña en tu carpeta?'))){
      try{
        const dir = 'campanas/' + base + '_' + sello + '/';
        for(const [n, blob] of archivos) await wsRawWrite(dir + n, blob);
        donde = 'en `' + dir + '` y en la galería';
      }catch(err){ avisos.push('⚠️ No pude escribir en tu carpeta: ' + err.message); }
    }
    hideProg();
    const el = decir('**Campaña lista** · ' + nombre + '\n' + archivos.length + ' archivos ' + donde + '. No he publicado nada: revisa y publica tú.' + (avisos.length ? '\n\n' + avisos.join('\n') : ''));
    const caja = el?.querySelector?.('.msg-content');
    if(caja && video?.url){ const v = document.createElement('video'); v.controls = true; v.src = video.url; v.style.cssText = 'width:100%;max-width:560px;border-radius:8px;margin-top:8px'; caja.appendChild(v); }
    scrollBottom();
  }catch(err){
    console.error('mdvChatCampana', err);
    hideProg(); decir('No se pudo terminar la campaña: ' + err.message);
  }finally{ mdvCampanaEnCurso = false; }
  return true;
}

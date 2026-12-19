/* Animación 2D con una orden en el chat. El dibujo y el movimiento los hace la casa (no dependen
   de lo listo que sea el modelo); el modelo, si hay uno, solo escribe la narración.
   El montaje del MP4 es el mismo de las campañas. Funciona sin internet (sin voz si no está la local). */
let mdvAnimacionEnCurso = false;
function mdvAnimacionGatillo(raw){
  const s = String(raw || '').toLowerCase().trim();
  if(/^¿/.test(s) || /(c[oó]mo|qu[eé] es|expl[ií]ca|campa[ñn]a|juego)/.test(s) || s.length > 200) return false;
  if(!/(animaci[oó]n|dibujos animados|clip animado|(clip|v[ií]deo) (en )?2d)/.test(s)) return false;
  return /^(haz|hazme|crea|cr[eé]ame|quiero|monta|genera)\b/.test(s) || /^((calico|clip|una)\s+)?animaci[oó]n/.test(s);
}
/* Los personajes los mueve CharAI (libre, Apache 2.0, en vendor/motores/charai): huesos y andares reales. */
const MDV_ANIM_BICHOS = [
  /* tipo, palabra, nombre, tamaño, [pasea, salta, saluda, duerme] */
  ['cat', /gat[oa]|michi/, 'el gato', 3, ['walk', 'pounce', 'sit|meow(times=2)', 'lie']],
  ['dog', /perr[oa]|cachorr/, 'el perro', 2.4, ['walk', 'gallop', 'sit(wag=1)|bark(times=2)', 'lie']],
  ['tiger', /tigre/, 'el tigre', 1.6, ['walk', 'pounce', 'sit|roar', 'lie']],
  ['lion', /le[oó]n/, 'el león', 1.6, ['walk', 'gallop', 'sit|roar', 'lie']],
  ['deer', /ciervo|venado/, 'el ciervo', 1.6, ['walk', 'bound', 'look', 'lie']],
  ['zebra', /cebra/, 'la cebra', 1.5, ['walk', 'gallop', 'shake', 'lie']],
  ['camel', /camello|dromedario/, 'el camello', 1.3, ['walk', 'trot', 'look', 'lie']],
  ['bear', /\boso\b/, 'el oso', 1.35, ['walk', 'rise', 'bow', 'sit']],
  ['lamb', /oveja|cordero/, 'el cordero', 3.8, ['walk', 'pronk', 'bleat', 'lie']],
  ['elephant', /elefante/, 'el elefante', 1.2, ['walk', 'flap', 'trumpet', 'stand']],
  ['monkey', /\bmono\b|chimp/, 'el mono', 2.2, ['walk', 'run', 'scratch', 'sit']],
  ['frog', /\brana\b|sapo/, 'la rana', 4.5, ['hop', 'leap', 'croak', 'sit']],
  ['snake', /serpiente|culebra/, 'la serpiente', 2.6, ['slither', 'rear', 'flick', 'coil']],
  ['bird', /p[aá]jaro|pajarito/, 'el pájaro', 4.5, ['hop', 'flap', 'sing', 'perch']],
  ['kai', /ni[ñn]o\b|chico\b/, 'el niño', 110, 'persona'],
  ['tess', /ni[ñn]a\b|chica\b/, 'la niña', 110, 'persona'],
  ['baker', /persona|hombre|mujer|se[ñn]or|pan(a|e)der/, 'nuestro amigo', 88, 'persona']
];
function mdvAnimacionPlan(raw){
  /* «calico animación» al empezar es «clip», no un gato cálico. */
  const s = String(raw || '').toLowerCase().replace(/^\s*(c[aá]lico|calico|clip)\s+(?=animaci)/, '');
  const bicho = MDV_ANIM_BICHOS.find(b => b[1].test(s)) || (/c[aá]lico|calico/.test(s) ? MDV_ANIM_BICHOS[0] : null);
  const emoji = [['🐟',/\bpez\b|peces/],['🚗',/coche/],['⛵',/barco/],['🐉',/drag[oó]n/],['🐰',/conejo/],['🐎',/caballo/],['🦊',/zorro/],['🤖',/robot/],['🚀',/cohete|nave/]].find(([, r]) => r.test(s));
  const sujeto = s.replace(/^.*?(animaci[oó]n|animados|clip animado|2d)(\s+(en\s+)?2d)?\s*(de|del|sobre|con)?\s*/, '').replace(/^(un|una|el|la)\s+/, '').trim();
  const color = /c[aá]lico|calico/.test(s) ? 'calico' : /negr[oa]/.test(s) ? 'negro' : /blanc[oa]/.test(s) ? 'blanco' : /naranja|pelirroj/.test(s) ? 'naranja' : '';
  const lugar = /playa|\bmar\b/.test(s) ? 'playa' : /noche|luna/.test(s) ? 'noche' : /casa|sof[aá]/.test(s) ? 'casa' : /ciudad|calle/.test(s) ? 'ciudad' : 'parque';
  const b = bicho || (emoji ? null : MDV_ANIM_BICHOS[0]);
  return {tipo:b ? b[0] : 'emoji', bicho:b, emoji:emoji?.[0], color, lugar, desconocido:!bicho && !emoji && sujeto ? sujeto : '',
    nombre:b ? b[2] : 'nuestro protagonista'};
}
const mdvAnimacionCargados = {};
async function mdvAnimacionMotor(tipo){
  const uno = f => mdvAnimacionCargados[f] || (mdvAnimacionCargados[f] = new Promise((si, no) => {
    const e = document.createElement('script'); e.src = 'vendor/motores/charai/' + f; e.onload = si;
    e.onerror = () => { delete mdvAnimacionCargados[f]; e.remove(); no(new Error('falta vendor/motores/charai/' + f)); };
    document.head.appendChild(e);
  }));
  await uno('char.js');
  const persona = ['kai', 'tess', 'baker'].includes(tipo);
  await uno((persona ? 'skins/' : 'puppets/') + tipo + '.js');
}
/* Un guion de CharAI por escena. Devuelve la función que da el dibujo (SVG) en el segundo t. */
function mdvAnimacionGuion(plan, i, dur){
  const [tipo, , , talla, actos] = plan.bicho, D = Math.max(3.5, dur).toFixed(2);
  const tipoFinal = tipo === 'cat' && plan.color === 'calico' ? 'calico' : tipo;
  const desde = i === 0 ? -150 : i === 1 ? 380 : 620, hasta = i === 0 ? 640 : 860;
  const vel = Math.round((hasta - desde) / (D * 0.7));
  let cab, lineas;
  if(actos === 'persona'){
    cab = 'stage width=1280 ground=575 scale=' + talla + '\nactor P = skin ' + tipo + ' at ' + desde;
    lineas = [['walk(to=640, speed=2), face(happy)'], ['jump(to=640, height=2), face(excited)'], ['wave(), face(happy)', 'wave()'], ['sit(), face(tired)']][i].map((a, n) => (n ? '+0.3' : '0.0') + ' P: ' + a);
  } else {
    cab = 'stage width=1280 ground=575 scale=68\npuppet P = ' + tipoFinal + ' at ' + desde + ' scale=' + talla;
    /* Correr: ida y vuelta a buen ritmo, para que se vea la carrera. */
    if(/^(gallop|bound|run)$/.test(actos[i])) return 'film "a" ' + D + 's\n' + cab.replace(' at ' + desde, ' at 300') + '\n0.0 P: ' + actos[i] + '(to=1000, speed=520)\n+0 P: ' + actos[i] + '(to=350, speed=520)\n';
    lineas = actos[i].split('|').map((a, n) => {
      const mueve = /^(walk|trot|gallop|bound|hop|leap|pounce|run|slither)$/.test(a) || (a === 'pronk' && tipo !== 'lamb');
      return (n ? '+0.2' : '0.0') + ' P: ' + (mueve ? a + '(to=' + hasta + (/^(pounce|leap)$/.test(a) ? '' : ', speed=' + vel) + ')' : a);
    });
  }
  return 'film "a" ' + D + 's\n' + cab + '\n' + lineas.join('\n') + '\n';
}
function mdvAnimacionEscenario(plan, i, dur){
  const caja = document.createElement('div');
  const o = {script:mdvAnimacionGuion(plan, i, dur)};
  let m = Char.mount(caja, o);
  const errores = (m.diagnostics || []).filter(d => /error/i.test(d.level || d.type || d.severity || ''));
  if(errores.length) console.warn('animación', errores);
  const tinte = plan.tipo === 'cat' && {negro:['#33333b', '#24242b', '#1c1c22'], blanco:['#f4f1ea', '#d8d2c6', '#e4dfd4'], naranja:['#e8912f', '#c4721b', '#b86412']}[plan.color];
  return async (x, W, H, t) => {
    m.seek(t);
    let svg = caja.innerHTML.replace('width="100%" height="100%"', 'width="' + W + '" height="' + H + '"');
    if(tinte) svg = svg.replaceAll('#8d929c', tinte[0]).replaceAll('#686d78', tinte[1]).replaceAll('#5d626d', tinte[2]);
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode(); x.drawImage(img, 0, 0, W, H);
  };
}
function mdvAnimacionFondo(x, W, H, lugar, t){
  const cielo = {parque:['#8fd3ff','#e8f7ff'], playa:['#7cc8ff','#ffe9c2'], noche:['#0d1440','#2b2f6b'], casa:['#f3d9b1','#f7e8cf'], ciudad:['#b9c9e8','#eef2fb']}[lugar];
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cielo[0]); g.addColorStop(1, cielo[1]);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const circ = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, Math.PI * 2); x.fill(); };
  if(lugar === 'noche'){ circ(1050, 110, 55, '#fff4c4'); for(let i = 0; i < 60; i++) circ((Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * W, (Math.sin(i * 78.233) * 12543.123 % 1 + 1) % 1 * 380, 1.5 + (Math.sin(t * 3 + i) + 1), '#ffffff'); }
  else if(lugar !== 'casa'){ circ(1090, 110, 58, '#ffd84a'); for(let i = 0; i < 3; i++){ const a = (i * 470 + t * 18) % (W + 300) - 150, b = 90 + i * 55; circ(a, b, 34, '#fff'); circ(a + 36, b - 12, 44, '#fff'); circ(a + 78, b, 32, '#fff'); } }
  if(lugar === 'ciudad') for(let i = 0; i < 9; i++){ const a = i * 148, h = 170 + (i * 73) % 180; x.fillStyle = i % 2 ? '#7a86a8' : '#66729a'; x.fillRect(a, 520 - h, 130, h); x.fillStyle = '#ffe58a'; for(let j = 0; j < 3; j++) for(let k = 0; k < Math.floor(h / 55); k++) x.fillRect(a + 18 + j * 38, 535 - h + k * 50, 18, 24); }
  if(lugar === 'casa'){ x.fillStyle = '#9fd0f5'; x.fillRect(820, 130, 220, 190); x.strokeStyle = '#8a5a34'; x.lineWidth = 12; x.strokeRect(820, 130, 220, 190); x.strokeRect(928, 130, 4, 190); x.fillStyle = '#b0574f'; x.beginPath(); x.roundRect(90, 370, 330, 150, 36); x.fill(); }
  if(lugar === 'playa'){ x.fillStyle = '#2f8fc4'; x.fillRect(0, 410, W, 110); x.strokeStyle = '#dff4ff'; x.lineWidth = 4; for(let i = 0; i < 9; i++){ x.beginPath(); x.arc(i * 160 + Math.sin(t * 2 + i) * 14, 448 + (i % 3) * 18, 30, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); } }
  x.fillStyle = {parque:'#6dbb4f', playa:'#f1d28b', noche:'#1f3b2c', casa:'#a9774b', ciudad:'#8b8f98'}[lugar]; x.fillRect(0, 505, W, H - 505);
  if(lugar === 'parque' || lugar === 'noche'){ x.fillStyle = '#7a5230'; x.fillRect(170, 360, 36, 160); circ(188, 330, 90, lugar === 'noche' ? '#24503a' : '#3f9a3c'); }
}
/* Lo que CharAI no dibuja (coche, barco, dragón…) sale como figura grande en movimiento. */
function mdvAnimacionEmoji(x, plan, accion, t){
  const duerme = accion === 'duerme';
  x.save(); x.translate(0, -90 - Math.abs(Math.sin(t * 5)) * (duerme ? 4 : 18)); x.rotate(Math.sin(t * 4) * (duerme ? 0.02 : 0.1));
  x.font = '180px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if(!['🚀','⛵'].includes(plan.emoji)) x.scale(-1, 1);
  x.fillStyle = '#222'; x.fillText(plan.emoji, 0, 0); x.restore();
}
async function mdvAnimacionPinta(x, W, H, plan, escena, p, t){
  mdvAnimacionFondo(x, W, H, escena.lugar, t);
  const a = escena.accion;
  if(escena.personaje) await escena.personaje(x, W, H, t);
  else{
    const cx = a === 'camina' ? -150 + p * (W / 2 + 150) : W / 2, alto = a === 'salta' ? Math.abs(Math.sin(t * 3.4)) * 170 : 0;
    x.save(); x.translate(cx, 558 - alto); mdvAnimacionEmoji(x, plan, a, t); x.restore();
  }
  if(a === 'duerme'){ x.fillStyle = '#ffffff'; x.textAlign = 'center'; for(let i = 0; i < 3; i++){ const f = (t * 0.45 + i / 3) % 1; x.font = 'bold ' + Math.round(24 + f * 34) + 'px system-ui, sans-serif'; x.fillText('z', 810 + f * 90, 400 - f * 170); } }
  x.font = '30px system-ui, sans-serif'; x.textAlign = 'center';
  const lineas = mdvCampanaRenglones(x, escena.texto, W * 0.86).slice(0, 3);
  x.fillStyle = 'rgba(8,10,16,.8)'; x.fillRect(0, H - 30 - lineas.length * 40, W, 30 + lineas.length * 40);
  x.fillStyle = '#fff'; lineas.forEach((l, i) => x.fillText(l, W / 2, H - 22 - (lineas.length - 1 - i) * 40));
}
async function mdvChatAnimacion(raw, pedido){
  if(!pedido && !mdvAnimacionGatillo(raw)) return false;
  const decir = t => { const el = mdvDiceLocal(t, {modelName:'Animación'}); saveCurrentChat(); return el; };
  if(mdvAnimacionEnCurso){ decir('Ya estoy montando una animación. Espera a que termine.'); return true; }
  mdvAnimacionEnCurso = true;
  const signal = new AbortController().signal;
  try{
    showProg('🎬 Animación'); updateProg('✍️ Narración…', 5, '');
    const plan = mdvAnimacionPlan(raw), N = plan.nombre, M = N[0].toUpperCase() + N.slice(1);
    if(plan.bicho) await mdvAnimacionMotor(plan.tipo === 'cat' && plan.color === 'calico' ? 'calico' : plan.tipo);
    let textos = [M + ' sale a dar un paseo.', 'De pronto ve algo y empieza a dar saltos de alegría.', 'Saluda a sus amigos.', 'Cansado y contento, ' + N + ' se queda dormido.'];
    if(/^(gallop|bound|run)$/.test(plan.bicho?.[4]?.[1])) textos[1] = 'De pronto ve algo y echa a correr de alegría.';
    const avisos = [];
    if(Array.isArray(pedido?.frases) && pedido.frases.length >= 4) textos = pedido.frases.slice(0, 4).map(f => String(f).slice(0, 140));
    else if(!pedido && getActive()){
      try{
        const r = await Promise.race([
          oracleIAConReintento([{role:'system', content:'Escribe en español cuatro frases cortas (máximo 14 palabras), una por línea, sin números ni nada más. Narran en orden: pasea, salta, saluda, se duerme.'}, {role:'user', content:raw}], signal),
          new Promise((_, no) => setTimeout(() => no(new Error('tardó demasiado')), 90000))]);
        const l = stripThinking(String(r)).split('\n').map(s => s.replace(/^[\s\d.\-*)]+/, '').replace(/[*"«»{}`]/g, '').trim()).filter(s => s.length > 8 && s.length < 140 && !/^[\[\]:,]|json/i.test(s));
        if(l.length >= 4) textos = l.slice(0, 4); else avisos.push('El modelo no escribió las cuatro frases; he puesto las mías.');
      }catch(e){ avisos.push('Sin el modelo (' + e.message + '); narración mía.'); }
    }
    const escenas = [];
    let sinVoz = '';
    for(const [i, accion] of ['camina', 'salta', 'saluda', 'duerme'].entries()){
      updateProg('🔊 Voz ' + (i + 1) + '/4', 10 + i * 8, '');
      let audio = null;
      if(!sinVoz){ try{ audio = await Promise.race([vozBuffer(textoParaVoz(textos[i]), mdvVozActual(), '+0%'), new Promise((_, no) => setTimeout(() => no(new Error('la voz no respondió')), 60000))]); }catch(e){ sinVoz = e.message; } }
      const mudo = !audio;
      if(mudo || audio.duration < 3){
        const largo = new OfflineAudioContext(1, 24000 * 3.5, 24000);
        if(!mudo){ const src = largo.createBufferSource(); src.buffer = audio; src.connect(largo.destination); src.start(0); }
        audio = await largo.startRendering();
      }
      const escena = {lugar:accion === 'duerme' && plan.lugar === 'parque' ? 'noche' : plan.lugar, accion, texto:textos[i]};
      if(plan.bicho) escena.personaje = mdvAnimacionEscenario(plan, i, audio.duration);
      escenas.push({audio, pinta:(x, W, H, p, t) => mdvAnimacionPinta(x, W, H, plan, escena, p, t)});
    }
    if(sinVoz) avisos.push('⚠️ Sin voz (vídeo en silencio): ' + sinVoz);
    if(plan.desconocido) avisos.push('Todavía no sé dibujar «' + plan.desconocido + '»: he usado un gato. Sé gato, perro, niño, niña, persona, tigre, león, ciervo, cebra, camello, oso, cordero, elefante, mono, rana, serpiente y pájaro (y coche, barco, dragón, conejo, caballo, zorro, pez, robot y cohete en figura sencilla).');
    updateProg('🎬 Montando el vídeo…', 45, '');
    const med = await mdvCampanaVideo(escenas, signal, p => updateProg('🎬 Montando el vídeo…', 45 + p * 52, ''));
    const nombre = 'animacion-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.mp4';
    const it = await galGuardar({kind:'video', blob:med.video, nombre, prov:'animación', t:Date.now()});
    let donde = 'en la galería';
    if(wsHandle && wsMode !== 'read' && (wsMode !== 'ask' || confirm('¿Guardar la animación en tu carpeta?'))){
      try{ await wsRawWrite('animaciones/' + nombre, med.video); donde = 'en `animaciones/' + nombre + '` y en la galería'; }
      catch(e){ avisos.push('⚠️ No pude escribir en tu carpeta: ' + e.message); }
    }
    if(pedido) pedido.hecho = {ok:true, nombre, galeria:it?.uid, donde, avisos};
    hideProg();
    const el = decir('**Animación lista** ' + donde + '.' + (avisos.length ? '\n\n' + avisos.join('\n') : ''));
    const caja = el?.querySelector?.('.msg-content');
    if(caja){ const v = document.createElement('video'); v.controls = true; v.src = it?.url || URL.createObjectURL(med.video); v.style.cssText = 'width:100%;max-width:560px;border-radius:8px;margin-top:8px'; caja.appendChild(v); }
    scrollBottom();
  }catch(err){
    console.error('mdvChatAnimacion', err);
    if(pedido) pedido.hecho = {ok:false, error:err.message};
    hideProg(); decir('No se pudo terminar la animación: ' + err.message);
  }finally{ mdvAnimacionEnCurso = false; }
  return true;
}

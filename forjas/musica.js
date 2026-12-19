
/* ═══ CREADOR DE MÚSICA · bucles largos (16/32/64 pasos) + música de juego ═══ */
const MZ_NOTAS = [130.81, 196, 261.63, 293.66, 329.63, 392, 440, 523.25]; /* pentatónica de Do + graves */
const MZ_NOMBRES = ['Do3', 'Sol3', 'Do4', 'Re4', 'Mi4', 'Sol4', 'La4', 'Do5'];
let mzInit = false, mzLargo = 32, mzBpm = 112, mzNotas = [], mzT = null, mzPaso = 0;
let mzAudio = null;

function mzCtx(){ if(!mzAudio) mzAudio = new (window.AudioContext || window.webkitAudioContext)(); if(mzAudio.state === 'suspended') mzAudio.resume(); return mzAudio; }
function mzLeer(){ try{ return JSON.parse(localStorage.getItem('mdv_forjas_musica_v1') || 'null') || { largo: 32, bpm: 112, notas: [] }; }catch(_){ return { largo: 32, bpm: 112, notas: [] }; } }
function mzStat(t, tipo){ const e = document.getElementById('mzStat'); if(e){ e.textContent = t || ''; e.className = 'vg-stat' + (tipo ? ' ' + tipo : ''); } }

function mzGuardarBucle(){
  mzBpm=Math.max(20,Number(document.getElementById('mzBpm').value)||112);
  const largo=document.getElementById('mzLargo');
  if(largo.options&&!Array.from(largo.options).some(o=>Number(o.value)===mzLargo))largo.add(new Option(mzLargo+' pasos',mzLargo));
  largo.value=String(mzLargo);
  try{localStorage.setItem('mdv_forjas_musica_v1',JSON.stringify({largo:mzLargo,bpm:mzBpm,notas:mzNotas}))}
  catch(e){mzStat('El bucle sigue abierto. No se pudo guardar: '+e.message,'err')}
}
function mzDibuja(){
  const c = document.getElementById('mzCanvas');
  const ctx = c.getContext('2d');
  const cw = c.width/mzLargo, ch = c.height/MZ_NOTAS.length;
  const activas=new Set(mzNotas.map(([p,v])=>p*8+v));
  ctx.fillStyle = '#10121c'; ctx.fillRect(0, 0, c.width, c.height);
  for(let p = 0; p < mzLargo; p++){
    for(let v = 0; v < MZ_NOTAS.length; v++){
      const on = activas.has(p*8+v);
      ctx.fillStyle = on ? '#8b5cf6' : 'rgba(255,255,255,0.07)';
      ctx.fillRect(p * cw, v * ch + 1, Math.max(1,cw-1), ch - 2);
      if(on && cw>6){ ctx.fillStyle = '#c4b5fd'; ctx.fillRect(p * cw + 3, v * ch + 3, cw - 6, ch - 6); }
    }
    if(p % 4 === 0){ ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(p * cw, 0, 1, c.height); }
  }
  if(mzT !== null){ ctx.fillStyle = 'rgba(139,92,246,0.25)'; ctx.fillRect(mzPaso * cw, 0, cw, c.height); }
}

let mzEcho = null;
function mzBus(){
  const ac = mzCtx();
  if(!mzEcho){
    mzEcho = ac.createDelay(0.6); mzEcho.delayTime.value = 0.34;
    const fb = ac.createGain(); fb.gain.value = 0.32;
    const mez = ac.createGain(); mez.gain.value = 0.22;
    mzEcho.connect(fb); fb.connect(mzEcho); mzEcho.connect(mez); mez.connect(ac.destination);
  }
  return mzEcho;
}
function mzTocaNota(voz, cuando, dur, timbre){
  const ac = mzCtx();
  const f = MZ_NOTAS[voz];
  const o1 = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter();
  o1.type = 'triangle'; o2.type = 'sine';
  o1.frequency.value = f; o2.frequency.value = f * 2.004;
  fl.type = 'lowpass'; fl.frequency.value = timbre === 'batalla' ? 3800 : 1700;
  const ataque = timbre === 'batalla' ? 0.008 : 0.05;
  const rel = dur || (timbre === 'batalla' ? 0.35 : 0.95);
  g.gain.setValueAtTime(0.0001, cuando);
  g.gain.linearRampToValueAtTime(0.048, cuando + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, cuando + rel);
  o1.connect(fl); o2.connect(fl); fl.connect(g);
  g.connect(ac.destination);
  const eco = ac.createGain(); eco.gain.value = 0.5;
  g.connect(eco); eco.connect(mzBus());
  o1.start(cuando); o2.start(cuando); o1.stop(cuando + rel + 0.05); o2.stop(cuando + rel + 0.05);
}

function mzExportarMidi(){
  const bpm=Math.max(20,Number(document.getElementById('mzBpm').value)||112);
  const tempo=Math.round(60000000/bpm);
  const pista=[0,255,81,3,tempo>>16,(tempo>>8)&255,tempo&255];
  const tonos=[48,55,60,62,64,67,69,72];
  let anterior=0;
  function delta(t){
    let valor=t-anterior;anterior=t;
    const bytes=[valor&127];
    while((valor=Math.floor(valor/128))>0)bytes.unshift(128|(valor&127));
    pista.push(...bytes);
  }
  for(let paso=0;paso<mzLargo;paso++){
    const notas=tonos.filter((_,voz)=>mzNotas.some(n=>n[0]===paso&&n[1]===voz));
    for(const nota of notas){delta(paso*48);pista.push(144,nota,96)}
    for(const nota of notas){delta((paso+1)*48);pista.push(128,nota,0)}
  }
  delta(mzLargo*48);pista.push(255,47,0);
  const n=pista.length;
  const cabecera=[77,84,104,100,0,0,0,6,0,0,0,1,0,96,77,84,114,107,n>>>24,(n>>>16)&255,(n>>>8)&255,n&255];
  downloadBlob(new Blob([new Uint8Array(cabecera),new Uint8Array(pista)],{type:'audio/midi'}),'Mar-de-Vidrio.mid');
}
function mzPlayStop(){
  const b = document.getElementById('mzBtnPlay');
  if(mzT !== null){ clearInterval(mzT); mzT = null; b.textContent = '▶ Tocar bucle'; mzDibuja(); return; }
  try{ mzCtx(); }catch(e){ mzStat('Sin audio disponible: ' + e.message, 'err'); return; }
  mzBpm = Math.max(20, Number(document.getElementById('mzBpm').value) || 112);
  const dur = 60 / mzBpm / 2;
  mzPaso = 0;
  b.textContent = '⏸ Parar';
  mzT = setInterval(() => {
    const t0 = mzCtx().currentTime + 0.02;
    for(let v = 0; v < MZ_NOTAS.length; v++) if(mzNotas.some(n => n[0] === mzPaso && n[1] === v)) mzTocaNota(v, t0);
    mzPaso = (mzPaso + 1) % mzLargo;
    mzDibuja();
  }, dur * 1000);
  mzStat('🎵 Bucle de ' + mzLargo + ' pasos a ' + mzBpm + ' BPM — suena en infinito hasta que pares.');
}

/* música por juego: el motor la toca en bucle */
let mzJuegoT = null, mzJuegoPaso = 0;
function mdvMusicaArranca(m){
  mdvMusicaPara();
  if(!m || !m.notas || !m.notas.length) return;
  mzCtx();
  const largo = Math.max(4, Number(m.largo) || 32);
  const bpm = Math.max(20, Number(m.bpm) || 112);
  const dur = 60 / bpm / 2;
  mzJuegoPaso = 0;
  mzJuegoT = setInterval(() => {
    try{
      const t0 = mzCtx().currentTime + 0.02;
      for(let v = 0; v < MZ_NOTAS.length; v++) if(m.notas.some(n => n[0] === mzJuegoPaso && n[1] === v)) mzTocaNota(v, t0);
      mzJuegoPaso = (mzJuegoPaso + 1) % largo;
    }catch(_){}
  }, dur * 1000);
}
function mdvMusicaPara(){ if(mzJuegoT){ clearInterval(mzJuegoT); mzJuegoT = null; } }

const MZ_ESTILOS = {
  'Mar de Vidrio': { bpm: 84, pad: [0, 3], arpeg: [4, 5, 6, 7], timbre: 'suave', prog: [0, 3, 1, 4] },
  'Templo': { bpm: 66, pad: [0, 2], arpeg: [2, 4], timbre: 'campana', prog: [0, 4, 3, 5] },
  'Noche': { bpm: 60, pad: [0, 1], arpeg: [3, 5], timbre: 'nocturno', prog: [0, 1, 0, 3] },
  'Batalla': { bpm: 132, pad: [0], arpeg: [4, 6], timbre: 'batalla', prog: [0, 0, 4, 3] },
};
function mzGenerarLectura(largo, estilo){
  const E = MZ_ESTILOS[estilo] || MZ_ESTILOS['Mar de Vidrio'];
  const notas = [];
  const seccion = 16;
  let desplaza = 0;
  for(let base = 0; base < largo; base += seccion){
    const grado = E.prog[Math.floor(base / seccion) % E.prog.length];
    const raiz = (E.pad[0] + grado + desplaza) % MZ_NOTAS.length;
    /* pad: acorde largo al inicio de la sección */
    E.pad.forEach((p, i) => notas.push([base, (raiz + p) % MZ_NOTAS.length]));
    /* bajo: raíz una octava abajo a mitad de sección */
    notas.push([base + Math.floor(seccion / 2), Math.max(0, raiz - 2)]);
    /* arpegio suave por la sección */
    for(let p = 2; p < seccion; p += 4){
      const v = E.arpeg[(Math.floor(p / 4) + grado) % E.arpeg.length];
      notas.push([base + p, (raiz + v) % MZ_NOTAS.length]);
    }
    /* destello alto esporádico (determinista con la sección) */
    if((grado + base) % 3 === 0) notas.push([base + seccion - 2, (raiz + 7) % MZ_NOTAS.length]);
    if(base + seccion >= largo) desplaza = (desplaza + 1) % 2;
  }
  return notas;
}
const MZ_PRESETS = {
  calma: [[0,0],[4,0],[8,0],[12,0],[16,0],[20,0],[24,0],[28,0],[2,4],[10,4],[18,4],[26,4],[6,6],[14,6],[22,6],[30,6],[30,7]],
  batalla: [[0,1],[1,1],[4,1],[5,1],[8,1],[9,1],[12,1],[13,1],[0,3],[6,3],[8,4],[14,4],[2,7],[10,7],[7,6],[15,6]],
  templo: [[0,0],[8,0],[16,0],[24,0],[3,5],[11,5],[19,5],[27,5],[6,7],[14,7],[22,7],[30,7],[9,4],[21,4]],
};
function mzAplica(notas, nombre){
  mzNotas = JSON.parse(JSON.stringify(notas)).filter(n => n[0] < mzLargo && n[1] >= 0 && n[1] < 8);
  mzDibuja();mzGuardarBucle();
  mzStat('Preset «' + nombre + '» aplicado: ' + mzNotas.length + ' notas. ▶ para escuchar.');
}

function initMz(){
  if(mzInit) return;
  if(!document.getElementById('mzRaiz')) return;
  mzInit = true;
  const guardado = mzLeer();
  mzLargo = guardado.largo || 32; mzBpm = guardado.bpm || 112; mzNotas = guardado.notas || [];
  document.getElementById('mzLargo').value = String(mzLargo);
  document.getElementById('mzBpm').value = String(mzBpm);
  document.getElementById('mzLargo').addEventListener('change', () => {
    const nuevo = Number(document.getElementById('mzLargo').value);
    mzNotas = mzNotas.filter(n => n[0] < nuevo).map(n => n[0] >= nuevo ? [n[0] % nuevo, n[1]] : n);
    mzLargo = nuevo; mzDibuja();
    mzStat('Bucle de ' + mzLargo + ' pasos (lo de fuera se recorta al bucle).');
  });
  document.getElementById('mzBpm').addEventListener('change',mzGuardarBucle);
  const c = document.getElementById('mzCanvas');
  c.addEventListener('pointerdown', (e) => {
    const r = c.getBoundingClientRect();
    const p = Math.floor((e.clientX - r.left) / r.width * mzLargo);
    const v = Math.floor((e.clientY - r.top) / r.height * MZ_NOTAS.length);
    const i = mzNotas.findIndex(n => n[0] === p && n[1] === v);
    if(i >= 0) mzNotas.splice(i, 1);
    else { mzNotas.push([p, v]); mzTocaNota(v, mzCtx().currentTime + 0.01); }
    mzDibuja();mzGuardarBucle();
  });
  document.getElementById('mzBtnPlay').addEventListener('click', mzPlayStop);
  document.getElementById('mzBtnVacio').addEventListener('click', () => { mzAplica([], 'vacío'); });
  document.getElementById('mzBtnLectura').addEventListener('click', () => {
    const estilo = document.getElementById('mzEstilo').value;
    document.getElementById('mzLargo').value = '128';
    document.getElementById('mzLargo').dispatchEvent(new Event('change'));
    document.getElementById('mzBpm').value = String(MZ_ESTILOS[estilo].bpm);
    mzAplica(mzGenerarLectura(128, estilo), estilo + ' · lectura larga');

    mzStat('🧘 Composición de 128 pasos al estilo «' + estilo + '»: ' + mzNotas.length + ' notas. ▶ para la lectura.');
  });
  document.getElementById('mzBtnVaria').addEventListener('click', () => {
    const estilo = document.getElementById('mzEstilo').value;
    const extra = mzGenerarLectura(32, estilo).map(n => [n[0] + mzLargo, n[1]]);
    mzNotas = mzNotas.filter(n => n[0] < mzLargo);
    mzLargo = mzLargo + 32;
    mzNotas = mzNotas.concat(extra.filter(n => n[0] < mzLargo));
    mzDibuja();mzGuardarBucle();
    mzStat('⚡ Variación añadida: bucle de ' + mzLargo + ' pasos · ' + mzNotas.length + ' notas.');
  });
  document.querySelectorAll('#mzPresets [data-preset]').forEach(b => b.addEventListener('click', () => mzAplica(MZ_PRESETS[b.dataset.preset] || [], b.dataset.preset)));
  document.getElementById('mzBtnJuego').addEventListener('click', () => {
    if(typeof vgJuego === 'undefined' || !vgJuego){ mzStat('Carga o genera un juego primero en 🎮 Videojuegos.', 'err'); return; }
    if(document.getElementById('vgJson').value.trim()!==JSON.stringify(vgJuego,null,2) && !vgMontar(true))return;
    mzGuardarBucle();
    vgJuego.musica = { largo: mzLargo, bpm: mzBpm, notas: JSON.parse(JSON.stringify(mzNotas)) };
    document.getElementById('vgJson').value = JSON.stringify(vgJuego, null, 2);
    if(vgRun){if(mzT!==null)mzPlayStop();mdvMusicaArranca(vgJuego.musica)}
    mzStat('🎮 Música pegada al juego «' + vgJuego.nombre + '»: sonará en bucle al ▶ Jugar.');
    toast('Música → Videojuegos: bucle listo');
  });
  document.getElementById('mzBtnPC').addEventListener('click', async () => {
    if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» primero', 'err'); return; }
    try{
      await wsRawWrite('mdv_forjas/musica/bucle_' + mzLargo + '_' + Date.now() + '.json', JSON.stringify({ largo: mzLargo, bpm: mzBpm, notas: mzNotas }, null, 2));
      mzStat('→ PC: mdv_forjas/musica/');
      toast('Música en tu PC');
    }catch(e){ mzStat('No se pudo escribir: ' + ((e && e.message) || e), 'err'); }
  });
  {const l=document.getElementById('mzLargo');if(l.options&&!Array.from(l.options).some(o=>Number(o.value)===mzLargo)){l.add(new Option(mzLargo+' pasos',mzLargo))}l.value=String(mzLargo)}
  mzDibuja();
}
/* el motor de juegos toca la música en bucle */
(function(){
  try{
    const viejoIniciar = vgMotor;
    vgMotor = function(lienzo, juego){
      const motor = viejoIniciar(lienzo, juego);
      const _iniciar = motor.iniciar, _parar = motor.parar;
      motor.iniciar = function(){ _iniciar(); if(juego.musica && juego.musica.notas && juego.musica.notas.length) mdvMusicaArranca(juego.musica); };
      motor.parar = function(){ _parar(); mdvMusicaPara(); };
      return motor;
    };
  }catch(e){ console.warn('mz·hook:', e); }
})();

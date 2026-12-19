
/* ═══════════ PIXELFORGE · editor de sprites (espíritu de Oberon, motor propio) ═══════════ */
const PX_LS = 'mdv_forjas_pixel_v1';
const PX_PALETTES = {
  sweetie: ['#1a1c2c','#5d275d','#b13e53','#ef7d57','#ffcd75','#a7f070','#38b764','#257179','#29366f','#3b5dc9','#41a6f6','#73eff7','#f4f4f4','#94b0c2','#566c86','#333c57'],
  pico8: ['#000000','#1D2B53','#7E2553','#008751','#AB5236','#5F574F','#C2C3C7','#FFF1E8','#FF004D','#FFA300','#FFEC27','#00E436','#29ADFF','#83769C','#FF77A8','#FFCCAA'],
  gameboy: ['#0f380f','#306230','#8bac0f','#9bbc0f'],
  _tiles: { muro:'#5d4037', agua:'#1d4ed8', hierba:'#3a8d43', camino:'#c9a227', arbusto:'#166534', baya:'#ff7043', spawn:'#f43f5e' },
  endesga32: ['#be4a2f','#d77643','#ead4aa','#e4a672','#b86f50','#733e39','#3e2731','#a22633','#e43b44','#f77622','#feae34','#fee761','#63c74d','#3e8948','#265c42','#193c3e','#124e89','#0099db','#2ce8f5','#ffffff','#c0cbdc','#8b9bb4','#5a6988','#3a4466','#262b44','#181425','#ff0044','#68386c','#b55088','#f6757a','#e8b796','#c28569'],
};
let pxInit = false, pxColor = '#f43f5e', pxHerr = 'lapiz', pxUndo = [], pxPintando = false;

function pxLeer(){ try{ return JSON.parse(localStorage.getItem(PX_LS) || '[]'); }catch(_){ return []; } }
function pxStat(t, tipo){ const e = document.getElementById('pxStat'); if(e){ e.textContent = t || ''; e.className = 'vg-stat' + (tipo ? ' ' + tipo : ''); } }
function pxLienzo(){ const c = document.getElementById('pxCanvas'); return c.getContext('2d'); }
function pxTamN(){ return Number(document.getElementById('pxTam').value) || 16; }

function pxNuevo(){
  const n = pxTamN();
  const c = document.getElementById('pxCanvas');
  c.width = n; c.height = n;
  const ctx = pxLienzo();
  ctx.clearRect(0, 0, n, n);
  pxUndo = [];
  pxPintar();
  pxStat('Lienzo nuevo de ' + n + '×' + n + '. Elegige un color y dibuja.');
}

function pxPintar(){
  const c = document.getElementById('pxCanvas');
  c.parentElement.style.setProperty('--px-cols',c.width);
  c.parentElement.style.setProperty('--px-rows',c.height);
}

function pxGuardarUndo(){
  const c = document.getElementById('pxCanvas');
  pxUndo.push(c.toDataURL());
  if(pxUndo.length > 20) pxUndo.shift();
}

function pxUndoF(){
  if(!pxUndo.length){ pxStat('Nada que deshacer.'); return; }
  const url = pxUndo.pop();
  const img = new Image();
  const c = document.getElementById('pxCanvas');
  img.onload = () => { const ctx = pxLienzo(); ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0); pxPintar(); };
  img.src = url;
}

function pxCelda(e){
  const c = document.getElementById('pxCanvas');
  const r = c.getBoundingClientRect();
  const n = c.width;
  const x = Math.floor((e.clientX - r.left) / r.width * n);
  const y = Math.floor((e.clientY - r.top) / r.height * n);
  return (x >= 0 && y >= 0 && x < n && y < n) ? { x, y } : null;
}

function pxPinta(x, y){
  const ctx = pxLienzo();
  if(pxHerr === 'pipeta'){
    const d = ctx.getImageData(x, y, 1, 1).data;
    if(d[3] > 0) pxColor = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
    document.querySelectorAll('#pxPaleta .px-col').forEach(el => el.classList.toggle('sel', el.dataset.c === pxColor));
    pxStat('Color tomado: ' + pxColor);
    return;
  }
  const color = pxHerr === 'borrador' ? null : pxColor;
  if(pxHerr === 'relleno'){
    pxRelleno(x, y, color);
    return;
  }
  if(color === null) ctx.clearRect(x, y, 1, 1);
  else { ctx.fillStyle = color; ctx.fillRect(x, y, 1, 1); }
}

function pxRelleno(x, y, color){
  const ctx = pxLienzo();
  const n = document.getElementById('pxCanvas').width;
  const base = ctx.getImageData(x, y, 1, 1).data;
  const clave = (d) => d[0] + ',' + d[1] + ',' + d[2] + ',' + d[3];
  const origen = clave(base);
  const destino = color || [0, 0, 0, 0];
  if(origen === clave(destino.length ? [destino.length === 3 ? 0 : 0, 0, 0, 0] : destino) && false) return;
  const cola = [[x, y]];
  const vistas = new Set();
  while(cola.length){
    const [cx, cy] = cola.pop();
    const k = cx + ',' + cy;
    if(vistas.has(k) || cx < 0 || cy < 0 || cx >= n || cy >= n) continue;
    vistas.add(k);
    const d = ctx.getImageData(cx, cy, 1, 1).data;
    if(clave(d) !== origen) continue;
    if(color === null) ctx.clearRect(cx, cy, 1, 1);
    else { ctx.fillStyle = color; ctx.fillRect(cx, cy, 1, 1); }
    cola.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
  }
}

function pxEvento(e){
  const p = celdaEvento(e);
  if(!p) return;
  if(pxPintando || e.type === 'pointerdown'){
    if(e.type === 'pointerdown') pxGuardarUndo();
    pxPinta(p.x, p.y);
    pxPintar();
  }
}
function celdaEvento(e){ return pxCelda(e); }

function pxTextura(generar){
  const c=document.getElementById('pxCanvas'),ctx=c.getContext('2d');
  if(generar){
    if(pxModo!=='sprite'||pxPlayT){pxStat('Selecciona Sprite y detén la animación antes de generar una textura.');return}
    pxGuardarUndo();
    const fondo=document.getElementById('pxFondoTex').value, patron=document.getElementById('pxPatronTex').value;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
      const a=patron==='Ladrillo'?y%4===0||(x+4*Math.floor(y/4))%8===0:
        patron==='Tejido'?((x>>1)+(y>>1))%2===0:(y+Math.round(2*Math.sin(x*Math.PI/4)))%8===0;
      ctx.fillStyle=a?pxColor:fondo;ctx.fillRect(x,y,1,1);
    }
    pxGuardaFrame();
  }
  const v=document.getElementById('pxMuestraTex');v.width=c.width*3;v.height=c.height*3;
  const g=v.getContext('2d');g.fillStyle=g.createPattern(c,'repeat');g.fillRect(0,0,v.width,v.height);v.hidden=false;
}
function pxDescargarTextura(){
  const c=document.getElementById('pxCanvas');
  c.toBlob(b=>{if(b)downloadBlob(b,(document.getElementById('pxNombre').value.trim()||'textura')+'-'+c.width+'x'+c.height+'.png')},'image/png');
}

/* La imagen se queda además donde el chat la ve: Galería y, con la carpeta compartida, en ella. */
async function pxEnCasa(blob, nombre){
  const casa = {};
  try{ const pieza = await galGuardar({kind:'image', blob, nombre, prov:'PixelForge'}); casa.galeria = pieza.uid; }
  catch(e){ casa.galeriaError = e.message; }
  if(typeof wsHandle !== 'undefined' && wsHandle && wsMode !== 'read' && wsMode !== 'off'){
    try{ await wsRawWrite('mdv_forjas/pixel/' + nombre, blob); casa.carpeta = 'mdv_forjas/pixel/' + nombre; }
    catch(e){ casa.carpetaError = e.message; }
  }
  return casa;
}
function pxPNG(){
  const c = document.getElementById('pxCanvas');
  const escala = 8;
  const grande = document.createElement('canvas');
  grande.width = c.width * escala; grande.height = c.height * escala;
  const g = grande.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(c, 0, 0, grande.width, grande.height);
  const nombre = (document.getElementById('pxNombre').value.trim() || 'sprite') + '.png';
  return new Promise((ok, mal) => grande.toBlob(b => {
    if(!b) return mal(new Error('No se generó la imagen PNG.'));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    pxStat('PNG exportado: ' + nombre + ' (' + c.width * escala + '×' + c.height * escala + ', píxel limpio)');
    pxEnCasa(b, nombre).then(casa => ok({ ok:true, nombre, ancho:c.width * escala, alto:c.height * escala, bytes:b.size,
      descargas:'carpeta de descargas del navegador (en Linux: ~/Descargas/' + nombre + ')', ...casa }), mal);
  }, 'image/png'));
}

async function pxAlPC(){
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» y vuelve a intentarlo', 'err'); return; }
  const c = document.getElementById('pxCanvas');
  const nombre = (document.getElementById('pxNombre').value.trim() || 'sprite');
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  try{
    await wsRawWrite('mdv_forjas/pixelforge/' + nombre + '.png', blob);
    pxStat('→ PC: mdv_forjas/pixelforge/' + nombre + '.png');
    toast('ArtForge: sprite en tu PC');
  }catch(e){ pxStat('No se pudo escribir: ' + ((e && e.message) || e), 'err'); }
}

function pxPintaPaleta(){
  const caja = document.getElementById('pxPaleta');
  const pal = PX_PALETTES[document.getElementById('pxPal').value] || PX_PALETTES.sweetie;
  caja.innerHTML = '';
  pal.forEach(c => {
    const d = document.createElement('div');
    d.className = 'px-col' + (c === pxColor ? ' sel' : '');
    d.dataset.c = c;
    d.style.background = c;
    d.title = c;
    d.addEventListener('click', () => { pxColor = c; pxHerr = 'lapiz'; pxHerrSel('lapiz'); document.querySelectorAll('#pxPaleta .px-col').forEach(el => el.classList.toggle('sel', el === d)); });
    caja.appendChild(d);
  });
}

function pxHerrSel(h){
  pxHerr = h;
  document.querySelectorAll('.px-herr').forEach(b => b.classList.toggle('sel', b.dataset.px === h));
}

function initPx(){
  if(pxInit) return;
  if(!document.getElementById('pxRaiz')) return;
  pxInit = true;
  const c = document.getElementById('pxCanvas');
  c.addEventListener('pointerdown', e => { pxPintando = true; pxEvento(e); });
  c.addEventListener('pointermove', e => { if(pxPintando) pxEvento(e); });
  window.addEventListener('pointerup', () => { pxPintando = false; });
  document.querySelectorAll('.px-herr').forEach(b => b.addEventListener('click', () => pxHerrSel(b.dataset.px)));
  document.getElementById('pxPal').addEventListener('change', pxPintaPaleta);
  document.querySelectorAll('.px-mod').forEach(b => b.addEventListener('click', () => pxModoSel(b.dataset.modo)));
  document.getElementById('pxBtnEnviar').addEventListener('click', pxEnviar);
  document.getElementById('pxBtnFPrev').addEventListener('click', () => pxVaFrame(pxFrameIdx - 1));
  document.getElementById('pxBtnFNext').addEventListener('click', () => pxVaFrame(pxFrameIdx + 1));
  document.getElementById('pxBtnFNuevo').addEventListener('click', pxFrameNuevo);
  document.getElementById('pxBtnPlay').addEventListener('click', pxPlayStop);
  document.getElementById('pxBtnOnion').addEventListener('click', () => { pxOnion = !pxOnion; document.getElementById('pxBtnOnion').classList.toggle('sel', pxOnion); });
  pxGuardaFrame();
  document.getElementById('pxPicker').addEventListener('input', e => {
    pxColor = e.target.value; pxHerrSel('lapiz');
    document.querySelectorAll('#pxPaleta .px-col').forEach(el => el.classList.remove('sel'));
  });
  document.getElementById('pxTam').addEventListener('change', pxNuevo);
  document.getElementById('pxBtnUndo').addEventListener('click', pxUndoF);
  document.getElementById('pxBtnPNG').addEventListener('click', pxPNG);
  document.getElementById('pxBtnHero').addEventListener('click', pxHero);
  document.getElementById('pxBtnPC').addEventListener('click', pxAlPC);
  document.getElementById('pxBtnNuevo').addEventListener('click', pxNuevo);
  pxNuevo(); pxPintaPaleta();
  pxStat('Lienzo listo. Prueba el relleno con la paleta Sweetie 16.');
}
function pxHero(){
  pxGuardaFrame();
  const data = document.getElementById('pxCanvas').toDataURL();
  const store = JSON.parse(localStorage.getItem('mdv_sprite_heroe') || '{}');
  store.sprite = data;
  if(pxFrames.length > 1) store.frames = pxFrames.slice();
  localStorage.setItem('mdv_sprite_heroe', JSON.stringify(store));
  if(typeof vgJuego !== 'undefined' && vgJuego){
    vgJuego.jugador.sprite = data;
    if(pxFrames.length > 1) vgJuego.jugador.frames = pxFrames.slice();
    vgLlenarEditor();
  }
  pxStat('🎮 Tu dibujo es ahora el HÉROE: aparece en tus juegos con su animación.');
  toast('ArtForge → Videojuegos: héroe animado listo');
}
/* ═══ modo ESCENARIO + MICROMOVIMIENTOS (fotogramas animados) ═══ */
const PX_TILES = PX_PALETTES._tiles;
let pxModo = 'sprite', pxFrames = [], pxFrameIdx = 0, pxPlayT = null, pxOnion = false;
function pxModoSel(modo){
  pxModo = modo;
  document.querySelectorAll('.px-mod').forEach(b => b.classList.toggle('sel', b.dataset.modo === modo));
  document.getElementById('pxBarraEsc').hidden = modo !== 'escenario';
  document.getElementById('pxPal').parentElement.hidden = modo === 'escenario';
  if(modo === 'escenario'){
    const c = document.getElementById('pxCanvas');
    c.width = 40; c.height = 24;
    const ctx = pxLienzo();
    ctx.fillStyle = PX_TILES.hierba; ctx.fillRect(0, 0, 40, 24);
    pxHerrSel('lapiz'); pxColor = PX_TILES.camino;
    pxPintaPaletaEsc(); pxPintar();
    pxStat('🗺️ Escenario 40×24 = mundo de 400×240 px. Pinta zonas, marca el héroe 🧍 y bayas 🍊, y envía.');
  } else { pxNuevo(); pxPintaPaleta(); }
}
function pxPintaPaletaEsc(){
  const caja = document.getElementById('pxPaleta');
  caja.innerHTML = ''; caja.style.maxWidth = 'none';
  Object.entries(PX_TILES).forEach(([nom, c]) => {
    const d = document.createElement('div');
    d.className = 'px-col' + (c === pxColor ? ' sel' : '');
    d.dataset.c = c; d.style.background = c; d.title = nom;
    d.addEventListener('click', () => { pxColor = c; pxHerrSel('lapiz'); document.querySelectorAll('#pxPaleta .px-col').forEach(el => el.classList.toggle('sel', el === d)); });
    caja.appendChild(d);
  });
}
function pxClasificaCelda(x, y){
  const d = pxLienzo().getImageData(x, y, 1, 1).data;
  if(d[3] === 0) return null;
  const hex = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
  for(const [nom, c] of Object.entries(PX_TILES)) if(c.toLowerCase() === hex.toLowerCase()) return nom;
  return null;
}
function pxExportarEscenario(){
  const cols = document.getElementById('pxCanvas').width, rows = document.getElementById('pxCanvas').height;
  const zonas = []; let spawn = null; const bayas = [];
  for(let y = 0; y < rows; y++){
    let x = 0;
    while(x < cols){
      const t = pxClasificaCelda(x, y);
      if(t === 'spawn' && !spawn){ spawn = { x: x * 10 + 5, y: y * 10 + 5 }; x++; continue; }
      if(t === 'baya'){ bayas.push({ nombre: 'baya', x: x * 10 + 5, y: y * 10 + 5, cura: 4, reaparece: true }); x++; continue; }
      if(!t){ x++; continue; }
      let w = 1;
      while(x + w < cols && pxClasificaCelda(x + w, y) === t) w++;
      zonas.push({ tipo: t, x: x * 10, y: y * 10, w: w * 10, h: 10, color: PX_TILES[t] });
      x += w;
    }
  }
  if(!spawn) spawn = { x: 30, y: Math.floor(rows * 5) };
  return {
    nombre: (document.getElementById('pxNombre').value.trim() || 'Mi escenario') + ' (pintado)',
    plantilla: 'rpg',
    jugador: { x: spawn.x, y: spawn.y, velocidad: 85, color: '#f43f5e', vidas: 3 },
    mundo: { ancho: cols * 10, alto: rows * 10, fondo: '#3a8d43', zonas },
    npcs: [],
    objetos: bayas,
    criaturas: [{ nombre: 'Guardián del mapa', x: Math.floor(cols * 5), y: 20, color: '#a855f7', hp: 12, ataque: 3, velocidad: 12, movil: true, jefe: true, rango: 60 }],
    encuentros: [{ nombre: 'Slime salvaje', color: '#16a34a', hp: 4, ataque: 1, zona: 'hierba', probabilidad: 0.3 }],
    capturas: 3,
    meta: { tipo: 'jefe', texto: 'Derrota al Guardián del mapa' },
  };
}
function pxMapaTiled(){
  const juego=pxExportarEscenario(), mundo=juego.mundo;
  let id=1;
  const objeto=(nombre,x,y,w,h)=>({id:id++,name:nombre,type:nombre,x,y,width:w,height:h,rotation:0,visible:true});
  const capa=(id,name,objects)=>({id,name,type:'objectgroup',draworder:'topdown',x:0,y:0,opacity:1,visible:true,objects});
  const zonas=mundo.zonas.map(z=>objeto(z.tipo,z.x,z.y,z.w,z.h));
  const puntos=[{nombre:'Inicio',...juego.jugador},...juego.objetos,...juego.criaturas]
    .map(p=>({...objeto(p.nombre,p.x,p.y,0,0),point:true}));
  const mapa={type:'map',version:'1.10',orientation:'orthogonal',renderorder:'right-down',infinite:false,
    width:mundo.ancho/10,height:mundo.alto/10,tilewidth:10,tileheight:10,tilesets:[],nextlayerid:3,nextobjectid:id,
    layers:[capa(1,'Terreno',zonas),capa(2,'Entidades',puntos)]};
  downloadText(JSON.stringify(mapa,null,2),juego.nombre+'.tmj');
}
function pxEnviar(){
  const juego = pxExportarEscenario();
  try{
    vgJuego = vgValidar(juego);
    document.getElementById('vgJson').value = JSON.stringify(vgJuego, null, 2);
    pxStat('El editor antiguo de Videojuegos se retiró: PixelForge usa su propio mapa y todavía no importa escenarios de ArtForge.', 'err');
    toast('Videojuegos se retiró; el escenario se queda en ArtForge');
    forjaVer('pixelforge');
  }catch(e){ pxStat('No validó: ' + ((e && e.message) || e), 'err'); }
}
function pxGuardaFrame(){
  pxFrames[pxFrameIdx] = document.getElementById('pxCanvas').toDataURL();
  document.getElementById('pxFrameInfo').textContent = (pxFrameIdx + 1) + '/' + pxFrames.length;
}
function pxVaFrame(i){
  pxGuardaFrame();
  pxFrameIdx = (i + pxFrames.length) % pxFrames.length;
  const img = new Image();
  img.onload = () => {
    const ctx = pxLienzo(); const c = document.getElementById('pxCanvas');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    if(pxOnion && pxFrames[pxFrameIdx - 1]){
      const og = new Image();
      og.onload = () => { ctx.globalAlpha = 0.25; ctx.drawImage(og, 0, 0, c.width, c.height); ctx.globalAlpha = 1; };
      og.src = pxFrames[pxFrameIdx - 1];
    }
    pxPintar();
    document.getElementById('pxFrameInfo').textContent = (pxFrameIdx + 1) + '/' + pxFrames.length;
  };
  img.src = pxFrames[pxFrameIdx];
}
function pxFrameNuevo(){
  pxGuardaFrame();
  pxFrames.splice(pxFrameIdx + 1, 0, document.getElementById('pxCanvas').toDataURL());
  pxVaFrame(pxFrameIdx + 1);
  pxStat('Fotograma ' + (pxFrameIdx + 1) + ' creado: dibuja la variación y pulsa ▶ Animar.');
}
function pxPlayStop(){
  const b = document.getElementById('pxBtnPlay');
  if(pxPlayT){ clearInterval(pxPlayT); pxPlayT = null; b.textContent = '▶ Animar'; pxVaFrame(pxFrameIdx); return; }
  pxGuardaFrame();
  if(pxFrames.length < 2){ pxStat('Crea al menos 2 fotogramas con «＋ fotograma».', 'err'); return; }
  let i = pxFrameIdx;
  pxPlayT = setInterval(() => {
    i = (i + 1) % pxFrames.length;
    const img = new Image();
    img.onload = () => { const c = document.getElementById('pxCanvas'); const ctx = pxLienzo(); ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height); pxPintar(); document.getElementById('pxFrameInfo').textContent = (i + 1) + '/' + pxFrames.length; };
    img.src = pxFrames[i];
  }, 160);
  b.textContent = '⏸ Parar';
}
window.addEventListener('pointerup', () => { if(typeof pxModo !== 'undefined' && pxModo === 'sprite') pxGuardaFrame(); });

/* novena capa sobre renderForjas */
(function(){
  try{
    const prev = renderForjas;
    renderForjas = function(){ prev(); initPx(); };
  }catch(e){ console.warn('px·hook:', e); }
})();

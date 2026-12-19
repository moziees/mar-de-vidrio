/* ═══ MUNDOS · la parte de la casa ═══
   Abre el motor de juegos (estudios/mundos.html) en una ventana de la casa, AISLADO (sandbox):
   el juego no ve tu casa, ni tus archivos, ni la terminal.
   Las piezas que pides a la IA se guardan en tu carpeta «ver», en creaciones/juegos/<juego>/*.js,
   con ver.crear (que nunca pisa ni borra y lo declara en REGISTRO_IA.md). Mundos las carga desde ahí.
   Guardar un mundo también va a «ver» (creaciones/juegos/mundos-guardados/). Nada se borra. */
const MDV_MUNDOS_API = 'API de piezas (JavaScript; recibe el objeto «mundo»): ' +
  'mundo.bloque(x,y,z,color) · mundo.quitarBloque(x,y,z) · mundo.caja(x,y,z,ancho,alto,fondo,color,conChoque) · ' +
  'mundo.coche(x,z,color,conTrafico) → {mover(x,z)} · mundo.persona(x,z,color) → {mover(x,z)} · ' +
  'mundo.alPulsar("g", fn) · mundo.cadaFotograma(dt => …) · mundo.jugador() → {x,z,enCoche} · mundo.teletransportar(x,z) · mundo.dinero(n) · ' +
  'mundo.mision(texto,x,z,premio) · mundo.aviso(texto,ms) · mundo.cielo(0x223344) · mundo.modo("construir"|"ciudad") · mundo.THREE. ' +
  'Colores como 0xff0000. La ciudad mide 360×360 (de -180 a 180); calles cada 40.';
let mdvMundosJuego = '';

/* Mundos se abre en la MISMA ventana de forja que todas las demás (FORJAS_VENTANAS + abrirModuloSocial). */
function mdvMundosConstruir(cuerpo){
  cuerpo.dataset.mundos = 'raiz';
  cuerpo.style.cssText = 'display:flex;flex-direction:column;padding:0;overflow:hidden;min-height:0;flex:1';
  const info = document.createElement('div'); info.dataset.mundos = 'info'; info.setAttribute('aria-live', 'polite');
  info.style.cssText = 'font-size:12px;padding:6px 12px;color:var(--text-muted)';
  info.textContent = 'Pide piezas a la IA en el chat («hazme una pieza para Mundos: …»). Se guardan en tu carpeta «ver» y se cargan con «Cargar piezas».';
  const marco = document.createElement('iframe');
  marco.title = 'Mundos'; marco.src = 'estudios/mundos.html';
  /* Aislado: puede ejecutar el juego y capturar el ratón, nada más (sin acceso a la casa). */
  marco.setAttribute('sandbox', 'allow-scripts allow-pointer-lock');
  marco.style.cssText = 'flex:1;width:100%;border:0;min-height:520px';
  /* Jugar con amigos: la misma sala P2P cifrada de Redes (misma sala y misma frase que tus amigos). */
  const red = document.createElement('div'); red.className = 'mdv-forja-fila';
  red.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:4px 12px';
  red.innerHTML = '<label style="font-size:12px">Sala <input data-mundos="sala" type="text" placeholder="mi-mundo" style="width:130px"></label>' +
    '<label style="font-size:12px">Frase <input data-mundos="frase" type="password" placeholder="la que compartes con tus amigos" style="width:190px"></label>' +
    '<button type="button" class="mini-btn primary" data-mundos="entrar">Jugar con amigos</button>' +
    '<button type="button" class="mini-btn" data-mundos="publicar">Publicar en el Muro</button>' +
    '<output data-mundos="red" aria-live="polite" style="font-size:12px"></output>';
  red.querySelector('[data-mundos="entrar"]').addEventListener('click', () => mdvMundosEntrarSala(red).catch(e => mdvMundosRedEstado(e.message)));
  red.querySelector('[data-mundos="publicar"]').addEventListener('click', () => mdvMundosPedirFoto());
  cuerpo.append(info, red, marco);
}
function mdvMundosVentana(){
  if(typeof FORJAS_VENTANAS !== 'undefined' && typeof abrirModuloSocial === 'function'){
    if(!FORJAS_VENTANAS.mundos) FORJAS_VENTANAS.mundos = {titulo:'Mundos · ciudad abierta y construir', montar:panel => { const raiz = document.createElement('div'); panel.appendChild(raiz); mdvMundosConstruir(raiz); }};
    abrirModuloSocial('forja-mundos');
    return document.querySelector('[data-mundos="raiz"]');
  }
  /* Reserva sin el sistema de ventanas: ventana propia. */
  let v = document.getElementById('mdv-mundos');
  if(v){ v.hidden = false; return v; }
  v = document.createElement('section'); v.id = 'mdv-mundos'; v.className = 'mdv-win normal mdv-modulo';
  const cuerpo = document.createElement('div'); cuerpo.className = 'mdv-win-body'; v.append(cuerpo); document.body.appendChild(v);
  mdvMundosConstruir(cuerpo);
  return v;
}
function mdvMundosRedEstado(t){ const o = document.querySelector('[data-mundos="raiz"] [data-mundos="red"]'); if(o) o.textContent = t; }
async function mdvMundosEntrarSala(fila){
  const sala = fila.querySelector('[data-mundos="sala"]').value.trim(), frase = fila.querySelector('[data-mundos="frase"]').value;
  if(!sala || !frase.trim()) throw Error('Pon la sala y la frase: las mismas que tus amigos.');
  const iSala = document.getElementById('p2pSala'), iFrase = document.getElementById('p2pFrase');
  if(!iSala || !iFrase || typeof redConectar !== 'function') throw Error('Redes P2P no está cargada en esta casa.');
  iSala.value = sala; iFrase.value = frase;
  mdvMundosRedEstado('Conectando a la sala «' + sala + '»…');
  await redConectar();
  mdvMundosAvisarRed();
}
/* Cada poco le dice al juego si hay sala y cómo te llamas (tu perfil). La clave NO entra en el juego. */
function mdvMundosAvisarRed(){
  const marco = mdvMundosMarco(); if(!marco) return;
  const conectado = !!globalThis.mdvP2P?.connected, pares = globalThis.mdvP2P?.peers || 0;
  let nombre = 'Jugador'; try{ nombre = typeof redQuien === 'function' ? redQuien() : nombre; }catch(_){}
  const servidor = !!globalThis.MDVNexoServidor?.estado?.().activo;
  marco.contentWindow?.postMessage({tipo:'mundos-red', conectado, nombre, servidor}, '*');
  mdvMundosRedEstado(conectado ? 'En sala P2P cifrada · ' + pares + ' amigo(s) conectado(s)' : 'Sin sala: pon sala y frase y pulsa «Jugar con amigos».');
}
setInterval(() => { const m = mdvMundosMarco(); if(m && m.offsetParent !== null) mdvMundosAvisarRed(); }, 1500);
/* Publicar en el Muro: foto del juego a la Galería y publicación con tu perfil. Siempre te pregunta
   antes, y NUNCA pone la frase de la sala (solo su nombre, si quieres invitar). */
function mdvMundosPedirFoto(){ const m = mdvMundosMarco(); if(m) m.contentWindow.postMessage({tipo:'mundos-foto'}, '*'); }
async function mdvMundosPublicar(d){
  if(typeof redPublicarCreacion !== 'function' || typeof galGuardar !== 'function') throw Error('Redes o Galería no están cargadas.');
  if(typeof currentProfile === 'function' && !currentProfile()?.id) throw Error('Activa o crea un perfil antes de publicar.');
  const sala = document.querySelector('[data-mundos="raiz"] [data-mundos="sala"]')?.value.trim() || '';
  const juego = mdvMundosJuego || 'ciudad abierta';
  const texto = '🎮 Mi mundo en Mar de Vidrio: ' + juego + (d.equipo > 1 ? ' · jugando ' + d.equipo + ' amigos' : '') + (d.dinero ? ' · ' + d.dinero + ' monedas' : '') +
    (sala ? '\n¿Jugamos? Sala «' + sala + '» (la frase te la doy por privado).' : '');
  if(!confirm('¿Publicar esto en el Muro con tu perfil?\n\n' + texto + '\n\nSe adjunta una foto del juego (se guarda también en tu Galería). La frase de la sala NO se publica.')) return;
  const blob = await (await fetch(d.foto)).blob();
  const pieza = await galGuardar({kind:'image', blob, nombre:'mundos-' + Date.now() + '.jpg', prov:'Mundos', t:Date.now()});
  const comunidad = (typeof redSocialSala !== 'undefined' && redSocialSala?.id) || '', canal = (typeof redSocialSala !== 'undefined' && redSocialSala?.canal) || '';
  const post = await redPublicarCreacion(texto, pieza, 'Juego', comunidad, false, '', canal);
  try{ redPinta?.(); redSocialDifundir?.(post); }catch(_){}
  mdvMundosRedEstado('Publicado en el Muro con su foto.');
  return post;
}
function mdvMundosMarco(){ return document.querySelector('[data-mundos="raiz"] iframe'); }
function mdvMundosInfo(t){ const i = document.querySelector('[data-mundos="raiz"] [data-mundos="info"]'); if(i) i.textContent = t; }

/* Lee las piezas de creaciones/juegos/<juego>/ (o de todos los juegos si no se dice cuál). */
async function mdvMundosLeerPiezas(juego){
  if(!globalThis.MDVVer) throw Error('Falta la carpeta «ver».');
  const base = 'creaciones/juegos' + (juego ? '/' + juego : '');
  const piezas = [];
  const recorrer = async (ruta, nivel) => {
    let lista;
    try{ lista = await MDVVer.listar({ruta}); }catch(_){ return; }
    for(const it of lista.items){
      const r = ruta + '/' + it.nombre;
      if(it.tipo === 'carpeta' && nivel < 3 && it.nombre !== 'mundos-guardados') await recorrer(r, nivel + 1);
      else if(/\.js$/i.test(it.nombre)){ const l = await MDVVer.leer({ruta:r}); if(typeof l.texto === 'string') piezas.push({nombre:r.replace(/^creaciones\/juegos\//, ''), codigo:l.texto}); }
    }
  };
  await recorrer(base, 0);
  return piezas;
}
async function mdvMundosEnviarPiezas(juego){
  const marco = mdvMundosMarco(); if(!marco) return {ok:false, error:'Mundos no está abierto'};
  const piezas = await mdvMundosLeerPiezas(juego);
  if(!piezas.length){ mdvMundosInfo('No hay piezas en «ver»/creaciones/juegos' + (juego ? '/' + juego : '') + '. Pídeselas a la IA.'); return {ok:true, piezas:0}; }
  marco.contentWindow.postMessage({tipo:'mundos-piezas', piezas}, '*');
  mdvMundosInfo('Cargando ' + piezas.length + ' pieza(s): ' + piezas.map(p => p.nombre).join(', '));
  return {ok:true, piezas:piezas.length, nombres:piezas.map(p => p.nombre)};
}
window.addEventListener('message', async e => {
  const marco = mdvMundosMarco();
  if(!marco || e.source !== marco.contentWindow) return;      // solo nuestra ventana de Mundos
  const d = e.data || {};
  try{
    if(d.tipo === 'mundos-listo' && mdvMundosJuego) await mdvMundosEnviarPiezas(mdvMundosJuego);
    if(d.tipo === 'mundos-pedir-piezas') await mdvMundosEnviarPiezas(mdvMundosJuego);
    if(d.tipo === 'mundos-guardar' && d.datos?.formato === 'mdv-mundo-1'){
      const r = await MDVVer.crear({nombre:'juegos/mundos-guardados/mundo-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json', contenido:JSON.stringify(d.datos), para:'Mundo guardado por ti desde Mundos', ia:'Tú (desde Mundos)'});
      mdvMundosInfo('Mundo guardado en «ver»: ' + r.ruta);
    }
    if(d.tipo === 'mundos-foto-lista' && /^data:image\/jpeg;base64,/.test(d.foto || '')) await mdvMundosPublicar(d);
    if(d.tipo === 'mundos-piezas-ok') mdvMundosInfo('Piezas cargadas: ' + (d.cargadas || []).join(', '));
    if(d.tipo === 'mundos-error') mdvMundosInfo('Una pieza tiene un error: ' + d.error + ' (pide a la IA que la arregle en una copia limpia).');
  }catch(err){ mdvMundosInfo(err.message); if(typeof toast === 'function') toast(err.message, 'err'); }
});
function mdvAbrirMundos(juego){
  mdvMundosJuego = String(juego || '').replace(/[^\w .-]/g, '').trim();
  mdvMundosVentana();
  if(mdvMundosJuego) mdvMundosEnviarPiezas(mdvMundosJuego).catch(e => mdvMundosInfo(e.message));
  return {ok:true, juego:mdvMundosJuego || '(sin juego: ciudad y construir)'};
}
globalThis.mdvAbrirMundos = mdvAbrirMundos;
function mdvMundosRegistrar(){
  globalThis.MDVMundos = {abrir:input => mdvAbrirMundos(input?.juego || input), cargar:input => mdvMundosEnviarPiezas(input?.juego || mdvMundosJuego), api:() => MDV_MUNDOS_API};
  globalThis.MDVForjaOro?.register({id:'mundos', name:'Mundos (juegos)', file:'estudios/mundos.js', capabilities:[
    {id:'mundos.abrir', label:'Abrir Mundos (ciudad abierta y construir) con las piezas de un juego de la carpeta «ver». input: {"juego":"mi-ciudad"}. Para CREAR una pieza usa ver.crear con nombre "juegos/<juego>/<pieza>.js". ' + MDV_MUNDOS_API, handler:'MDVMundos.abrir', tags:['juego','videojuego','mundos','ciudad','construir','roblox'], inputs:['juego?'], outputs:['ventana']},
    {id:'mundos.cargar', label:'Recargar en Mundos las piezas del juego abierto (después de crear o rehacer una pieza).', handler:'MDVMundos.cargar', tags:['juego','mundos','piezas'], inputs:['juego?'], outputs:['json']}
  ]});
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mdvMundosRegistrar); else mdvMundosRegistrar();

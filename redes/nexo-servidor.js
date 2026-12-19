/* ═══ SERVIDOR DEL NEXO ═══
   El Nexo (tu red social) aloja las salas y los juegos para tus amigos, sobre la sala P2P cifrada de siempre.
   Quien ENCIENDE el servidor del Nexo hace de servidor de la sala:
   - lleva el estado del mundo: quién está, los bloques y la misión del equipo;
   - pone LÍMITES: jugadores por sala, mensajes por segundo por jugador, bloques totales; aparta al que abusa;
   - DECIDE lo que cuenta: los bloques y las misiones pasan por él antes de llegar a los demás;
   - pone al día a quien llega tarde, mandándole el mundo entero.
   La frase de la sala nunca sale de tu casa ni entra en el juego. */
(function(W){
  'use strict';
  const LIMITES = {jugadores:32, mensajesPorSegundo:30, bloques:20000, avisosAntesDeApartar:3};
  const S = {activo:false, sala:'', jugadores:new Map(), apartados:new Set(), bloques:new Map(), mision:null, reloj:null, desde:0};
  const estado = t => { const o = document.getElementById('nexoServidorEstado'); if(o) o.textContent = t; };
  const marcoMundos = () => document.querySelector('[data-mundos="raiz"] iframe');
  /* A los demás por la sala cifrada, y a mi propio Mundos (la sala no me devuelve lo que yo envío). */
  async function difundir(canal, datos){
    try{ if(W.mdvP2P?.connected) await W.mdvP2P.send(canal, datos); }catch(_){}
    try{ marcoMundos()?.contentWindow?.postMessage({type:'mdv:p2p:recv', channel:canal, data:datos, peer:'nexo'}, '*'); }catch(_){}
  }
  function cubo(){ return {fichas:LIMITES.mensajesPorSegundo, ultimo:Date.now(), avisos:0}; }
  function tomar(j){
    const ahora = Date.now(); j.cubo.fichas = Math.min(LIMITES.mensajesPorSegundo, j.cubo.fichas + (ahora - j.cubo.ultimo) / 1000 * LIMITES.mensajesPorSegundo); j.cubo.ultimo = ahora;
    if(j.cubo.fichas < 1){ if(++j.cubo.avisos >= LIMITES.avisosAntesDeApartar) apartar(j.id, 'manda demasiados mensajes'); return false; }
    j.cubo.fichas -= 1; return true;
  }
  function apartar(id, motivo){
    if(S.apartados.has(id)) return;
    S.apartados.add(id); const j = S.jugadores.get(id); S.jugadores.delete(id);
    difundir('nexo:fuera', {id, motivo}); pintar();
    if(typeof toast === 'function') toast('Servidor del Nexo: apartado ' + (j?.nombre || id) + ' (' + motivo + ')');
  }
  const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : null; };
  const texto = (v, max) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, max);

  /* Llega un mensaje de juego (de un amigo o de mi propio Mundos). */
  function recibir(canal, d){
    if(!S.activo || !d || typeof d !== 'object') return;
    const id = texto(d.id, 24); if(!id || S.apartados.has(id)) return;
    let j = S.jugadores.get(id);
    if(!j){
      if(canal !== 'mundos') return;
      if(S.jugadores.size >= LIMITES.jugadores){ difundir('nexo:lleno', {id, jugadores:LIMITES.jugadores}); return; }
      j = {id, nombre:texto(d.nombre, 24) || 'Amigo', cubo:cubo(), visto:Date.now()};
      S.jugadores.set(id, j);
      /* El que llega tarde recibe el mundo entero. */
      difundir('nexo:mundo', {para:id, bloques:[...S.bloques.entries()].slice(0, LIMITES.bloques), mision:S.mision});
      pintar();
    }
    j.visto = Date.now();
    if(!tomar(j)) return;
    if(canal === 'mundos'){ j.nombre = texto(d.nombre, 24) || j.nombre; j.x = num(d.x, -250, 250); j.z = num(d.z, -250, 250); return; }
    if(canal === 'mundos-bloque-pide'){
      const p = String(d.k || '').split(',').map(Number);
      if(p.length !== 3 || p.some(n => !Number.isInteger(n)) || Math.abs(p[0]) > 250 || p[1] < 0 || p[1] > 120 || Math.abs(p[2]) > 250) return;
      const k = p.join(',');
      if(d.color == null){ if(!S.bloques.delete(k)) return; }
      else{ const c = num(d.color, 0, 0xffffff); if(c === null) return; if(!S.bloques.has(k) && S.bloques.size >= LIMITES.bloques) return; S.bloques.set(k, Math.round(c)); }
      difundir('mundos-bloque', {id:'nexo', k, color:d.color == null ? null : S.bloques.get(k), por:j.id});
    }
    if(canal === 'mundos-mision-oficial' && d.mision){ S.mision = d.mision; }
  }
  function pintar(){
    const lista = document.getElementById('nexoServidorJugadores'); if(!lista) return;
    lista.replaceChildren();
    for(const j of S.jugadores.values()){ const li = document.createElement('li'); li.textContent = j.nombre + (j.x != null ? ' · en (' + Math.round(j.x) + ', ' + Math.round(j.z) + ')' : ''); lista.appendChild(li); }
    estado(S.activo ? 'Servidor del Nexo ENCENDIDO · sala «' + S.sala + '» · ' + S.jugadores.size + ' jugador(es) · ' + S.bloques.size + ' bloques' : 'Servidor del Nexo apagado.');
  }
  async function encender(sala, frase){
    sala = texto(sala, 40);
    if(!sala || !String(frase || '').trim()) throw Error('Pon la sala y la frase que vas a dar a tus amigos.');
    const iS = document.getElementById('p2pSala'), iF = document.getElementById('p2pFrase');
    if(!iS || !iF || typeof W.redConectar !== 'function') throw Error('Redes P2P no está cargada en esta casa.');
    if(!W.mdvP2P?.connected || W.mdvRedP2PContext?.().sala !== sala){ iS.value = sala; iF.value = frase; await W.redConectar(); }
    S.activo = true; S.sala = sala; S.desde = Date.now();
    clearInterval(S.reloj);
    S.reloj = setInterval(() => {
      if(!S.activo) return;
      for(const [id, j] of S.jugadores) if(Date.now() - j.visto > 8000) S.jugadores.delete(id);
      difundir('nexo:hola', {servidor:true, sala:S.sala, jugadores:S.jugadores.size, limites:LIMITES});
      pintar();
    }, 2000);
    difundir('nexo:hola', {servidor:true, sala:S.sala, jugadores:0, limites:LIMITES});
    pintar();
    return {ok:true, sala};
  }
  function apagar(){ S.activo = false; clearInterval(S.reloj); difundir('nexo:adios', {servidor:false}); S.jugadores.clear(); pintar(); return {ok:true}; }

  /* Escucha: mensajes de los amigos (sala cifrada) y los de mi propio Mundos. */
  function enganchar(){
    if(W.mdvP2P?.on && !S.enganchado){ S.enganchado = true; W.mdvP2P.on('*', (data, meta) => recibir(meta?.channel || '', data)); }
  }
  W.addEventListener('message', e => {
    const d = e.data || {}; const m = marcoMundos();
    if(d.type === 'mdv:p2p:send' && m && e.source === m.contentWindow) recibir(String(d.channel || ''), d.data);
  });
  function montar(){
    enganchar();
    const host = document.getElementById('nexoCompartir');
    if(!host || document.getElementById('nexoServidor')) return;
    const caja = document.createElement('fieldset'); caja.id = 'nexoServidor'; caja.className = 'mdv-recursos';
    caja.innerHTML = '<legend>Servidor del Nexo · salas y juegos para tus amigos</legend>' +
      '<p class="nexo-note">Tu Mar de Vidrio hace de servidor de la sala: lleva el mundo, pone los límites y pone al día a quien llega tarde. ' +
      'Tus amigos entran en Mundos con la misma sala y la misma frase. La frase no sale de tu casa.</p>' +
      '<div class="nexo-btns"><input id="nexoServidorSala" class="nexo-input" placeholder="sala (p. ej. mi-mundo)" style="max-width:180px">' +
      '<input id="nexoServidorFrase" class="nexo-input" type="password" placeholder="frase para tus amigos" style="max-width:220px">' +
      '<button type="button" class="nexo-btn" id="nexoServidorEncender">Encender servidor</button>' +
      '<button type="button" class="nexo-btn" id="nexoServidorApagar">Apagar</button></div>' +
      '<output id="nexoServidorEstado" class="nexo-note" aria-live="polite">Servidor del Nexo apagado.</output><ul id="nexoServidorJugadores" class="nexo-note"></ul>';
    host.appendChild(caja);
    document.getElementById('nexoServidorEncender').onclick = () => encender(document.getElementById('nexoServidorSala').value, document.getElementById('nexoServidorFrase').value).catch(e => estado(e.message));
    document.getElementById('nexoServidorApagar').onclick = apagar;
  }
  W.MDVNexoServidor = {encender, apagar, estado:() => ({activo:S.activo, sala:S.sala, jugadores:[...S.jugadores.values()].map(j => j.nombre), bloques:S.bloques.size, apartados:[...S.apartados]}), _recibir:recibir, LIMITES};
  /* Se da de alta para la IA cuando la casa ya ha cargado (la lista de capacidades llega después). */
  function registrar(){
    W.MDVForjaOro?.register?.({id:'nexo-servidor', name:'Servidor del Nexo', file:'redes/nexo-servidor.js', capabilities:[
      {id:'nexo.servidor_estado', label:'Estado del servidor del Nexo: sala, jugadores, bloques y apartados.', handler:'MDVNexoServidor.estado', tags:['nexo','servidor','sala','juego'], outputs:['json']}
    ]});
  }
  const arrancar = () => { montar(); registrar(); setTimeout(enganchar, 1500); };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})(globalThis);

/* ═══ FORJAS (PubliForge) COMO LAS DEMÁS FORJAS DE MAR DE VIDRIO ═══
   Cada botón de la barra de forjas abre su forja en una ventana de forja de la casa (abrirModuloSocial,
   igual que el resto): mismo título, «Archivos del proyecto», «Galería Multimedia» y recursos compartidos.
   Sin pestañas, sin iframes, sin segundo servidor y sin llamadas fuera: la IA es el modelo activo de la
   casa, elegido en «Motores y modelos». El código compilado está en PubliForge/dist-mdv/. */

const MDV_FORJAS_SCRIPT = 'PubliForge/dist-mdv/forjas-mdv.js';
const MDV_FORJAS_TITULOS = {
  hub: 'PubliForge', library: 'Bibliotecas', pixel2d: 'Videojuegos', artforge: 'ArtForge',
  scene3d: 'Estudio 3D', ultraforge: 'UltraForge', forjasparty: 'Forjas Party 3D',
  narraforge: 'NarraForge', calcoforge: 'CalcoForge · Calco 2D', webtoon: 'Webtoons', mundoforge: 'MundoForge',
  tiempoforge: 'TiempoForge', motorforge: 'MotorForge', oficioforge: 'OficioForge', ojos: 'Ojos',
  gitforge: 'GitForge', musica: 'Música', graphic: 'Gráfica', video: 'Vídeo', campaign: 'Campaña',
  odisea: 'Odisea', iliada: 'Ilíada', nexo: 'Nexo'
};
let mdvForjasCarga = null;
let mdvForjasHost = null;     /* un solo estudio vivo: se lleva a la ventana de la forja que abres */
let mdvForjaActual = '';

/* Lo que las forjas pueden pedir a Mar de Vidrio. Se publica antes de cargar su código. */
globalThis.__MDV_FORJAS__ = {
  baseForjas: 'PubliForge/dist-mdv/',
  urlMarDeVidrio: location.pathname,
  tokenTerminal(){ try{ return sessionStorage.getItem('mdv_term_token') || ''; }catch(_){ return ''; } },
  abrirMotores(){ if(typeof openEngineModal === 'function') openEngineModal(); },
  /* Terminal de la casa: la consola de las forjas usa esta misma, y las órdenes de sus IAs pasan por el Escudo. */
  terminal: {
    async estado(){
      const T = globalThis.mdvTerminal;
      if(!T) return {activa:false, error:'La terminal de la casa no está cargada.'};
      const e = await T.consultarEstado();
      return {activa: e.activa === true, raiz: e.raiz, error: e.error};
    },
    async ejecutar(cmd, opts){
      const T = globalThis.mdvTerminal;
      if(!T) throw new Error('La terminal de la casa no está cargada.');
      const r = await T.ejecutar(cmd, {origen: opts && opts.origen === 'ia' ? 'ia' : 'usuario', cwd: opts && opts.cwd});
      return {output: String(r.salida || '').trim(), exitCode: String(r.codigo)};
    },
    async parar(){ await globalThis.mdvTerminal?.parar?.(); },
    escudo(){ try{ return ({read:'Solo leer', ask:'Bajo confirmación', auto:'Control total'})[wsMode] || 'Bajo confirmación'; }catch(_){ return 'Bajo confirmación'; } }
  },
  /* Voz de la casa: la que tengas elegida en Mar de Vidrio (eSpeak, Piper local o tu perfil de voz). */
  async locutar(texto){
    let buf = await vozBuffer(textoParaVoz(String(texto || '')), mdvVozActual(), '+0%');
    /* Todas las escenas en el mismo formato (mono, 24 kHz): así se unen sin cambiar de velocidad ni desfasarse. */
    if(typeof mdvMono24 === 'function') buf = await mdvMono24(buf);
    const wav = await audioBufferToWavBlob(buf).arrayBuffer();
    let bin = '';
    const bytes = new Uint8Array(wav);
    for(let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  },
  /* Nombre del modelo activo de Mar de Vidrio ('' si no hay ninguno): las forjas lo enseñan tal cual. */
  modeloActivo(){
    let m = null;
    try{ m = forjaModeloActual(); }catch(_){}
    if(!m) return '';
    return typeof mdvNfNombre === 'function' ? mdvNfNombre(m) : String(m.name || m.id || '');
  },
  async pedirIA(system, prompt, signal){
    let m = null;
    try{ m = forjaModeloActual(); }catch(_){}
    if(!m) throw new Error('Elige un modelo activo en «Motores y modelos» y vuelve a pulsar.');
    const limite = AbortSignal.timeout(240000);
    const sig = signal ? AbortSignal.any([signal, limite]) : limite;
    const texto = String(system || '') + '\n\n' + String(prompt || '');
    /* Siempre a la vista a qué modelo va la petición y si sale de tu equipo. */
    const estado = mdvForjasHost?.parentElement?.querySelector('[data-forjas="estado"]');
    if(estado){
      const local = typeof mdvNfEsLocal === 'function' && mdvNfEsLocal(m);
      const nombre = typeof mdvNfNombre === 'function' ? mdvNfNombre(m) : (m.name || m.id);
      estado.textContent = 'Petición enviada a: ' + nombre + (local ? ' (local, no sale de tu equipo)' : ' (nube, el texto viaja a ese proveedor)');
      estado.hidden = false;
    }
    let t = await chatCall(m, [{ role: 'user', content: texto }], false, false, sig);
    t = (typeof stripThinking === 'function') ? stripThinking(t || '') : (t || '');
    if(!String(t).trim()) throw new Error('El modelo devolvió una respuesta vacía.');
    return String(t);
  },
  /* «Sincronizar» de las forjas: el contexto del proyecto pasa al chat de Mar de Vidrio. */
  aplicarEnvoltorio(env){
    const entrada = document.getElementById('chatInput');
    const texto = env && typeof env.handoffPrompt === 'string' ? env.handoffPrompt : JSON.stringify(env, null, 2);
    if(!entrada) return;
    entrada.value = texto;
    entrada.dispatchEvent(new Event('input', { bubbles: true }));
  }
};

function mdvCargarForjas(){
  if(globalThis.MDVForjas) return Promise.resolve(globalThis.MDVForjas);
  if(mdvForjasCarga) return mdvForjasCarga;
  mdvForjasCarga = new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = MDV_FORJAS_SCRIPT;
    s.onload = () => globalThis.MDVForjas ? ok(globalThis.MDVForjas) : mal(new Error('Las forjas no se registraron.'));
    s.onerror = () => { mdvForjasCarga = null; mal(new Error('Falta ' + MDV_FORJAS_SCRIPT + '. En la carpeta PubliForge ejecuta una vez: npm run build')); };
    document.head.appendChild(s);
  });
  return mdvForjasCarga;
}

function mdvForjaAccion(accion){
  window.dispatchEvent(new CustomEvent('mdv-forja-accion', { detail: accion }));
}

/* Zona de la forja dentro del panel de la ventana: acciones de la forja, aviso de IA y el estudio. */
function mdvForjasZona(panel){
  let zona = panel.querySelector(':scope > [data-forjas="zona"]');
  if(zona) return zona;
  panel.style.display = 'flex';
  panel.style.flexDirection = 'column';
  zona = document.createElement('div');
  zona.dataset.forjas = 'zona';
  zona.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:560px;margin-top:8px';
  const acciones = document.createElement('div');
  acciones.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px';
  for(const [texto, accion] of [['Inicio de forjas','inicio'],['Bibliotecas','bibliotecas'],['Deshacer','deshacer'],['Rehacer','rehacer'],['Exportar','exportar'],['Consola de la forja','terminal']]){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mini-btn'; b.textContent = texto;
    b.addEventListener('click', () => mdvForjaAccion(accion));
    acciones.appendChild(b);
  }
  const motores = document.createElement('button');
  motores.type = 'button'; motores.className = 'mini-btn'; motores.textContent = 'Motores y modelos';
  motores.addEventListener('click', () => globalThis.__MDV_FORJAS__.abrirMotores());
  acciones.appendChild(motores);
  const estado = document.createElement('output');
  estado.dataset.forjas = 'estado';
  estado.setAttribute('aria-live', 'polite');
  estado.style.cssText = 'font-size:12px;color:var(--text-muted);margin-bottom:4px';
  estado.textContent = 'Cargando la forja…';
  zona.append(acciones, estado);
  panel.appendChild(zona);
  return zona;
}

/* ═══ UNA FORJA, UNA VENTANA ═══
   Cada forja tenía dos versiones: la nueva (PubliForge) y la de la casa (la que usa la IA como motor:
   OCR, MIDI, Git real, PC/Galería/Redes/P2P…). Ahora es una sola ventana con dos pestañas:
   «Estudio» (la nueva) y «Herramientas de la casa» (lo de la vieja). Ningún camino abre ya la vieja
   aparte: botones, Galería e IA llegan a esta misma ventana. */
const MDV_FORJA_CASA = {
  pixel2d: ['vjuegos'], narraforge: ['narra'], tiempoforge: ['tiempo'], motorforge: ['motor'],
  oficioforge: ['oficio'], mundoforge: ['mundo'], ojos: ['ojos'], gitforge: ['git'],
  artforge: ['pixel', 'pixelforge'], musica: ['musica'], ultraforge: ['ultraforge'],
  /* El PubliForge y el Webtoons de la casa (carrusel, audiencia, salas, presentador con voz). */
  hub: ['media:publiforge'], webtoon: ['media:webtoon'],
  /* CalcoForge: la animación con voz de la casa (la misma que usa la IA con animacion.crear). */
  calcoforge: ['calco:animacion']
};
const MDV_FORJA_DE_CASA = Object.fromEntries(Object.entries(MDV_FORJA_CASA).flatMap(([modo, viejas]) => viejas.map(v => [v, modo])));
globalThis.MDV_FORJA_DE_CASA = MDV_FORJA_DE_CASA;

/* Para la parte de la casa al salir de ella (juego, bucle de música, vídeos). */
function mdvForjaCasaPausar(modo){
  for(const v of MDV_FORJA_CASA[modo] || []){
    try{
      if(v === 'vjuegos' && typeof vgParar === 'function') vgParar();
      if(v === 'musica' && typeof mzT !== 'undefined' && mzT !== null && typeof mzPlayStop === 'function') mzPlayStop();
    }catch(_){}
  }
}

/* Forjas que se ven en UNA SOLA VISTA (sin pestañas): arriba el estudio, debajo las herramientas de la casa. */
const MDV_FORJA_UNA_VISTA = new Set(['ojos', 'webtoon']);
function mdvForjaVista(panel, modo, vista){
  const unaVista = MDV_FORJA_UNA_VISTA.has(modo);
  const zona = mdvForjasZona(panel);
  const pestanas = zona.querySelector('[data-forjas="pestanas"]');
  const casa = zona.querySelector('[data-forjas="casa"]');
  if(!pestanas || !casa) return;
  pestanas.hidden = unaVista;
  const enCasa = vista === 'casa';
  if(!enCasa) mdvForjaCasaPausar(modo);
  pestanas.querySelectorAll('button').forEach(b => {
    const on = b.dataset.vista === vista;
    b.classList.toggle('primary', on); b.setAttribute('aria-selected', String(on));
  });
  casa.hidden = unaVista ? false : !enCasa;
  casa.style.flex = unaVista ? '0 0 auto' : '1';
  if(unaVista) zona.style.overflow = 'auto';
  if(mdvForjasHost && mdvForjasHost.parentElement === zona){ mdvForjasHost.hidden = unaVista ? false : enCasa; mdvForjasHost.style.flex = unaVista ? '0 0 62vh' : '1'; }
  zona.dataset.vista = vista;
  if(!enCasa && !unaVista) return;
  if(typeof renderForjas === 'function') renderForjas();
  for(const v of MDV_FORJA_CASA[modo] || []){
    if(v.startsWith('media:')){ globalThis.MDVMediaForge?.open(v.slice(6), casa); continue; }
    if(v === 'calco:animacion'){ if(!casa.querySelector('[data-calco="animacion"]')) mdvCalcoCasa(casa); continue; }
    const spec = typeof FORJAS_VENTANAS !== 'undefined' && FORJAS_VENTANAS[v];
    if(!spec) continue;
    if(v === 'musica' && typeof initMz === 'function') initMz();
    const contenido = spec.contenido && document.getElementById(spec.contenido);
    if(contenido){
      if(contenido.parentElement !== casa) casa.appendChild(contenido);
      contenido.hidden = false;
    }
    if(!spec.mdvCasaMontada){ try{ spec.montar?.(casa); }catch(e){ console.error(e); } spec.mdvCasaMontada = true; }
  }
}

function mdvAbrirForjaPC(modo, opciones){
  modo = modo || 'hub';
  const clave = 'pf-' + modo;
  if(!FORJAS_VENTANAS[clave]){
    FORJAS_VENTANAS[clave] = { titulo: MDV_FORJAS_TITULOS[modo] || 'Forja', montar: panel => mdvForjasZona(panel) };
  }
  /* Un solo estudio vivo: la forja anterior de PubliForge se cierra al abrir otra. */
  if(mdvForjaActual && mdvForjaActual !== clave) ocultarModuloSocial('forja-' + mdvForjaActual, false);
  abrirModuloSocial('forja-' + clave);
  mdvForjaActual = clave;
  const m = mdvModulosAbiertos.get('forja-' + clave);
  if(!m) return true;
  const zona = mdvForjasZona(m.panel);
  const estado = zona.querySelector('[data-forjas="estado"]');
  if(!mdvForjasHost){
    mdvForjasHost = document.createElement('div');
    mdvForjasHost.dataset.forjas = 'raiz';
    mdvForjasHost.style.cssText = 'flex:1;min-height:0;position:relative;border-radius:10px;overflow:hidden';
  }
  if(MDV_FORJA_CASA[modo] && !zona.querySelector('[data-forjas="pestanas"]')){
    const pestanas = document.createElement('div');
    pestanas.dataset.forjas = 'pestanas'; pestanas.setAttribute('role', 'tablist');
    pestanas.style.cssText = 'display:flex;gap:6px;margin:2px 0 6px';
    for(const [texto, vista, ayuda] of [['Estudio', 'estudio', 'La forja nueva'], ['Herramientas de la casa', 'casa', 'Lo que la forja nueva aún no hace (y con lo que trabaja la IA)']]){
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mini-btn'; b.textContent = texto; b.title = ayuda;
      b.dataset.vista = vista; b.setAttribute('role', 'tab');
      b.addEventListener('click', () => mdvForjaVista(m.panel, modo, vista));
      pestanas.appendChild(b);
    }
    const casa = document.createElement('div');
    casa.dataset.forjas = 'casa'; casa.hidden = true;
    casa.style.cssText = 'flex:1;min-height:0;overflow:auto';
    zona.insertBefore(pestanas, estado);
    zona.appendChild(casa);
  }
  if(mdvForjasHost.parentElement !== zona){
    const casa = zona.querySelector('[data-forjas="casa"]');
    zona.insertBefore(mdvForjasHost, casa || null);
  }
  mdvForjaVista(m.panel, modo, opciones && opciones.casa ? 'casa' : (zona.dataset.vista || 'estudio'));
  mdvCargarForjas().then(F => {
    F.montar(mdvForjasHost, modo);
    if(estado.textContent.startsWith('Cargando')) estado.textContent = 'La IA de esta forja es el modelo activo de Mar de Vidrio.';
  }).catch(e => { estado.textContent = e.message || String(e); });
  return true;
}

/* ═══ CALCOFORGE · HERRAMIENTAS DE LA CASA ═══
   Animación 2D con la voz de la casa: escribe la idea (y si quieres las cuatro frases) y sale un MP4 a la
   Galería. Es la misma herramienta que usa la IA del chat con animacion.crear. */
function mdvCalcoCasa(casa){
  const caja = document.createElement('fieldset');
  caja.className = 'mdv-recursos'; caja.dataset.calco = 'animacion';
  caja.style.cssText = 'display:grid;gap:8px;max-width:720px';
  caja.innerHTML = '<legend>Animación con la voz de la casa</legend>' +
    '<label style="display:grid;gap:4px;font-size:13px">Idea <input type="text" data-calco="idea" placeholder="un perro en la playa"></label>' +
    '<label style="display:grid;gap:4px;font-size:13px">Cuatro frases (opcional, una por línea: pasea, salta, saluda, se duerme)' +
    '<textarea data-calco="frases" rows="4"></textarea></label>' +
    '<div class="mdv-forja-fila"><button type="button" class="mini-btn primary" data-calco="crear">Crear animación (MP4 a la Galería)</button></div>' +
    '<output data-calco="estado" aria-live="polite" style="font-size:12px"></output>';
  const estado = caja.querySelector('[data-calco="estado"]');
  const boton = caja.querySelector('[data-calco="crear"]');
  boton.addEventListener('click', async () => {
    const idea = caja.querySelector('[data-calco="idea"]').value.trim();
    if(!idea){ estado.textContent = 'Escribe primero la idea.'; return; }
    const frases = caja.querySelector('[data-calco="frases"]').value.split('\n').map(f => f.trim()).filter(Boolean);
    boton.disabled = true; estado.textContent = 'Montando la animación…';
    try{
      const r = await mdvForjaAnimacion({idea, frases: frases.length >= 4 ? frases : undefined});
      estado.textContent = r && r.ok ? 'Lista ' + r.donde + '.' + (r.avisos && r.avisos.length ? ' ' + r.avisos.join(' ') : '') : 'No se pudo: ' + ((r && r.error) || 'sin respuesta');
    }catch(e){ estado.textContent = 'No se pudo: ' + (e.message || e); }
    finally{ boton.disabled = false; }
  });
  casa.appendChild(caja);
}

/* ═══ LAS IAs TRABAJAN EN TODAS LAS FORJAS ═══
   Capacidades forja.* del catálogo de la casa (MDVForjaOro): cualquier IA del chat (local o en la nube)
   puede ver qué forjas hay, abrirlas, leer el proyecto del estudio, cambiarlo y usar sus botones.
   Cambiar respeta el Escudo: «Solo leer» lo impide, «Bajo confirmación» pregunta y todo se puede deshacer. */
function mdvForjaIAPuente(){
  const p = globalThis.__MDV_FORJAS__?.estudio;
  if(!p) throw new Error('El estudio de forjas aún no está abierto: usa primero forja.abrir con un modo.');
  return p;
}
function mdvForjaIALista(){
  const p = globalThis.__MDV_FORJAS__?.estudio;
  return {
    forjas: Object.entries(MDV_FORJAS_TITULOS).map(([modo, titulo]) => ({modo, titulo, herramientasDeLaCasa: !!MDV_FORJA_CASA[modo]})),
    abierta: p ? p.modo() : null,
    secciones: p ? p.secciones() : 'abre una forja para ver las secciones del proyecto',
    generos2d: p ? p.generos2d() : undefined,
    generos3d: p ? p.generos3d() : undefined
  };
}
async function mdvForjaIAAbrir(modo, casa){
  modo = String(modo || 'hub');
  if(!MDV_FORJAS_TITULOS[modo]) throw new Error('Forja desconocida: ' + modo + '. Hay: ' + Object.keys(MDV_FORJAS_TITULOS).join(', '));
  mdvAbrirForjaPC(modo, {casa: casa === true || casa === 'true'});
  await mdvCargarForjas();
  for(let i = 0; i < 50 && !globalThis.__MDV_FORJAS__.estudio; i++) await new Promise(r => setTimeout(r, 100));
  return 'Abierta ' + MDV_FORJAS_TITULOS[modo] + '.';
}
function mdvForjaIALeer(seccion){ return mdvForjaIAPuente().leer(seccion ? String(seccion) : undefined); }
function mdvForjaIAPermiso(que){
  const modo = typeof wsMode !== 'undefined' ? wsMode : 'ask';
  if(modo === 'read') throw new Error('El Escudo está en «Solo leer»: no cambio la forja.');
  if(modo !== 'auto' && !confirm('Una IA quiere ' + que + '. ¿Lo permites?')) throw new Error('No lo has permitido.');
}
function mdvForjaIACambiar(seccion, datos){
  const p = mdvForjaIAPuente();
  if(typeof datos === 'string'){ try{ datos = JSON.parse(datos); }catch(_){ throw new Error('datos debe ser un objeto JSON'); } }
  mdvForjaIAPermiso('cambiar «' + seccion + '» del proyecto de la forja (' + Object.keys(datos || {}).join(', ') + ')');
  return p.cambiar(String(seccion), datos);
}
function mdvForjaIAAccion(accion){
  accion = String(accion || '');
  if(!['exportar', 'deshacer', 'rehacer', 'inicio', 'bibliotecas', 'terminal'].includes(accion)) throw new Error('Acción desconocida: ' + accion + '. Hay: exportar, deshacer, rehacer, inicio, bibliotecas, terminal.');
  mdvForjaIAPuente().accion(accion);
  return 'Hecho: ' + accion + '.';
}
function mdvForjaIAJuego2D(genero){ mdvForjaIAPermiso('preparar un juego 2D «' + genero + '» (cambia el proyecto de Videojuegos)'); return mdvForjaIAPuente().juego2d(String(genero)); }
function mdvForjaIAJuego3D(genero){ mdvForjaIAPermiso('preparar un juego 3D «' + genero + '» (cambia el proyecto de UltraForge)'); return mdvForjaIAPuente().juego3d(String(genero)); }
/* Calico 2D (forjas/pro/calico-2d.js): minijuego de cuadrícula que ya tenía manifiesto pero nadie registraba. */
function mdvCalicoIAMundo(){ return globalThis.MDVCalico2D.nuevoMundo(); }
function mdvCalicoIAHtml(mundo){
  const C = globalThis.MDVCalico2D;
  if(typeof mundo === 'string'){ try{ mundo = C.cargarEstado(mundo); }catch(_){ mundo = null; } }
  return C.html(mundo && Array.isArray(mundo.grid) ? mundo : C.nuevoMundo());
}

function mdvForjasRegistrarIA(){
  const oro = globalThis.MDVForjaOro;
  if(!oro || mdvForjasRegistrarIA.hecho) return;
  const specs = oro.directSpecs || {};
  Object.assign(specs, {
    'forja.lista': [], 'forja.abrir': ['modo', 'casa?'], 'forja.leer': ['seccion?'],
    'forja.cambiar': ['seccion', 'datos'], 'forja.accion': ['accion'],
    'forja.juego2d': ['genero'], 'forja.juego3d': ['genero'],
    'calico2d.mundo': [], 'calico2d.html': ['mundo?']
  });
  oro.register({
    id: 'forjas-estudio', name: 'Forjas (estudio)', file: 'estudios/forjas-pc.js',
    capabilities: [
      {id:'forja.lista', label:'Ver las forjas, la abierta, las secciones de su proyecto y los géneros de juego', handler:'mdvForjaIALista', tags:['forja','catalogo'], inputs:[], outputs:['lista']},
      {id:'forja.abrir', label:'Abrir una forja (modo: hub, pixel2d, narraforge, calcoforge, scene3d, webtoon, graphic, video, campaign…; casa:true abre sus herramientas de la casa)', handler:'mdvForjaIAAbrir', tags:['forja','abrir'], inputs:['modo','casa?'], outputs:['texto']},
      {id:'forja.leer', label:'Leer el proyecto del estudio (sin sección: las secciones; con sección: sus datos JSON)', handler:'mdvForjaIALeer', tags:['forja','leer','proyecto'], inputs:['seccion?'], outputs:['json']},
      {id:'forja.cambiar', label:'Cambiar campos de una sección del proyecto (datos: objeto con los campos). Pasa por el Escudo y se puede deshacer', handler:'mdvForjaIACambiar', tags:['forja','editar','proyecto'], inputs:['seccion','datos'], outputs:['texto']},
      {id:'forja.accion', label:'Pulsar un botón de la forja: exportar, deshacer, rehacer, inicio, bibliotecas, terminal', handler:'mdvForjaIAAccion', tags:['forja','accion'], inputs:['accion'], outputs:['texto']},
      {id:'forja.juego2d', label:'Preparar un juego 2D de un género (ver generos2d en forja.lista)', handler:'mdvForjaIAJuego2D', tags:['forja','juego','2d'], inputs:['genero'], outputs:['texto']},
      {id:'forja.juego3d', label:'Preparar un juego 3D de un género (ver generos3d en forja.lista)', handler:'mdvForjaIAJuego3D', tags:['forja','juego','3d'], inputs:['genero'], outputs:['texto']}
    ]
  });
  oro.register({
    id: 'calico-2d', name: 'Calico 2D', file: 'forjas/pro/calico-2d.js',
    capabilities: [
      {id:'calico2d.mundo', label:'Mundo nuevo del minijuego de cuadrícula Calico 2D', handler:'mdvCalicoIAMundo', tags:['juego','2d'], inputs:[], outputs:['mundo']},
      {id:'calico2d.html', label:'Minijuego Calico 2D jugable en un HTML (con "gallery":true se guarda en la Galería)', handler:'mdvCalicoIAHtml', tags:['juego','2d','html'], inputs:['mundo?'], outputs:['html']}
    ]
  });
  mdvForjasRegistrarIA.hecho = true;
}
/* contrato-oro.js se carga después de este archivo: se registra cuando ya está toda la página. */
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mdvForjasRegistrarIA, {once: true});
else mdvForjasRegistrarIA();

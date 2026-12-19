/* ═══ REGISTRO ÚNICO DE FORJAS ═══
   Solo FORJAS. Odisea, Ilíada y el Nexo NO son forjas (el Nexo es la red social y el servidor de la casa)
   y no están aquí: siguen con su propia ventana.
   Un solo sitio para cada forja: su nombre, qué es, su botón del menú, cómo se abre su ventana y qué
   módulos de la IA trabajan con ella. De aquí salen:
   - el MENÚ: cada botón toma de aquí su nombre, su descripción y lo que hace al pulsarlo;
   - las VENTANAS: todas se abren con mdvForja(id), que mira aquí cómo abrir cada una;
   - el CHAT: la IA lee este mismo registro (forjas.lista) y abre forjas con forjas.abrir.
   Para añadir o cambiar una forja, se toca SOLO esta lista. */
const MDV_REGISTRO_FORJAS = [
  /* ── Crear ── */
  {id:'videojuegos', nombre:'Videojuegos', boton:'tabVjuegos', ventana:['pf', 'pixel2d'], ia:['videojuegos', 'videojuegos-pro'], que:'Juegos 2D: niveles, sprites, física y exportar a HTML5.'},
  {id:'narra', nombre:'NarraForge', boton:'tabNarra', ventana:['pf', 'narraforge'], ia:['narrativa', 'narrativa-pro'], que:'Historias, novelas y libros interactivos con voz.'},
  {id:'tiempo', nombre:'TiempoForge', boton:'tabTiempo', ventana:['pf', 'tiempoforge'], ia:['tiempo'], que:'Calendarios, cronologías y planes.'},
  {id:'motor', nombre:'MotorForge', boton:'tabMotor', ventana:['pf', 'motorforge'], ia:['motor-oficio'], que:'Pequeñas aplicaciones web a medida.'},
  {id:'oficio', nombre:'OficioForge', boton:'tabOficio', ventana:['pf', 'oficioforge'], ia:['motor-oficio'], que:'Presupuestos, facturas y contratos.'},
  {id:'mundo', nombre:'MundoForge', boton:'tabMundo', ventana:['pf', 'mundoforge'], ia:['mundo'], que:'Biblias de mundos: personajes, lugares, facciones y reglas.'},
  {id:'ojos', nombre:'Ojos', boton:'tabOjos', ventana:['pf', 'ojos'], ia:['ocr', 'ocr-pro'], que:'Revisar imágenes y documentos: QA, diferencias y lectura de texto.'},
  {id:'git', nombre:'GitForge', boton:'tabGit', ventana:['pf', 'gitforge'], ia:['forjas-estudio'], que:'Repositorios y cambios de código.'},
  {id:'pixel', nombre:'ArtForge', boton:'tabPixel', ventana:['pf', 'artforge'], ia:['pixel', 'pixel-pro'], que:'Arte píxel, sprites y texturas.'},
  {id:'musica', nombre:'Música', boton:'tabMusica', ventana:['pf', 'musica'], ia:['musica', 'audio-pro'], que:'Música, pistas, mezclas y WAV.'},
  {id:'estudio3d', nombre:'Estudio 3D', boton:'tabE3D', ventana:['pf', 'scene3d'], ia:['forjas-estudio'], que:'Modelos 3D paramétricos: OBJ, STL y HTML.'},
  {id:'ultraforge', nombre:'UltraForge', boton:'tabUF', ventana:['pf', 'ultraforge'], ia:['ultraforge'], que:'64 géneros de juego, sagas y agentes de pruebas.'},
  {id:'calco', nombre:'CalcoForge', boton:'tabCalico', ventana:['pf', 'calcoforge'], ia:['calico-2d', 'voz-animacion'], que:'Animación 2D por calco, skits y escenas con voz de la casa.'},
  {id:'publiforge', nombre:'PubliForge', boton:'tabPubliForge', ventana:['pf', 'hub'], ia:['forjas-estudio'], que:'Publicidad: carruseles, piezas y presentador con voz.'},
  {id:'webtoons', nombre:'Webtoons', boton:'tabWebtoons', ventana:['pf', 'webtoon'], ia:['forjas-estudio'], que:'Cómic vertical por viñetas.'},
  {id:'grafica', nombre:'Gráfica', boton:'tabGrafica', ventana:['pf', 'graphic'], ia:['forjas-estudio'], que:'Diseño gráfico: láminas y carruseles.'},
  {id:'video', nombre:'Vídeo', boton:'tabVideoPF', ventana:['pf', 'video'], ia:['forjas-estudio', 'voz-animacion'], que:'Vídeo con locución de la casa, subtítulos y montaje.'},
  {id:'campana', nombre:'Campaña', boton:'tabCampana', ventana:['pf', 'campaign'], ia:['forjas-estudio'], que:'De una idea a la obra entregada, y la Suite Creativa Total.'},
  {id:'bibliotecas', nombre:'Bibliotecas', boton:'tabBibliotecasPF', ventana:['pf', 'library'], ia:['biblioteca'], que:'Bibliotecas de personajes, escenas y recursos.'},
  /* ── Jugar ── */
  {id:'mundos', nombre:'Mundos', boton:'tabMundos', ventana:['mundos'], ia:['mundos', 'carpeta-ver'], que:'Ciudad abierta y construir, con amigos por P2P y piezas creadas por la IA.'},
  {id:'party3d', nombre:'Forjas Party 3D', boton:'tabParty3D', ventana:['pf', 'forjasparty'], ia:['forjas-estudio'], que:'Juego de fiesta 3D con salas.'},
  /* ── Trabajo ── */
  {id:'terminal', nombre:'Terminal', boton:'tabTerminal', ventana:['funcion', 'mdvAbrirTerminal'], ia:['proyectos-terminal'], que:'La consola de tu PC, con el Escudo.'},
  {id:'proceso', nombre:'Proceso', boton:'tabProceso', ventana:['funcion', 'mdvAbrirProceso'], ia:[], que:'El proceso de trabajo de las tareas.'},
  {id:'centinela', nombre:'Centinela', boton:'tabCentinela', ventana:['funcion', 'mdvAbrirCentinela'], ia:['centinela'], que:'Revisión de seguridad de la casa.'}
];

/* Abrir cualquier forja: siempre por aquí. */
function mdvForja(id){
  const f = MDV_REGISTRO_FORJAS.find(x => x.id === id || x.boton === id);
  if(!f) throw Error('Forja desconocida: ' + id + '. Mira forjas.lista.');
  const [tipo, dato] = f.ventana;
  if(tipo === 'pf') return mdvAbrirForjaPC(dato);
  if(tipo === 'mundos') return mdvAbrirMundos();
  if(tipo === 'funcion' && typeof globalThis[dato] === 'function') return globalThis[dato]();
  throw Error('No sé abrir la forja ' + f.nombre);
}
globalThis.mdvForja = mdvForja;

/* El menú sale del registro: nombre, descripción y acción de cada botón. */
function mdvRegistroAplicarMenu(){
  for(const f of MDV_REGISTRO_FORJAS){
    const b = document.getElementById(f.boton); if(!b) continue;
    /* OJO: primero se quita el onclick del HTML y DESPUÉS se pone la acción del registro. Al revés, quitar el
       atributo borra también la acción recién puesta y el botón no hace nada (fallo de la v3.59). */
    b.removeAttribute('onclick');
    b.onclick = () => { try{ mdvForja(f.id); }catch(e){ if(typeof toast === 'function') toast(e.message, 'err'); } };
    b.title = f.nombre + ' · ' + f.que;
    const s = b.querySelector('span'); if(s) s.textContent = f.nombre;
    b.dataset.forja = f.id;
  }
}
/* Comprueba que menú, ventanas y chat no se descuadran. Devuelve la lista de problemas (vacía = todo bien). */
function mdvRegistroComprobar(){
  const problemas = [];
  const modulos = new Set((globalThis.MDVForjaOro?.list?.() || []).map(m => m.id));
  for(const f of MDV_REGISTRO_FORJAS){
    if(!document.getElementById(f.boton)) problemas.push(f.nombre + ': no está su botón «' + f.boton + '» en el menú');
    const [tipo, dato] = f.ventana;
    const abre = tipo === 'pf' ? typeof mdvAbrirForjaPC === 'function' : tipo === 'mundos' ? typeof mdvAbrirMundos === 'function' : typeof globalThis[dato] === 'function';
    if(!abre) problemas.push(f.nombre + ': no se puede abrir su ventana');
    for(const m of f.ia) if(modulos.size && !modulos.has(m)) problemas.push(f.nombre + ': la IA no tiene el módulo «' + m + '»');
  }
  return problemas;
}
function mdvRegistroLista(){
  return MDV_REGISTRO_FORJAS.map(f => ({id:f.id, nombre:f.nombre, que:f.que, modulosIA:f.ia, abrir:'forjas.abrir {"id":"' + f.id + '"}'}));
}
function mdvRegistroArrancar(){
  mdvRegistroAplicarMenu();
  globalThis.MDVRegistroForjas = {lista:mdvRegistroLista, abrir:input => { mdvForja(String(input?.id || input || '')); return {ok:true, abierta:String(input?.id || input)}; }, comprobar:mdvRegistroComprobar};
  globalThis.MDVForjaOro?.register({id:'registro-forjas', name:'Registro de forjas', file:'proyectos/registro-forjas.js', capabilities:[
    {id:'forjas.lista', label:'Lista de TODAS las forjas de la casa: qué es cada una, su id y qué módulos de la IA trabajan con ella.', handler:'MDVRegistroForjas.lista', tags:['forjas','menu','lista'], outputs:['json']},
    {id:'forjas.abrir', label:'Abrir una forja por su id (míralo en forjas.lista). input: {"id":"mundos"}', handler:'MDVRegistroForjas.abrir', tags:['forjas','abrir','ventana'], inputs:['id'], outputs:['ventana']},
    {id:'forjas.comprobar', label:'Comprobar que el menú, las ventanas y la IA coinciden con el registro.', handler:'MDVRegistroForjas.comprobar', tags:['forjas','comprobar'], outputs:['json']}
  ]});
}
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mdvRegistroArrancar); else mdvRegistroArrancar();


/* ═══════════ FORJAS · port de Oberon Max (orden README §20) ═══════════
   NarraForge: esqueleto desde estructuras y latidos del género (datos
   textuales de oberon_extraido/), la prosa la escribe el modelo ACTIVO de
   Mar de Vidrio, editable a mano antes de guardar. Sin inventar estructura. */

/* normalización de rescate: al cargar, ninguna sección vive dentro de la
   ventana flotante — todas vuelven al menú lateral, ocultas, y la ventana
   arranca cerrada. Así la primera sección que abras sale sola y limpia. */
(function(){
  try{
    const cuerpo = document.getElementById('mdvWinBody');
    const destino = document.querySelector('#panelLeft .panel-inner');
    if(cuerpo && destino){
      cuerpo.querySelectorAll('.panel-body').forEach(sec => { sec.hidden = true; destino.appendChild(sec); });
    }
    const win = document.getElementById('mdvWin');
    if(win) win.hidden = true;
  }catch(e){ console.warn('forjas·normaliza:', e); }
})();
const NF_GENEROS = {
  misterio: {
    tono: 'frases secas; toda pista se enseña antes de usarse',
    personajes: ['quien investiga', 'el sospechoso obvio', 'la testigo que calla', 'quien nada pierde'],
    beats: [
      ['la normalidad', 'el orden de siempre, con una grieta que nadie ve', 'la calle de siempre', 'día'],
      ['el aviso', 'aparece el crimen o la pregunta: algo falta', 'la comisaría', 'noche'],
      ['la primera pesquisa', 'se recogen los hechos y los primeros nombres', 'el escenario del hecho', 'día'],
      ['la pista falsa', 'todo encaja con el sospechoso equivocado', 'la sala de interrogatorios', 'noche'],
      ['el punto sin retorno', 'deja de ser un encargo: hay un segundo golpe', 'el segundo escenario', 'noche'],
      ['la confusión', 'los hechos se contradicen y quien investiga duda de sí mismo', 'el archivo', 'día'],
      ['la revelación', 'el detalle descartado era la llave; se nombra al culpable', 'la casa del culpable', 'atardecer'],
      ['el precio', 'resolver cuesta algo que no se recupera', 'el pasillo del juzgado', 'noche'],
      ['el nuevo equilibrio', 'el orden vuelve, cambiado', 'la calle de siempre', 'día'],
    ],
  },
  'ciencia-ficcion': {
    tono: 'la regla del mundo se enuncia pronto y se paga al final',
    personajes: ['quien repara las máquinas', 'la voz del sistema', 'el que quiere volver', 'quien firma los permisos'],
    beats: [
      ['el mundo y su regla', 'se enseña la tecnología y el límite que nadie cruza', 'la estación', 'día'],
      ['el fallo', 'algo se rompe en el sistema o en el pacto', 'el nivel de las máquinas', 'noche'],
      ['el dato imposible', 'aparece lo que no debería existir', 'la sala de comunicaciones', 'día'],
      ['la transgresión', 'el personaje cruza el límite prohibido', 'el sector cerrado', 'noche'],
      ['la consecuencia', 'saber tiene un precio y se cobra enseguida', 'la enfermería', 'día'],
      ['la fractura', 'la tripulación se parte en dos', 'el comedor común', 'noche'],
      ['la elección', 'entre el sistema y las personas', 'el puente de mando', 'noche'],
      ['lo que se pierde', 'se queda fuera algo del mundo viejo', 'la esclusa', 'día'],
      ['el nuevo horizonte', 'otro mundo posible, con su propia deuda', 'la escotilla exterior', 'atardecer'],
    ],
  },
  terror: {
    tono: 'lo que se muestra es corto; lo que se omite es largo',
    personajes: ['quien no quiere ver', 'el niño que sí ve', 'el vecino que sabe', 'lo que no tiene nombre'],
    beats: [
      ['la casa tranquila', 'la rutina, con una puerta que no debería cerrar', 'la cocina', 'día'],
      ['lo que no encaja', 'un objeto cambia de sitio', 'el pasillo', 'noche'],
      ['la primera aparición', 'se ve de refilón y nadie lo confirma', 'el sótano', 'noche'],
      ['la negación', 'se busca explicación y funciona un rato', 'el salón', 'día'],
      ['la invasión', 'ya no pasa sólo de noche', 'la habitación de los niños', 'noche'],
      ['la regla del mal', 'se descubre qué quiere y qué no puede cruzar', 'la biblioteca', 'día'],
      ['la huida que no funciona', 'la salida lleva al mismo sitio', 'la carretera', 'noche'],
      ['el sacrificio', 'alguien se queda para que los otros salgan', 'el umbral', 'noche'],
      ['la calma contaminada', 'la vida vuelve con una marca visible', 'la cocina', 'día'],
    ],
  },
  romance: {
    tono: 'los malentendidos nacen de lo que cada uno cree que debe ser',
    personajes: ['quien llega de paso', 'quien se queda por deber', 'el amigo que dice la verdad', 'la ex que no es el problema'],
    beats: [
      ['la vida encargada', 'cada uno tiene un plan que no le deja hueco', 'la estación', 'día'],
      ['el encuentro', 'se ven en el peor momento posible', 'el taller', 'día'],
      ['el choque', 'se cae bien y se cae mal a la vez', 'la calle empedrada', 'noche'],
      ['la cercanía', 'trabajan juntos y se ríen de algo pequeño', 'la azotea', 'atardecer'],
      ['la duda', 'uno de los dos calcula el coste', 'la cocina', 'noche'],
      ['la separación', 'el plan gana y uno de los dos se va', 'el andén', 'día'],
      ['la revelación propia', 'cada uno entiende qué estaba evitando', 'la casa vacía', 'noche'],
      ['la decisión', 'se elige en voz alta y con fecha', 'la carretera', 'día'],
      ['el encuentro nuevo', 'se vuelven a ver sin el plan delante', 'la estación', 'atardecer'],
    ],
  },
  aventura: {
    tono: 'cada obstáculo enseña la regla que hará falta al final',
    personajes: ['el que sale', 'el que se niega a ir', 'la guía que cobra', 'quien espera atrás'],
    beats: [
      ['la orilla conocida', 'el pueblo, la deuda, la razón para irse', 'el puerto', 'día'],
      ['el encargo', 'llega la misión con su precio', 'la taberna', 'noche'],
      ['la salida sin vuelta', 'se corta el camino de regreso', 'el sendero alto', 'día'],
      ['el primer obstáculo', 'se prueba la habilidad que se cree dominada', 'el desfiladero', 'día'],
      ['la alianza', 'entra quien no era aliado', 'el campamento', 'noche'],
      ['la pérdida', 'algo irreemplazable se queda en el camino', 'la ruina', 'lluvia'],
      ['el fondo', 'se pierde de vista el objetivo y el mapa', 'la cueva', 'noche'],
      ['la prueba final', 'se usa lo que se aprendió en el tercer beat', 'la sala del trono', 'día'],
      ['la vuelta distinta', 'se regresa a un sitio que ya no es el mismo', 'el puerto', 'atardecer'],
    ],
  },
  'cuento-infantil': {
    tono: 'frases cortas, una idea por párrafo y nada de moraleja antes del final',
    personajes: ['el pequeño que quiere', 'el ayudante raro', 'el grande que asusta sin querer', 'quien guarda la llave'],
    beats: [
      ['érase una vez', 'quién es y qué le falta', 'la casa pequeña', 'día'],
      ['lo que quiere', 'un deseo claro y alcanzable', 'el jardín', 'día'],
      ['el primer no', 'alguien le dice que no puede', 'la puerta grande', 'mañana'],
      ['el ayudante raro', 'aparece quien sabe algo raro', 'el camino', 'mañana'],
      ['la trampa', 'se equivoca de camino de forma divertida', 'el bosque', 'tarde'],
      ['el valor pequeño', 'hace algo pequeño y correcto', 'la orilla', 'tarde'],
      ['la magia que no era magia', 'se ve lo que era de verdad', 'el claro', 'atardecer'],
      ['lo que se aprende', 'lo descubierto se puede contar', 'el puente', 'noche'],
      ['y colorín colorado', 'vuelve a casa con algo nuevo', 'la casa pequeña', 'noche'],
    ],
  },
  'policiaco-negro': {
    tono: 'frases duras, lluvia y neón; el crimen es síntoma de la ciudad',
    personajes: ['el detective cansado', 'la viuda que sabe', 'el mafioso educado', 'el fiscal corrupto'],
    beats: [
      ['el encargo sucio', 'una mujer entra y miente en la primera frase', 'la oficina', 'noche'],
      ['el callejón', 'aparece el cadáver que no buscaban', 'el callejón', 'noche'],
      ['las tres versiones', 'tres testigos, tres ciudades distintas', 'los cafés', 'lluvia'],
      ['la paliza', 'alguien poderoso avisa a golpes', 'el muelle', 'noche'],
      ['la cuenta pendiente', 'el pasado del detective paga intereses', 'su apartamento', 'noche'],
      ['la traición', 'el aliado de siempre firma el cheque equivocado', 'la redacción', 'noche'],
      ['la verdad incómoda', 'el culpable es el sistema, no una persona', 'el ayuntamiento', 'noche'],
      ['la factura', 'justicia pequeña, precio grande', 'la oficina', 'alba'],
    ],
  },
  'fantasia': {
    tono: 'la magia cobra deuda: todo don tiene regla y precio',
    personajes: ['el aprendiz con hambre', 'la guardiana del pacto', 'el enano que miente bien', 'la criatura del umbral'],
    beats: [
      ['la marca', 'aparece el don y su primera regla', 'la aldea', 'amanecer'],
      ['la llamada del bosque', 'algo antiguo llama por su nombre', 'el bosque', 'tarde'],
      ['el pacto', 'guardiana y aprendiz firman con sangre y palabra', 'el umbral', 'noche'],
      ['el coste', 'la magia cobra lo prometido, no lo deseado', 'el claro', 'noche'],
      ['la traición del don', 'el poder elige a otro aprendiz', 'la torre', 'noche'],
      ['la deuda mayor', 'el precio crece con cada uso', 'la montaña', 'amanecer'],
      ['el renunciar', 'suelta el don para salvar lo querido', 'el puente', 'alba'],
      ['la herencia', 'la marca pasa limpiada a quien vendrá', 'la aldea', 'amanecer'],
    ],
  },
};
const NF_LISTA_GENEROS = Object.keys(NF_GENEROS);

const NF_ESTRUCTURAS = {
  'tres-actos': {
    nombre: 'Tres actos',
    actos: [
      { titulo: 'Acto I · Planteamiento', beats: [
        { rol: 'Mundo ordinario', pista: 'cómo es la vida antes de que algo cambie' },
        { rol: 'Incidente incitador', pista: 'lo que rompe el equilibrio' },
        { rol: 'Decisión', pista: 'qué decide hacer el protagonista y qué deja atrás' },
      ] },
      { titulo: 'Acto II · Confrontación', beats: [
        { rol: 'Primer obstáculo', pista: 'la primera prueba que no sale como esperaba' },
        { rol: 'Punto medio', pista: 'se gira la apuesta: lo que estaba en juego cambia de tamaño' },
        { rol: 'Crisis', pista: 'todo parece perdido y el protagonista duda' },
      ] },
      { titulo: 'Acto III · Resolución', beats: [
        { rol: 'Acto decisivo', pista: 'la elección que no se puede deshacer' },
        { rol: 'Nuevo equilibrio', pista: 'cómo queda el mundo y qué ha cambiado en el protagonista' },
      ] },
    ],
  },
  heroe: {
    nombre: 'Viaje del héroe',
    actos: [
      { titulo: 'Salida', beats: [
        { rol: 'Mundo ordinario', pista: 'la rutina y lo que falta en ella' },
        { rol: 'Llamada', pista: 'la aventura se presenta' },
        { rol: 'Rechazo', pista: 'por qué dice que no' },
        { rol: 'Mentor', pista: 'quién le da lo que necesita para empezar' },
        { rol: 'Umbral', pista: 'el punto sin retorno' },
      ] },
      { titulo: 'Iniciación', beats: [
        { rol: 'Pruebas y aliados', pista: 'cómo aprende y con quién' },
        { rol: 'Cueva profunda', pista: 'el miedo de verdad' },
        { rol: 'Prueba suprema', pista: 'la pérdida que casi lo rompe' },
        { rol: 'Recompensa', pista: 'lo que gana, que no es lo que buscaba' },
      ] },
      { titulo: 'Regreso', beats: [
        { rol: 'Camino de vuelta', pista: 'el último cobro de lo hecho' },
        { rol: 'Resurrección', pista: 'la prueba final con lo aprendido' },
        { rol: 'Elixir', pista: 'lo que trae de vuelta para los demás' },
      ] },
    ],
  },
  'circulo-shannon': {
    nombre: 'Círculo de la Historia (8 pasos)',
    actos: [
      { titulo: 'Acto I · Anclarse', beats: [
        { rol: 'Tú (en la zona de confort)', pista: 'una necesidad aún no satisfecha lo hace infeliz' },
        { rol: 'Necesidad', pista: 'algo le falta y lo sabe a medias' },
        { rol: 'Ir', pista: 'entra en una situación incómoda por elección' },
        { rol: 'Buscar', pista: 'se adapta a lo nuevo, pero a medias' },
      ] },
      { titulo: 'Acto II · Descender', beats: [
        { rol: 'Encontrar', pista: 'consigue lo que quería… y descubre que no basta' },
        { rol: 'Pagar un precio', pista: 'lo pierde por creerse el protagonista' },
        { rol: 'Volver', pista: 'regresa a la vida vieja, cambiado por dentro' },
        { rol: 'Cambiar', pista: 'domina la necesidad que lo empezó todo' },
      ] },
    ],
  },
  'marco': {
    nombre: 'Relato marco',
    actos: [
      { titulo: 'La voz que recuerda', beats: [
        { rol: 'El marco', pista: 'quién cuenta, a quién y por qué ahora' },
        { rol: 'La promesa', pista: 'lo que el oyente se lleva si escucha hasta el final' },
      ] },
      { titulo: 'El cuento dentro', beats: [
        { rol: 'La historia', pista: 'lo vivido, contado con detalle sensorial' },
        { rol: 'El giro', pista: 'lo que el narrador no sabía mientras vivía' },
      ] },
      { titulo: 'La vuelta al marco', beats: [
        { rol: 'El espejo', pista: 'el oyente refleja lo contado' },
        { rol: 'La herencia', pista: 'lo que queda contado y lo que queda vivo' },
      ] },
    ],
  },
  kishotenketsu: {
    nombre: 'Kishōtenketsu',
    actos: [
      { titulo: 'Ki · Introducción', beats: [{ rol: 'Presentación', pista: 'quién es y dónde está, sin conflicto todavía' }] },
      { titulo: 'Shō · Desarrollo', beats: [{ rol: 'Despliegue', pista: 'lo presentado crece y se complica' }] },
      { titulo: 'Ten · Giro', beats: [{ rol: 'Vuelta', pista: 'un elemento nuevo cambia el significado de todo lo anterior' }] },
      { titulo: 'Ketsu · Cierre', beats: [{ rol: 'Reconciliación', pista: 'el giro y lo anterior se entienden juntos' }] },
    ],
  },
};

/* estado NarraForge */
const nf = {
  relato: { titulo: '', premisa: '', genero: 'aventura', estructura: 'tres-actos',
    personajes: [
      { nombre: 'Protagonista', papel: 'protagonista', deseo: '', miedo: '' },
      { nombre: 'Antagonista', papel: 'antagonista', deseo: '', miedo: '' },
    ], actos: [], texto: '' },
  escribiendo: false, initDone: false,
};
const NF_LS_GUARDADOS = 'mdv_forjas_narra_v1';
const NF_LS_BORRADOR = 'mdv_forjas_borrador_v1';
const NF_LS_NARRATIVAS = 'mdv_narrativas_v1';

function nfNarrativaId(){
  if(!nf.relato.id) nf.relato.id='narra_'+(crypto?.randomUUID?.()||Date.now().toString(36));
  return nf.relato.id;
}
function nfAsegurarIds(r){
  if(!r.id) r.id=nfNarrativaId();
  (r.personajes||[]).forEach((p,i)=>{if(!p.id)p.id=r.id+':personaje:'+(i+1)});
  (r.actos||[]).forEach((a,i)=>{if(!a.id)a.id=r.id+':acto:'+(i+1);(a.beats||[]).forEach((b,j)=>{if(!b.id)b.id=a.id+':beat:'+(j+1)})});
  return r;
}
function nfNarrativaDocumento(relato=nf.relato){
  const r=nfAsegurarIds(JSON.parse(JSON.stringify(relato||{})));
  const escenas=[];
  for(const a of (r.actos||[])) for(const b of (a.beats||[])) escenas.push({id:b.id,actoId:a.id,titulo:b.rol||a.titulo||'',texto:b.texto||'',pista:b.pista||''});
  return {schema:'mdv-narrativa-v1',version:1,id:r.id,titulo:r.titulo||'Relato sin título',premisa:r.premisa||'',genero:r.genero||'',estructura:r.estructura||'',personajes:Array.isArray(r.personajes)?r.personajes:[],actos:Array.isArray(r.actos)?r.actos:[],escenas,texto:r.texto||'',dialogos:Array.isArray(r.dialogos)?r.dialogos:[],decisiones:Array.isArray(r.decisiones)?r.decisiones:[],eventos:Array.isArray(r.eventos)?r.eventos:[],assets:Array.isArray(r.assets)?r.assets:[],relaciones:Array.isArray(r.relaciones)?r.relaciones:[],actualizado:new Date().toISOString(),origen:'NarraForge'};
}
function mdvNarrativaRegistrar(doc){
  const d=doc?.schema==='mdv-narrativa-v1'?doc:nfNarrativaDocumento(doc);
  let mapa={};try{mapa=JSON.parse(localStorage.getItem(NF_LS_NARRATIVAS)||'{}')||{}}catch(_){}
  mapa[d.id]=d;localStorage.setItem(NF_LS_NARRATIVAS,JSON.stringify(mapa));return d;
}
window.mdvNarrativaObtener=id=>{try{return (JSON.parse(localStorage.getItem(NF_LS_NARRATIVAS)||'{}')||{})[id]||null}catch(_){return null}};
window.mdvNarrativaActual=()=>mdvNarrativaRegistrar(nfNarrativaDocumento());
async function nfAGaleria(){
  if(typeof galGuardar!=='function') throw Error('La Galería Multimedia no está disponible.');
  const d=mdvNarrativaRegistrar(nfNarrativaDocumento()), blob=new Blob([JSON.stringify(d,null,2)],{type:'application/json'});
  const it=await galGuardar({kind:'text',blob,nombre:nfSlug(d.titulo)+'.narrativa.json',prov:'NarraForge',narrativaId:d.id,schema:d.schema});
  nfStat('Historia guardada en Galería Multimedia sin perder texto ni estructura.');return it;
}
async function nfARedes(){
  const d=mdvNarrativaRegistrar(nfNarrativaDocumento());
  if(typeof mdvRedCompartirNarrativa!=='function') throw Error('Redes no está disponible.');
  await mdvRedCompartirNarrativa(d);nfStat('Historia enviada a Redes y vinculada al perfil activo.');return true;
}
async function nfAP2P(){
  const d=mdvNarrativaRegistrar(nfNarrativaDocumento());
  if(typeof mdvRedEnviarNarrativaP2P!=='function') throw Error('Mensajes P2P no está disponible.');
  await mdvRedEnviarNarrativaP2P(d);nfStat('Historia enviada por la sala P2P activa.');return true;
}
async function nfAJuego(){
  const d=mdvNarrativaRegistrar(nfNarrativaDocumento());
  if(typeof vgAdjuntarNarrativa!=='function') throw Error('La Forja de Videojuegos no está disponible.');
  vgAdjuntarNarrativa(d);nfStat('Historia conectada a la Forja de Videojuegos por referencia narrativa.');return true;
}
window.nfAGaleria=nfAGaleria;window.nfARedes=nfARedes;window.nfAP2P=nfAP2P;window.nfAJuego=nfAJuego;

function nfEl(tag, attrs){ const e = document.createElement(tag); if(attrs) for(const k in attrs){ if(k==='text') e.textContent = attrs[k]; else if(k==='value') e.value = attrs[k]; else e.setAttribute(k, attrs[k]); } return e; }
function nfSlug(t){ return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48) || 'relato'; }
function nfStat(txt, tipo){ const s = document.getElementById('nfStat'); if(!s) return; s.textContent = txt || ''; s.className = 'nf-stat' + (tipo ? ' ' + tipo : ''); }
function nfBorrador(){ try{ localStorage.setItem(NF_LS_BORRADOR, JSON.stringify(nf.relato)); }catch(_){} }
function nfDebouncedBorrador(){ clearTimeout(nf._t); nf._t = setTimeout(nfBorrador, 400); }

/* la frase del hilo se convierte en la premisa del relato */
function nfUsarTexto(texto){
  const t = String(texto||'').trim(); if(!t) return;
  nf.relato.premisa = t.slice(0,600);
  const p = document.getElementById('nfPremisa'); if(p) p.value = nf.relato.premisa;
  nfPintarActos(); nfBorrador();
  nfStat('Premisa cargada; pulsa «Levantar esqueleto».');
}

function nfPintarElenco(){
  const caja = document.getElementById('nfElenco'); if(!caja) return;
  caja.innerHTML = '';
  nf.relato.personajes.forEach((p, i) => {
    const fila = nfEl('div', { class: 'nf-persona' });
    const campos = [ ['nombre','nombre',40], ['papel','papel (protagonista, aliado…)',60], ['deseo','qué quiere',160], ['miedo','qué teme',160] ];
    campos.forEach(([k, ph, max]) => {
      const inp = nfEl('input', { type:'text', value: p[k]||'', placeholder: ph, maxlength: max });
      inp.addEventListener('input', () => { p[k] = inp.value; nfBorrador(); });
      fila.appendChild(inp);
    });
    const quitar = nfEl('button', { type:'button', class:'nf-mini', text:'✕' });
    quitar.title = 'Quitar personaje';
    quitar.addEventListener('click', () => { nf.relato.personajes.splice(i,1); nfPintarElenco(); nfBorrador(); });
    fila.appendChild(quitar);
    caja.appendChild(fila);
  });
}

function nfLevantarEsqueleto(tipo){
  if(tipo === 'genero'){
    const g = NF_GENEROS[nf.relato.genero]; if(!g) return;
    const grupos = [ ['Acto I · planteamiento (género)', 0], ['Acto II · desarrollo (género)', 3], ['Acto III · resolución (género)', 6] ];
    const previos = nf.relato.actos || [];
    nf.relato.actos = grupos.map(([tit, ini], ia) => ({
      titulo: tit,
      texto: (previos[ia] && previos[ia].texto) || '',
      beats: g.beats.slice(ini, ini+3).map((b, ib) => {
        const previo = (previos[ia] && previos[ia].beats && previos[ia].beats[ib]) || {};
        return { rol: b[0], pista: b[1] + ' · lugar: ' + b[2] + ' · momento: ' + b[3], texto: previo.texto || '' };
      }),
    }));
    nfStat('Esqueleto con los 9 latidos del género «' + nf.relato.genero + '» (port textual de forge-narrativa).');
  } else {
    const def = NF_ESTRUCTURAS[nf.relato.estructura] || NF_ESTRUCTURAS['tres-actos'];
    const previos = nf.relato.actos || [];
    nf.relato.actos = def.actos.map((a, ia) => ({
      titulo: a.titulo,
      texto: (previos[ia] && previos[ia].texto) || '',
      beats: a.beats.map((b, ib) => {
        const previo = (previos[ia] && previos[ia].beats && previos[ia].beats[ib]) || {};
        return { rol: b.rol, pista: b.pista, texto: previo.texto || '' };
      }),
    }));
    nfStat('Esqueleto levantado: ' + def.nombre + '. Cada latido es editable.');
  }
  nfPintarActos(); nfBorrador();
}

function nfPintarActos(){
  const caja = document.getElementById('nfActos'); if(!caja) return;
  caja.innerHTML = '';
  if(!nf.relato.actos.length){ caja.appendChild(nfEl('div', { class:'nf-vacio', text:'Sin esqueleto todavía: elige estructura o latidos del género.' })); return; }
  nf.relato.actos.forEach((acto) => {
    const cajaActo = nfEl('div', { class:'nf-acto' });
    cajaActo.appendChild(nfEl('b', { text: acto.titulo }));
    acto.beats.forEach((b) => {
      const fila = nfEl('div', { class:'nf-beat' });
      fila.appendChild(nfEl('div', { class:'nf-rol', text: b.rol }));
      const ta = nfEl('textarea', { rows:'2', placeholder: b.pista });
      ta.value = b.texto || '';
      ta.addEventListener('input', () => { b.texto = ta.value; nfDebouncedBorrador(); });
      fila.appendChild(ta);
      cajaActo.appendChild(fila);
    });
    if(acto.texto && acto.texto.trim()){
      const det = nfEl('details', { class:'nf-acto-texto' });
      det.appendChild(nfEl('summary', { text:'Prosa del acto · ' + ((acto.texto.match(/\S+/g) || []).length) + ' palabras' }));
      det.appendChild(nfEl('div', { text: acto.texto.trim() }));
      cajaActo.appendChild(det);
    }
    caja.appendChild(cajaActo);
  });
}

/* material de la Biblioteca BM25 para las Forjas (mismo interruptor que el chat) */
function nfMaterialReset(){ nf._material = []; }
function nfMaterialBiblioteca(q){
  nf._material = nf._material || [];
  if(typeof biblio === 'undefined' || !biblio || !biblio.activa || !biblio.docs || !biblio.docs.length) return '';
  const hits = (typeof biblioBuscar === 'function') ? biblioBuscar(q, 3) : [];
  if(!hits.length) return '';
  hits.forEach(h => { if(nf._material.indexOf(h.f) < 0) nf._material.push(h.f); });
  const cuerpo = hits.map(h => '[Archivo: ' + h.f + ']\n' + h.t.slice(0, 900)).join('\n\n---\n\n');
  return 'Material de la Biblioteca del usuario (archivos de su carpeta; úsalo como referencia sólo si encaja con la historia, no lo copies literalmente ni lo menciones si no aporta):\n' + cuerpo.slice(0, 3500);
}
function nfMaterialNota(){
  return (nf._material && nf._material.length) ? ' · material de tu Biblioteca: ' + nf._material.slice(0, 3).join(', ') + (nf._material.length > 3 ? '…' : '') : '';
}

function nfPedido(){
  const g = NF_GENEROS[nf.relato.genero] || {};
  const beats = [];
  (nf.relato.actos || []).forEach(a => a.beats.forEach(b => { if(b.texto && b.texto.trim()) beats.push(b.rol + ': ' + b.texto.trim()); }));
  const elenco = nf.relato.personajes
    .filter(p => p.nombre || p.deseo)
    .map(p => (p.nombre || 'sin nombre') + ' (' + (p.papel || 'papel sin definir') + '); quiere: ' + (p.deseo || '—') + '; teme: ' + (p.miedo || '—'));
  const guia = (g.beats || []).map(b => b[0] + ' — ' + b[1]).join('; ');
  const material = nfMaterialBiblioteca([nf.relato.titulo, nf.relato.premisa, nf.relato.genero, elenco.join(' '), beats.join(' ')].join('\n'));
  return [
    'Escribe un relato breve en español, de género ' + nf.relato.genero + ', de unas 500 palabras.',
    g.tono ? 'Tono del género: ' + g.tono + '.' : '',
    nf.relato.titulo ? 'Título: ' + nf.relato.titulo : '',
    nf.relato.premisa ? 'Premisa: ' + nf.relato.premisa : '',
    elenco.length ? 'Personajes: ' + elenco.join(' | ') : '',
    beats.length ? 'Sigue estos latidos: ' + beats.join(' | ') : '',
    (guia && !beats.length) ? 'Guía de ritmo del género (no la copies literal): ' + guia : '',
    material,
    nfRecetaTexto(),
    'Devuelve sólo el texto del relato, sin notas ni listas ni títulos al margen.',
  ].filter(Boolean).join('\n');
}

/* llamada al modelo ACTIVO — con anti-cortes */
function forjaModeloActual(){
  const id=localStorage.getItem('mdv_forja_motor');
  return id?models.find(m=>m.id===id):getActive();
}
function forjaModelos(){
  const sel=document.getElementById('forjaModelo'), id=localStorage.getItem('mdv_forja_motor')||'';
  sel.replaceChildren(new Option('Usar modelo del chat · '+(getActive()?.name||'sin seleccionar'),''));
  for(const m of models)sel.add(new Option((m.name||m.id)+(m.model?' · '+m.model:''),m.id));
  if(id&&!models.some(m=>m.id===id))sel.add(new Option('Modelo anterior no disponible',id));
  sel.value=id;
}
async function nfIA(mensajes){
  const m = forjaModeloActual();
  if(!m) throw new Error('Elige un modelo activo en Motores y modelos');
  const sig = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(240000) : null;
  let txt = await chatCall(m, mensajes, false, false, sig);
  txt = stripThinking(txt || '');
  if(txt && typeof pareceCortada === 'function' && pareceCortada(txt)){
    try{
      const sig2 = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(240000) : null;
      const mas = await chatCall(m, mensajes.concat([
        { role:'assistant', content: txt },
        { role:'user', content: 'Continúa exactamente donde lo dejaste. No repitas lo ya escrito; termina el relato con su cierre.' },
      ]), false, false, sig2);
      const masTxt = stripThinking(mas || '');
      if(masTxt) txt = txt.replace(/\s+$/,'') + ' ' + masTxt.trim();
    }catch(_){}
  }
  return txt;
}

async function nfEscribir(){
  if(nf.escribiendo) return;
  if(!nf.relato.premisa.trim()){ nfStat('Escribe primero la premisa.', 'err'); const p = document.getElementById('nfPremisa'); if(p) p.focus(); return; }
  if(!nf.relato.actos.length) nfLevantarEsqueleto('estructura');
  const m = forjaModeloActual();
  nfMaterialReset();
  nf.escribiendo = true;
  nfStat('✍️ escribiendo el relato con ' + ((m && (m.name || m.id)) || 'tu modelo') + '…');
  try{
    const r = await nfIA([{ role:'user', content: nfPedido() }]);
    if(r && r.trim()){
      nf.relato.texto = r.trim();
      const ta = document.getElementById('nfTexto'); if(ta) ta.value = nf.relato.texto;
      nfContar(); nfBorrador();
      nfStat('Relato escrito con ' + ((m && (m.name || m.id)) || 'tu modelo') + nfMaterialNota() + ' · revísalo y edítalo antes de guardar.');
      toast('NarraForge: texto listo, revísalo antes de guardar');
    } else {
      nfStat('El modelo no devolvió texto.', 'err');
    }
  }catch(e){
    nfStat('Falló la escritura: ' + ((e && e.message) || e), 'err');
    try{ toast('NarraForge: ' + ((e && e.message) || e), 'err'); }catch(_){}
  }
  nf.escribiendo = false;
}

/* ---------- escritura por actos: cada acto ve la prosa del anterior ---------- */
function nfBiblia(){
  const g = NF_GENEROS[nf.relato.genero] || {};
  const elenco = nf.relato.personajes
    .filter(p => p.nombre || p.deseo)
    .map(p => (p.nombre || 'sin nombre') + ' (' + (p.papel || 'papel sin definir') + '); quiere: ' + (p.deseo || '—') + '; teme: ' + (p.miedo || '—'));
  return [
    'Género: ' + nf.relato.genero + (g.tono ? ' · tono: ' + g.tono : ''),
    nf.relato.titulo ? 'Título: ' + nf.relato.titulo : '',
    nf.relato.premisa ? 'Premisa: ' + nf.relato.premisa : '',
    elenco.length ? 'Elenco: ' + elenco.join(' | ') : '',
  ].filter(Boolean).join('\n');
}

function nfPedidoActo(ia){
  const actos = nf.relato.actos, acto = actos[ia];
  const palabras = Math.max(150, Math.min(450, Math.round(1200 / actos.length)));
  const latidos = acto.beats.map(b => '- ' + b.rol + ': ' + b.pista + (b.texto && b.texto.trim() ? ' · nota del autor: ' + b.texto.trim() : '')).join('\n');
  let antes = actos.slice(0, ia).map((a, i) => (a.texto || '').trim() ? 'Acto ' + (i+1) + ' · ' + a.titulo + ':\n' + a.texto.trim() : '').filter(Boolean).join('\n\n');
  if(antes.length > 6000) antes = '…' + antes.slice(-6000);
  const material = nfMaterialBiblioteca([nfBiblia(), acto.titulo, acto.beats.map(b => b.rol + ' ' + b.pista).join(' ')].join('\n'));
  return [
    nfBiblia(),
    'Escribe en español el acto ' + (ia+1) + ' de ' + actos.length + ' del relato: «' + acto.titulo + '».',
    antes ? 'Lo escrito hasta ahora (continúa desde el final exacto, sin repetir ni resumir):\n' + antes : '',
    'Latidos de este acto:\n' + latidos,
    material,
    nfRecetaTexto(),
    ia === actos.length-1 ? 'Es el último acto: ciérralo.' : 'Después quedan más actos: no cierres el relato, déjalo abierto para continuar.',
    'Escribe sólo la prosa de este acto, unas ' + palabras + ' palabras: escenas, diálogo y detalles concretos. Sin títulos, listas ni notas.',
  ].filter(Boolean).join('\n\n');
}

async function nfEscribirPorActos(){
  if(nf.escribiendo) return;
  if(!nf.relato.premisa.trim()){ nfStat('Escribe primero la premisa.', 'err'); const p = document.getElementById('nfPremisa'); if(p) p.focus(); return; }
  if(!nf.relato.actos.length) nfLevantarEsqueleto('estructura');
  const actos = nf.relato.actos;
  const conProsa = actos.filter(a => (a.texto || '').trim()).length;
  const rehacer = !conProsa || confirm('Ya hay prosa en ' + conProsa + ' de ' + actos.length + ' actos.\n\nAceptar: reescribirlos todos desde cero.\nCancelar: escribir sólo los actos vacíos.');
  const objetivo = actos.map((a, i) => i).filter(i => rehacer || !(actos[i].texto || '').trim());
  if(!objetivo.length){ nfStat('Todos los actos ya tienen prosa; elige reescribirlos o usa «Escribir el relato».'); return; }
  const m = forjaModeloActual();
  const nombre = (m && (m.name || m.id)) || 'tu modelo';
  nfMaterialReset();
  nf.escribiendo = true;
  let hechos = 0, fallo = '';
  try{
    for(const i of objetivo){
      const acto = actos[i];
      nfStat('Escribiendo el acto ' + (i+1) + ' de ' + actos.length + ' · ' + acto.titulo + ' con ' + nombre + '…');
      try{
        const r = await nfIA([{ role:'user', content: nfPedidoActo(i) }]);
        if(!r || !r.trim()) throw new Error('el modelo no devolvió texto');
        acto.texto = r.trim();
        hechos++;
        nfPintarActos(); nfBorrador();
      }catch(e){
        fallo = 'acto ' + (i+1) + ' («' + acto.titulo + '»): ' + ((e && e.message) || e);
        break;
      }
    }
    if(hechos === objetivo.length){
      nf.relato.texto = actos.map(a => (a.texto || '').trim()).filter(Boolean).join('\n\n');
      const ta = document.getElementById('nfTexto'); if(ta) ta.value = nf.relato.texto;
      nfContar(); nfBorrador(); nfPintarActos();
      nfStat('Relato escrito por actos con ' + nombre + ' · ' + actos.length + ' actos' + nfMaterialNota() + '. Revísalo antes de guardar.');
      toast('NarraForge: relato por actos listo');
    } else {
      nfStat('Se paró en el ' + fallo + '. ' + (hechos === 1 ? 'El acto escrito queda guardado como prosa de su acto' : 'Los ' + hechos + ' actos escritos quedan guardados como prosa de cada acto') + '; el texto completo no se ha tocado.', 'err');
    }
  }catch(e){
    nfStat('Falló la escritura por actos: ' + ((e && e.message) || e), 'err');
  }
  nf.escribiendo = false;
}

/* ---------- revisión: sólo sustituye si el modelo devuelve un texto comparable ---------- */
async function nfPulir(){
  if(nf.escribiendo) return;
  const original = (nf.relato.texto || '').trim();
  if(!original){ nfStat('No hay texto que pulir: escribe o carga un relato primero.', 'err'); return; }
  const m = forjaModeloActual();
  const nombre = (m && (m.name || m.id)) || 'tu modelo';
  nfMaterialReset();
  nf.escribiendo = true;
  nfStat('Puliendo el texto con ' + nombre + '…');
  try{
    const pedido = [
      'Revisa este relato en español sin cambiar la historia, los personajes ni el final.',
      'Corrige repeticiones y frases torpes, arregla los saltos de continuidad y mejora el ritmo y los diálogos. Conserva la extensión (no recortes más de un 10%).',
      'Devuelve sólo el relato revisado: sin notas, sin títulos nuevos y sin listas.',
      nfBiblia(),
      nfMaterialBiblioteca(nfBiblia()),
      'RELATO:\n' + original,
    ].filter(Boolean).join('\n\n');
    const r = await nfIA([{ role:'user', content: pedido }]);
    const palabras = t => ((t || '').match(/\S+/g) || []).length;
    if(!r || !r.trim()) throw new Error('el modelo no devolvió texto');
    if(palabras(r) < palabras(original) * 0.6) throw new Error('la revisión salió mucho más corta (' + palabras(r) + ' de ' + palabras(original) + ' palabras); conservo el original');
    if(palabras(r) > palabras(original) * 2.5) throw new Error('la revisión salió desproporcionada (' + palabras(r) + ' de ' + palabras(original) + ' palabras); conservo el original');
    nf.relato.texto = r.trim();
    const ta = document.getElementById('nfTexto'); if(ta) ta.value = nf.relato.texto;
    nfContar(); nfBorrador();
    nfStat('Texto pulido con ' + nombre + ' · ' + palabras(nf.relato.texto) + ' palabras' + nfMaterialNota() + '. Revísalo antes de guardar.');
    toast('NarraForge: texto pulido');
  }catch(e){
    nfStat('No se pulió: ' + ((e && e.message) || e), 'err');
  }
  nf.escribiendo = false;
}

function nfAmarkdown(r){
  const l = [];
  l.push('# ' + (r.titulo || 'Relato sin título')); l.push('');
  if(r.premisa){ l.push('> ' + r.premisa); l.push(''); }
  l.push('Género: ' + r.genero + ' · estructura: ' + ((NF_ESTRUCTURAS[r.estructura] || {}).nombre || r.estructura) + ' · forja: NarraForge (Mar de Vidrio)');
  l.push('');
  if((r.personajes||[]).length){
    l.push('## Elenco');
    r.personajes.forEach(p => l.push('- **' + (p.nombre || 'sin nombre') + '** (' + (p.papel || '—') + ') · quiere: ' + (p.deseo || '—') + ' · teme: ' + (p.miedo || '—')));
    l.push('');
  }
  if((r.actos||[]).length){
    l.push('## Estructura');
    r.actos.forEach(a => { l.push('### ' + a.titulo); a.beats.forEach(b => l.push('- **' + b.rol + '**: ' + (b.texto || '(sin escribir)'))); l.push(''); });
  }
  if(r.texto && r.texto.trim()){ l.push('## Texto'); l.push(''); l.push(r.texto.trim()); }
  return l.join('\n');
}

function nfLeerGuardados(){ try{ return JSON.parse(localStorage.getItem(NF_LS_GUARDADOS) || '[]'); }catch(_){ return []; } }
function nfContar(){ const palabras = ((nf.relato.texto||'').match(/\S+/g) || []).length; const c = document.getElementById('nfContador'); if(c) c.textContent = palabras ? '· ' + palabras + ' palabra(s)' : ''; }

function nfGuardar(){
  nfNarrativaId(); mdvNarrativaRegistrar(nfNarrativaDocumento());
  if(!nf.relato.titulo.trim() && !nf.relato.premisa.trim()){ nfStat('Pon al menos un título o una premisa.', 'err'); return; }
  const lista = nfLeerGuardados();
  const item = { id: 'nf_' + Date.now(), fecha: new Date().toLocaleString(), relato: JSON.parse(JSON.stringify(nf.relato)) };
  lista.unshift(item);
  guardarColeccionLocal(NF_LS_GUARDADOS,lista,'el relato');
  const tarea=currentJob();if(tarea?.status==='activo'){const doc=mdvNarrativaRegistrar(nfNarrativaDocumento());tarea.relatoForja=item;tarea.narrativaRef={id:doc.id,schema:doc.schema,titulo:doc.titulo};saveJobs();writeJobCheckpoint(tarea)}
  nfListar();
  nfStat('Guardado en la forja: ' + (nf.relato.titulo || 'relato') + ' (' + lista.length + ' en total).');
  toast('NarraForge: relato guardado en la forja');
}

async function nfAlPC(){
  nfNarrativaId(); mdvNarrativaRegistrar(nfNarrativaDocumento());
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» y vuelve a intentarlo', 'err'); return; }
  const slug = nfSlug(nf.relato.titulo || nf.relato.premisa);
  const md = nfAmarkdown(nf.relato);
  const doc = mdvNarrativaRegistrar(nfNarrativaDocumento());
  const json = JSON.stringify(doc, null, 2);
  try{
    await wsRawWrite('mdv_forjas/narraforge/' + slug + '.md', md);
    await wsRawWrite('mdv_forjas/narraforge/' + slug + '.json', json);
    nfStat('→ PC: mdv_forjas/narraforge/' + slug + '.md (+ .json)');
    toast('Guardado en tu PC: mdv_forjas/narraforge/' + slug + '.md');
  }catch(e){ nfStat('No se pudo escribir en el PC: ' + ((e && e.message) || e), 'err'); }
}

function nfDescargar(){
  nfNarrativaId(); mdvNarrativaRegistrar(nfNarrativaDocumento());
  const blob = new Blob([nfAmarkdown(nf.relato)], { type:'text/markdown;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nfSlug(nf.relato.titulo || 'relato') + '.md';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

function nfDescargarJSON(){
  const doc=mdvNarrativaRegistrar(nfNarrativaDocumento());
  downloadBlob(new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}),nfSlug(doc.titulo||'historia')+'.narrativa.json');
  nfStat('Historia exportada como narrativa portable JSON.');
}
function nfImportarNarrativa(doc){
  if(!doc||typeof doc!=='object')throw Error('Narrativa no válida.');
  const r=doc.schema==='mdv-narrativa-v1'?doc:(doc.relato||doc);
  nf.relato=Object.assign({titulo:'',premisa:'',genero:'aventura',estructura:'tres-actos',personajes:[],actos:[],texto:''},JSON.parse(JSON.stringify(r)));
  nfAsegurarIds(nf.relato);mdvNarrativaRegistrar(nfNarrativaDocumento());
  const ids={nfTitulo:'titulo',nfPremisa:'premisa',nfTexto:'texto'};for(const [id,k] of Object.entries(ids)){const e=document.getElementById(id);if(e)e.value=nf.relato[k]||''}
  const g=document.getElementById('nfGenero'),es=document.getElementById('nfEstructura');if(g)g.value=nf.relato.genero||'aventura';if(es)es.value=nf.relato.estructura||'tres-actos';
  nfPintarTono();nfPintarElenco();nfPintarActos();nfContar();nfBorrador();nfStat('Historia importada sin perder estructura.');return nf.relato;
}
async function nfImportarArchivo(file){if(!file)return false;const txt=await file.text();let data;try{data=JSON.parse(txt)}catch(_){return !!nfImportarTexto(txt,file.name)}nfImportarNarrativa(data);return true}
async function nfAProyecto(){
  const doc=mdvNarrativaRegistrar(nfNarrativaDocumento()),J=typeof currentJob==='function'?currentJob():null;
  if(J?.status==='activo'){J.narrativaRef={id:doc.id,schema:doc.schema,titulo:doc.titulo};saveJobs();writeJobCheckpoint(J);nfStat('Historia enlazada al trabajo activo por referencia narrativa.');return true}
  if(typeof mdvProyLeer==='function'){const lista=mdvProyLeer();if(lista.length){const p=lista[0];p.narrativaRef={id:doc.id,schema:doc.schema,titulo:doc.titulo};mdvProyGuardar(lista);nfStat('Historia enlazada al proyecto «'+p.nombre+'».');return true}}
  throw Error('No hay un trabajo o proyecto activo al que enlazar la historia.');
}
window.nfImportarNarrativa=nfImportarNarrativa;window.nfImportarArchivo=nfImportarArchivo;window.nfDescargarJSON=nfDescargarJSON;window.nfAProyecto=nfAProyecto;

function nfListar(){
  const caja = document.getElementById('nfLista'); if(!caja) return;
  caja.innerHTML = '';
  const lista = nfLeerGuardados();
  if(!lista.length){ caja.appendChild(nfEl('div', { class:'nf-vacio', text:'Todavía no hay relatos guardados.' })); return; }
  lista.forEach(it => {
    const fila = nfEl('div', { class:'nf-guardado' });
    const abrir = nfEl('button', { type:'button', class:'nf-abrir' });
    const r = it.relato || {};
    abrir.appendChild(nfEl('b', { text: r.titulo || 'Relato sin título' }));
    abrir.appendChild(nfEl('small', { text: it.fecha + ' · ' + ((r.texto||'').match(/\S+/g)||[]).length + ' palabras' }));
    abrir.addEventListener('click', () => nfAbrir(it.id));
    fila.appendChild(abrir);
    const borrar = nfEl('button', { type:'button', class:'nf-mini', text:'🗑' });
    borrar.title = 'Borrar de la forja';
    borrar.addEventListener('click', () => {
      const resto = nfLeerGuardados().filter(x => x.id !== it.id);
      localStorage.setItem(NF_LS_GUARDADOS, JSON.stringify(resto)); nfListar();
    });
    fila.appendChild(borrar);
    caja.appendChild(fila);
  });
}

function nfAbrir(id,guardado){
  const it = guardado || nfLeerGuardados().find(x => x.id === id); if(!it) return;
  const r = it.relato || {};
  nf.relato = Object.assign({ titulo:'', premisa:'', genero:'aventura', estructura:'tres-actos', personajes:[], actos:[], texto:'' }, r);
  document.getElementById('nfTitulo').value = nf.relato.titulo || '';
  document.getElementById('nfPremisa').value = nf.relato.premisa || '';
  document.getElementById('nfGenero').value = nf.relato.genero || 'aventura';
  document.getElementById('nfEstructura').value = nf.relato.estructura || 'tres-actos';
  document.getElementById('nfTexto').value = nf.relato.texto || '';
  nfPintarTono(); nfPintarElenco(); nfPintarActos(); nfContar(); nfBorrador();
  if(typeof nfPintarReceta === 'function') nfPintarReceta();
  nfStat('Relato «' + (nf.relato.titulo || 'sin título') + '» cargado: edita o vuelve a escribir.');
}

function nfPintarTono(){
  const g = NF_GENEROS[nf.relato.genero];
  const caja = document.getElementById('nfTono');
  if(caja) caja.textContent = g ? 'Tono: ' + g.tono + ' · elenco sugerido: ' + g.personajes.join(', ') : '';
}


window.nfImportarTexto = function(texto,titulo){
  nf.relato.texto=String(texto||'');if(titulo&&!nf.relato.titulo)nf.relato.titulo=String(titulo);
  const t=document.getElementById('nfTexto');if(t)t.value=nf.relato.texto;const ti=document.getElementById('nfTitulo');if(ti)ti.value=nf.relato.titulo||'';
  nfContar();nfDebouncedBorrador();nfStat('Texto importado desde la Galería Multimedia.');
};
window.nfEnviarCompositor = async function(){
  if(typeof mdvCompositorDesdeNarra!=='function'){nfStat('El Compositor Multimedia no está disponible.','err');return}
  try{await mdvCompositorDesdeNarra(mdvNarrativaRegistrar(nfNarrativaDocumento()));nfStat('Relato enviado al Compositor Multimedia.');}
  catch(e){nfStat('No se pudo enviar al compositor: '+((e&&e.message)||e),'err')}
};
function renderForjas(){
  forjaModelos();
  if(nf.initDone) return;
  const raiz = document.getElementById('nfRaiz'); if(!raiz) return;
  nf.initDone = true;
  /* borrador guardado */
  try{
    const b = JSON.parse(localStorage.getItem(NF_LS_BORRADOR) || 'null');
    if(b && typeof b === 'object') nf.relato = Object.assign(nf.relato, b);
  }catch(_){}
  /* selects */
  const selG = document.getElementById('nfGenero');
  NF_LISTA_GENEROS.forEach(g => { const o = nfEl('option', { value: g }); o.textContent = g; selG.appendChild(o); });
  selG.value = NF_LISTA_GENEROS.includes(nf.relato.genero) ? nf.relato.genero : 'aventura';
  const selE = document.getElementById('nfEstructura');
  Object.keys(NF_ESTRUCTURAS).forEach(k => { const o = nfEl('option', { value: k }); o.textContent = NF_ESTRUCTURAS[k].nombre; selE.appendChild(o); });
  selE.value = NF_ESTRUCTURAS[nf.relato.estructura] ? nf.relato.estructura : 'tres-actos';
  /* campos */
  document.getElementById('nfTitulo').value = nf.relato.titulo || '';
  document.getElementById('nfPremisa').value = nf.relato.premisa || '';
  document.getElementById('nfTexto').value = nf.relato.texto || '';
  document.getElementById('nfTitulo').addEventListener('input', e => { nf.relato.titulo = e.target.value; nfDebouncedBorrador(); });
  document.getElementById('nfPremisa').addEventListener('input', e => { nf.relato.premisa = e.target.value; nfDebouncedBorrador(); });
  document.getElementById('nfTexto').addEventListener('input', e => { nf.relato.texto = e.target.value; nfContar(); nfDebouncedBorrador(); });
  selG.addEventListener('change', e => { nf.relato.genero = e.target.value; nfPintarTono(); nfDebouncedBorrador(); });
  selE.addEventListener('change', e => { nf.relato.estructura = e.target.value; nfDebouncedBorrador(); });
  /* botones */
  document.getElementById('nfBtnEsqueleto').addEventListener('click', () => nfLevantarEsqueleto('estructura'));
  document.getElementById('nfBtnGeneroBeats').addEventListener('click', () => nfLevantarEsqueleto('genero'));
  document.getElementById('nfBtnEscribir').addEventListener('click', nfEscribir);
  document.getElementById('nfBtnActos').addEventListener('click', nfEscribirPorActos);
  document.getElementById('nfBtnPulir').addEventListener('click', nfPulir);
  document.getElementById('nfBtnGuardar').addEventListener('click', nfGuardar);
  document.getElementById('nfBtnPC').addEventListener('click', nfAlPC);
  document.getElementById('nfBtnDescargar').addEventListener('click', nfDescargar);
  document.getElementById('nfBtnJSON')?.addEventListener('click', nfDescargarJSON);
  document.getElementById('nfBtnImportar')?.addEventListener('click',()=>document.getElementById('nfImportFile')?.click());
  document.getElementById('nfImportFile')?.addEventListener('change',e=>{const f=e.target.files?.[0];e.target.value='';if(f)nfImportarArchivo(f).catch(err=>nfStat(err.message,'err'))});
  document.getElementById('nfBtnProyecto')?.addEventListener('click',()=>nfAProyecto().catch(e=>nfStat(e.message,'err')));
  document.getElementById('nfBtnCompositor')?.addEventListener('click', nfEnviarCompositor);
  document.getElementById('nfBtnGaleria')?.addEventListener('click',()=>nfAGaleria().catch(e=>nfStat(e.message,'err')));
  document.getElementById('nfBtnRedes')?.addEventListener('click',()=>nfARedes().catch(e=>nfStat(e.message,'err')));
  document.getElementById('nfBtnP2P')?.addEventListener('click',()=>nfAP2P().catch(e=>nfStat(e.message,'err')));
  document.getElementById('nfBtnJuego')?.addEventListener('click',()=>nfAJuego().catch(e=>nfStat(e.message,'err')));
  document.getElementById('nfBtnPersona').addEventListener('click', () => { nf.relato.personajes.push({ nombre:'', papel:'aliado', deseo:'', miedo:'' }); nfPintarElenco(); nfBorrador(); });
  /* pintar */
  nfPintarTono(); nfPintarElenco(); nfPintarActos(); nfContar(); nfListar();
  if(typeof nfPintarReceta === 'function') nfPintarReceta();
}

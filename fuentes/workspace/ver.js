/* ═══ CARPETA «VER» · la carpeta que compartes desde «Más» ═══
   Es OTRA carpeta, distinta de la del Escudo (donde vive la app y tu PC):
   - Entrada: ahí pasas carpetas enteras, ZIP o TAR para que la IA los vea.
   - Salida: lo que la IA crea (scripts, piezas, juegos) aparece ahí, en «creaciones/».
   Reglas de la casa, sin excepciones:
   - NINGUNA IA BORRA NADA. Este módulo no tiene ninguna función de borrar.
   - Nada se pisa: si un archivo ya existe, el nuevo se guarda con otro nombre (… (2).ext).
   - Rehacer = copia limpia en «copias-limpias/<nombre>-<fecha>/»; el original queda intacto.
   - Cada IA DECLARA lo que crea: quién, cuándo, qué y para qué, en «REGISTRO_IA.md».
   - Borrar algo de aquí solo lo haces tú, con doble confirmación (mdvBorrarSeguro). */
let mdvVerHandle = null;
const MDV_VER_CLAVE = 'ver-carpeta';

async function mdvVerPermiso(h, escribir){
  if(!h) return false;
  const mode = escribir ? 'readwrite' : 'read';
  try{
    /* Carpetas del propio navegador (sin pedir permiso) ya están concedidas. */
    if(typeof h.queryPermission !== 'function' && typeof h.requestPermission !== 'function') return true;
    if(typeof h.queryPermission === 'function' && await h.queryPermission({mode}) === 'granted') return true;
    return typeof h.requestPermission === 'function' && await h.requestPermission({mode}) === 'granted';
  }catch(_){ return false; }
}
async function mdvVerRecuperar(){
  if(mdvVerHandle) return mdvVerHandle;
  try{ const h = await wsIdbGet(MDV_VER_CLAVE); if(h) mdvVerHandle = h; }catch(_){}
  return mdvVerHandle;
}
/* Elegir la carpeta «ver». No toca wsHandle (la carpeta del Escudo). */
async function mdvVerElegir(){
  if(!window.showDirectoryPicker){ toast('Para compartir una carpeta abre Mar de Vidrio en un navegador con selector de carpetas, como Chrome.'); return null; }
  try{
    const h = await window.showDirectoryPicker({id:'mdv-ver', mode:'readwrite', startIn:'documents'});
    if(!await mdvVerPermiso(h, true)){ toast('Permiso denegado: no se lee ni se escribe nada.'); return null; }
    mdvVerHandle = h;
    try{ await wsIdbPut(MDV_VER_CLAVE, h); }catch(_){}
    toast('Carpeta «ver» lista: ' + h.name + ' (la carpeta del Escudo no cambia).');
    mdvVerPintar();
    return h;
  }catch(e){ if(e && e.name !== 'AbortError') toast('No se pudo abrir: ' + e.message); return null; }
}
async function mdvVerNecesaria(escribir){
  const h = await mdvVerRecuperar();
  if(!h) throw Error('Aún no hay carpeta «ver». Compártela desde «Más» → «Abrir carpeta».');
  if(!await mdvVerPermiso(h, escribir)) throw Error('La carpeta «ver» no tiene permiso' + (escribir ? ' de escritura.' : ' de lectura.'));
  return h;
}
function mdvVerRutaSegura(ruta){
  const partes = String(ruta || '').replace(/\\/g, '/').split('/').filter(Boolean);
  if(!partes.length || partes.some(p => p === '..' || p === '.' || /^[a-z]:$/i.test(p))) throw Error('Ruta no válida: ' + ruta);
  return partes;
}
async function mdvVerDir(h, partes, crear){
  let d = h;
  for(const p of partes) d = await d.getDirectoryHandle(p, {create:!!crear});
  return d;
}
async function mdvVerExiste(dir, nombre){
  try{ await dir.getFileHandle(nombre); return true; }catch(_){}
  try{ await dir.getDirectoryHandle(nombre); return true; }catch(_){}
  return false;
}
/* Nombre libre: nunca se pisa un archivo que ya está. */
async function mdvVerNombreLibre(dir, nombre){
  if(!await mdvVerExiste(dir, nombre)) return nombre;
  const punto = nombre.lastIndexOf('.'), base = punto > 0 ? nombre.slice(0, punto) : nombre, ext = punto > 0 ? nombre.slice(punto) : '';
  for(let i = 2; i < 10000; i++){ const n = base + ' (' + i + ')' + ext; if(!await mdvVerExiste(dir, n)) return n; }
  throw Error('Demasiadas versiones de ' + nombre);
}
async function mdvVerEscribirNuevo(dir, nombre, datos){
  const libre = await mdvVerNombreLibre(dir, nombre);
  const fh = await dir.getFileHandle(libre, {create:true});
  const w = await fh.createWritable({keepExistingData:false});
  await w.write(datos instanceof Blob ? datos : new Blob([datos]));
  await w.close();
  return libre;
}
/* Registro de lo que crean las IAs: solo se añade, nunca se quita nada. */
async function mdvVerDeclarar(h, linea){
  const fh = await h.getFileHandle('REGISTRO_IA.md', {create:true});
  const antes = await (await fh.getFile()).text();
  const cab = antes ? '' : '# Registro de lo que crean las IAs en esta carpeta\n\nCada línea: cuándo · quién · qué · para qué. Nada de esta carpeta lo borra una IA.\n\n';
  const w = await fh.createWritable({keepExistingData:true});
  await w.seek(antes.length ? (await fh.getFile()).size : 0);
  await w.write(cab + linea + '\n');
  await w.close();
}
function mdvVerQuien(input){
  try{ return String(input?.ia || input?.quien || (typeof getActive === 'function' && getActive()?.name) || 'IA'); }catch(_){ return 'IA'; }
}

/* ── Capacidades para las IAs ── */
async function mdvVerListar(input){
  const h = await mdvVerNecesaria(false);
  const partes = input?.ruta ? mdvVerRutaSegura(input.ruta) : [];
  const dir = await mdvVerDir(h, partes, false);
  const items = [];
  for await (const [n, e] of dir.entries()){ if(items.length >= 500) break; items.push({nombre:n, tipo:e.kind === 'directory' ? 'carpeta' : 'archivo'}); }
  items.sort((a, b) => a.tipo.localeCompare(b.tipo) || a.nombre.localeCompare(b.nombre));
  return {carpeta:h.name, ruta:partes.join('/') || '.', items};
}
async function mdvVerLeer(input){
  const h = await mdvVerNecesaria(false);
  const partes = mdvVerRutaSegura(input?.ruta || input?.path);
  /* Dentro de un ZIP: «paquete.zip!/carpeta/archivo.txt» */
  const ruta = partes.join('/');
  const marca = ruta.indexOf('.zip!/');
  if(marca > 0 && typeof mdvZipTexto === 'function'){
    const zipRuta = mdvVerRutaSegura(ruta.slice(0, marca + 4)), dentro = ruta.slice(marca + 6);
    const dir = await mdvVerDir(h, zipRuta.slice(0, -1), false);
    const zip = await (await dir.getFileHandle(zipRuta[zipRuta.length - 1])).getFile();
    return {ruta, texto:String(await mdvZipTexto(zip, dentro)).slice(0, 400000)};
  }
  const dir = await mdvVerDir(h, partes.slice(0, -1), false);
  const f = await (await dir.getFileHandle(partes[partes.length - 1])).getFile();
  if(/\.zip$/i.test(f.name) && typeof mdvZipIndice === 'function'){
    const idx = await mdvZipIndice(f);
    return {ruta, zip:true, archivos:[...(idx.keys ? idx.keys() : Object.keys(idx))].slice(0, 2000), aviso:'Para leer uno: ruta «' + ruta + '!/carpeta/archivo»'};
  }
  if(f.size > 2e6) return {ruta, bytes:f.size, aviso:'Archivo grande: no se vuelca entero al chat.'};
  return {ruta, bytes:f.size, texto:await f.text()};
}
async function mdvVerCrear(input){
  const h = await mdvVerNecesaria(true);
  const nombre = String(input?.nombre || input?.archivo || '').trim();
  if(!nombre) throw Error('ver.crear necesita nombre (p. ej. "juego/coche.js") y contenido.');
  const para = String(input?.para || input?.motivo || '').trim();
  if(!para) throw Error('Declara para qué es lo que creas: campo "para".');
  const partes = mdvVerRutaSegura(nombre);
  const dir = await mdvVerDir(h, ['creaciones', ...partes.slice(0, -1)], true);
  const guardado = await mdvVerEscribirNuevo(dir, partes[partes.length - 1], String(input?.contenido ?? input?.texto ?? ''));
  const ruta = ['creaciones', ...partes.slice(0, -1), guardado].join('/');
  await mdvVerDeclarar(h, '- ' + new Date().toLocaleString('es-ES') + ' · ' + mdvVerQuien(input) + ' · creó `' + ruta + '` · ' + para);
  mdvVerPintar();
  return {ok:true, ruta, carpeta:h.name, declarado:true, aviso:guardado !== partes[partes.length - 1] ? 'Ya existía uno con ese nombre: se guardó como ' + guardado + ' sin tocar el anterior.' : ''};
}
/* Rehacer algo: copia limpia aparte; el original no se toca. */
async function mdvVerCopiaLimpia(input){
  const h = await mdvVerNecesaria(true);
  const origen = mdvVerRutaSegura(input?.origen || input?.ruta);
  const para = String(input?.para || input?.motivo || '').trim();
  if(!para) throw Error('Declara para qué haces la copia limpia: campo "para".');
  const fecha = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  const raiz = await mdvVerDir(h, ['copias-limpias'], true);
  const destino = await raiz.getDirectoryHandle(await mdvVerNombreLibre(raiz, origen[origen.length - 1] + '-' + fecha), {create:true});
  let n = 0;
  const copiar = async (desde, hacia) => {
    for await (const [nom, e] of desde.entries()){
      if(++n > 5000) throw Error('Demasiados archivos para una copia limpia (más de 5000).');
      if(e.kind === 'directory') await copiar(e, await hacia.getDirectoryHandle(nom, {create:true}));
      else await mdvVerEscribirNuevo(hacia, nom, await e.getFile());
    }
  };
  const padre = await mdvVerDir(h, origen.slice(0, -1), false);
  let fuente = null;
  try{ fuente = await padre.getDirectoryHandle(origen[origen.length - 1]); }catch(_){}
  if(fuente) await copiar(fuente, destino);
  else await mdvVerEscribirNuevo(destino, origen[origen.length - 1], await (await padre.getFileHandle(origen[origen.length - 1])).getFile());
  const ruta = 'copias-limpias/' + destino.name;
  await mdvVerDeclarar(h, '- ' + new Date().toLocaleString('es-ES') + ' · ' + mdvVerQuien(input) + ' · copia limpia de `' + origen.join('/') + '` en `' + ruta + '` · ' + para);
  mdvVerPintar();
  return {ok:true, ruta, archivos:n || 1, original:'intacto'};
}

/* ── Borrar: solo una persona, con doble confirmación y explicando qué es y qué pasa ── */
async function mdvBorrarSeguro({que, hace, hacer}){
  const texto1 = '¿Estás seguro?\n\nVas a borrar: ' + que + '\n\nQué pasa: ' + hace;
  if(!confirm(texto1)) return false;
  if(!confirm('¿Realmente estás seguro?\n\n' + que + '\n\nEsta es la segunda y última confirmación.')) return false;
  await hacer();
  return true;
}
globalThis.mdvBorrarSeguro = mdvBorrarSeguro;

/* ── Panel: qué carpeta es «ver» y qué han creado las IAs ── */
async function mdvVerPintar(){
  const host = document.getElementById('mdvVerPanel'); if(!host) return;
  const h = await mdvVerRecuperar();
  host.replaceChildren();
  const p = document.createElement('p'); p.className = 'hint';
  p.textContent = h ? 'Carpeta «ver»: ' + h.name + ' · lo que crean las IAs va a «creaciones/» y queda declarado en REGISTRO_IA.md. Ninguna IA borra nada aquí.' : 'Sin carpeta «ver». Pulsa «Abrir carpeta» para compartir una carpeta, ZIP o TAR con la IA.';
  host.appendChild(p);
}
function mdvVerRegistrar(){
  globalThis.MDVVer = {elegir:mdvVerElegir, listar:mdvVerListar, leer:mdvVerLeer, crear:mdvVerCrear, copiaLimpia:mdvVerCopiaLimpia};
  globalThis.MDVForjaOro?.register({id:'carpeta-ver', name:'Carpeta «ver»', file:'fuentes/workspace/ver.js', capabilities:[
    {id:'ver.listar', label:'Ver qué hay en la carpeta que te compartieron. input: {"ruta":"(opcional)"}', handler:'MDVVer.listar', tags:['ver','carpeta','zip','listar'], inputs:['ruta?'], outputs:['json']},
    {id:'ver.leer', label:'Leer un archivo de la carpeta compartida, también dentro de un ZIP: {"ruta":"paquete.zip!/src/main.js"}', handler:'MDVVer.leer', tags:['ver','leer','zip'], inputs:['ruta'], outputs:['texto']},
    {id:'ver.crear', label:'Crear un archivo NUEVO en la carpeta «ver» (va a creaciones/; nunca pisa ni borra). input: {"nombre":"juego/coche.js","contenido":"…","para":"qué es y para qué"}', handler:'MDVVer.crear', tags:['ver','crear','script','pieza'], inputs:['nombre','contenido','para'], outputs:['archivo']},
    {id:'ver.copia_limpia', label:'Rehacer algo en una COPIA LIMPIA aparte; el original queda intacto. input: {"origen":"creaciones/juego","para":"qué se rehace y por qué"}', handler:'MDVVer.copiaLimpia', tags:['ver','copia','rehacer'], inputs:['origen','para'], outputs:['carpeta']}
  ]});
  mdvVerPintar();
}
if(typeof document === 'undefined'){ /* pruebas sin navegador */ }
else if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mdvVerRegistrar); else mdvVerRegistrar();

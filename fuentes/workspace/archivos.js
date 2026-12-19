

/* ===== WORKSPACE REAL: carpeta del PC ===== */
let wsHandle = null, wsName = '', wsSavedName = '', wsLastUndo = null, wsLastOp = '';
let wsMode = localStorage.getItem('mdv_ws_mode') || 'ask';
/* La elección permanece; el permiso real sigue ligado a la carpeta concedida. */
if(!['read','ask','auto'].includes(wsMode)) wsMode='ask';
const WS_LABEL = {read:'Solo leer', ask:'Bajo confirmación', auto:'Control total'};
let wsAuto = wsMode==='auto';
// El modo es global y persistente. El navegador conserva sus permisos reales de acceso.
function wsControlGrantExpireForJob(jobId){return false;}
async function wsEnsureExternalAuthority(action, opts={}){
  if(wsMode==='read')throw Object.assign(new Error('Solo leer: no se modifica el PC/USB.'),{code:'MDV_PERMISSION'});
  if(wsMode==='ask'&&!opts.confirmed){
    if(opts.system)throw Object.assign(Error('Escritura automática pendiente de autorización.'),{code:'MDV_PERMISSION'});
    if(!confirm('¿Autorizar '+action+' en «'+wsName+'»?'))throw Object.assign(Error('Escritura no autorizada.'),{code:'MDV_PERMISSION'});
  }
  return true;
}
let mdvPendingLocalTask = null;
let mdvPapeleraConcedida = null;

function mdvOrdenPapelera(texto){
  const orden=String(texto).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .trim().replace(/^[¿¡]+|[.?!¡¿]+$/g,'').replace(/^por favor[, ]+/,'')
    .replace(/[, ]+por favor$/,'').replace(/\s+/g,' ');
  const sufijo='(?: (?:del (?:pc|sistema|ordenador)|de (?:mi|este) (?:pc|ordenador)|de reciclaje))?';
  if(new RegExp('^(?:vacia|vaciame|vaciar|limpia) (?:la|mi) papelera'+sufijo+'$').test(orden))return 'empty';
  if(new RegExp('^(?:(?:dime )?(?:cuanto (?:espacio )?ocupa|que hay en)|(?:muestra(?:me)?|ensena(?:me)?|ver)(?: el (?:contenido|tamano) de)?) (?:la|mi) papelera'+sufijo+'$').test(orden))return 'scan';
  return null;
}

async function mdvAbrirPapelera(raiz){
  if(!raiz)throw wsLocalGrantError('~/.local/share/Trash');
  let carpeta=raiz;
  try{
    if(carpeta.name!=='Trash'){
      for(const nombre of ['.local','share','Trash'])carpeta=await carpeta.getDirectoryHandle(nombre);
    }
    const files=await carpeta.getDirectoryHandle('files');
    const info=await carpeta.getDirectoryHandle('info');
    return {carpeta,files,info};
  }catch(error){
    if(error.name==='NotFoundError'||error.name==='TypeMismatchError')throw wsLocalGrantError('~/.local/share/Trash');
    throw error;
  }
}

async function mdvInventarioPapelera(dir,signal){
  const entradas=[];
  let bytes=0;
  for await(const [nombre,handle] of dir.entries()){
    signal?.throwIfAborted();
    if(handle.kind==='directory'){
      const hijos=await mdvInventarioPapelera(handle,signal);
      entradas.push({nombre,handle,hijos:hijos.entradas});
      bytes+=hijos.bytes;
    }else{
      const archivo=await handle.getFile();
      entradas.push({nombre,handle,bytes:archivo.size,fecha:archivo.lastModified});
      bytes+=archivo.size;
    }
  }
  return {entradas,bytes};
}

async function mdvQuitarDePapelera(padre,entrada,signal){
  signal?.throwIfAborted();
  if(wsMode==='read')throw new Error('Solo leer está activo.');
  const {nombre,handle}=entrada;
  const actual=handle.kind==='directory'?await padre.getDirectoryHandle(nombre):await padre.getFileHandle(nombre);
  if(!await handle.isSameEntry(actual))throw new Error('El elemento ha cambiado.');
  if(handle.kind==='directory'){
    for(const hijo of entrada.hijos)await mdvQuitarDePapelera(actual,hijo,signal);
  }else{
    const archivo=await actual.getFile();
    if(archivo.size!==entrada.bytes||archivo.lastModified!==entrada.fecha)throw new Error('El archivo ha cambiado.');
  }
  signal?.throwIfAborted();
  if(wsMode==='read')throw new Error('Solo leer está activo.');
  // El borrado no recursivo preserva lo que haya llegado después del inventario.
  await padre.removeEntry(nombre);
}

async function mdvConsultarPapelera(accion,signal){
  if(accion==='empty'&&wsMode==='read')throw new Error('Solo leer está activo. Puedes consultar la Papelera en este modo.');
  // La concesión de la Papelera es independiente de la carpeta de trabajo.
  const {carpeta,files,info}=await mdvAbrirPapelera(mdvPapeleraConcedida);
  const mode=accion==='empty'?'readwrite':'read';
  if(carpeta.queryPermission&&await carpeta.queryPermission({mode})!=='granted')throw wsLocalGrantError('~/.local/share/Trash');
  const {entradas,bytes}=await mdvInventarioPapelera(files,signal);
  const lista=entradas.map(e=>e.nombre).join('\n');
  const informe=entradas.length+' elementos en la Papelera · '+wsSize(bytes);
  const resultado={kind:'papelera',report:{elementos:entradas.length,bytes},summary:informe};
  if(accion!=='empty'||!entradas.length){
    if(lista)resultado.summary+='\n'+lista;
    return resultado;
  }
  if(wsMode==='read')throw new Error('Solo leer está activo.');
  signal?.throwIfAborted();
  if(!(confirm('¿Estás seguro? '+informe+'\n'+lista+'\n\nVas a ELIMINAR DEFINITIVAMENTE estos elementos de la Papelera del PC: ya no se podrán recuperar.')&&confirm('¿Realmente estás seguro?\n\nSegunda y última confirmación para vaciarlos de la Papelera.'))){
    resultado.report.cancelled=true;
    resultado.summary='Cancelado. Se conservan los elementos de la Papelera.';
    return resultado;
  }
  const fallos=[];
  let eliminados=0;
  for(const entrada of entradas){
    signal?.throwIfAborted();
    try{
      await mdvQuitarDePapelera(files,entrada,signal);
      eliminados++;
      // Si el sistema ya reutilizó el nombre, su metadato pertenece a la entrada nueva.
      try{
        if(entrada.handle.kind==='directory')await files.getDirectoryHandle(entrada.nombre);
        else await files.getFileHandle(entrada.nombre);
      }catch(error){
        if(error.name==='NotFoundError'){
          signal?.throwIfAborted();
          if(wsMode==='read')throw new Error('Solo leer está activo.');
          try{await info.removeEntry(entrada.nombre+'.trashinfo');}
          catch(metaError){if(metaError.name!=='NotFoundError')throw metaError;}
        }else if(error.name!=='TypeMismatchError')throw error;
      }
    }catch(error){
      if(error.name==='AbortError')throw error;
      fallos.push(entrada.nombre+' · '+error.message);
    }
  }
  resultado.report.eliminados=eliminados;
  resultado.report.fallos=fallos;
  resultado.summary='Papelera del PC · '+eliminados+' de '+entradas.length+' elementos eliminados.';
  if(fallos.length)resultado.summary+='\nIncidencias:\n'+fallos.join('\n');
  return resultado;
}

function mdvParseLocalMaintenanceIntent(text){
  const t=String(text||'').trim();
  const papelera=mdvOrdenPapelera(t);
  if(papelera)return {kind:'papelera',action:papelera,path:'~/.local/share/Trash',original:t,createdAt:Date.now()};
  const borrar=t.match(/^(?:por favor[, ]+)?(?:borra|elimina)\s+(el archivo|el fichero|la carpeta)\s+(.+)$/i);
  if(borrar){
    let destino=borrar[2].trim();
    const citado=destino.match(/^(?:"([^"]+)"|'([^']+)'|«([^»]+)»)\s*[.!]?$/);
    if(citado)destino=citado[1]||citado[2]||citado[3];
    return {kind:'borrar-ruta',path:'',destino,tipo:/carpeta/i.test(borrar[1])?'dir':'file',original:t,createdAt:Date.now()};
  }
  const m=t.match(/(?:file:\/\/)?((?:\/[\w .()\-ÁÉÍÓÚÜÑáéíóúüñ]+)+|[A-Za-z]:\\[^\n]+)/);
  const path=m?m[1].trim():(/\b(?:descargas|downloads|downoads|donwloads)\b/i.test(t)?'Descargas':'');
  const pregunta=/^\s*(?:(?:busca(?:me)?|dime|explica(?:me)?|enseña(?:me)?|propon(?:me)?)\s+)?(?:c[oó]mo|que comando|qu[eé] comando|qu[eé] script)\b/i.test(t);
  if(pregunta||/\b(?:script|comando|ejemplo)\s+(?:para|que)\b/i.test(t))return null;
  const sinBorrar=/\b(?:no(?:\s+me)?|sin|evita(?:r)?)\s+(?:borr\w*|elimin\w*|limpi\w*|desinstal\w*)\b/i.test(t);
  if(/duplicad|repetid|copias?\s+(?:exactas?|iguales?)/i.test(t)){
    const destructive=!sinBorrar&&/\b(?:borr(?:a|ar|ame|as|es|emos)|elimin(?:a|ar|ame|as|es|emos)|limpi(?:a|ar|ame|as|es|emos)|fuera|deja\s+(?:solo\s+)?uno|solo\s+uno)\b/i.test(t.normalize('NFD').replace(/[\u0300-\u036f]/g,''));
    return {kind:'dedupe',path,action:destructive?'delete-exact':'scan',explicitOrder:destructive,original:t,createdAt:Date.now()};
  }
  if(!sinBorrar&&/\b(?:desinstal|elimin|borr|limpi)(?:a|ar|ame|as|es)\b/i.test(t.normalize('NFD').replace(/[\u0300-\u036f]/g,'')) && /\b(restos?|residuos?|apps?|aplicaci[oó]n(?:es)?|programas?)\b/i.test(t)){
    const names=[];
    const quoted=[...t.matchAll(/[«"']([^«»"']{3,64})[»"']/g)].map(x=>x[1].trim());
    for(const q of quoted) if(!names.includes(q.toLowerCase())) names.push(q);
    const after=t.match(/(?:desinstal|elimin|borr|limpi)(?:ame|ar|a|as|es)(?:\s+(?:los|las|el|la|todos?|restos?|residuos?|de|del|de la|aplicaci[oó]n|programa))*\s+([A-Za-z0-9._ -]{3,48})/i);
    if(after){const q=after[1].replace(/\b(?:y|con|sus|restos?|residuos?|app|aplicaci[oó]n|programa)\b.*$/i,'').trim();if(q&&!names.some(n=>n.toLowerCase()===q.toLowerCase()))names.push(q)}
    const clean=names.map(x=>String(x).trim().replace(/\s+(?:en|de|desde)\s+(?:la\s+carpeta|mi\s+pc|descargas|downloads|debian|linux).*$/i,'')).filter(x=>x.length>=3&&!/^(?:apps?|programas?|aplicaciones?|restos?|residuos?|sin desinstalador|todos?|debian|linux)$/i.test(x)).slice(0,8);
    if(clean.length)return {kind:'cleanup-app',path,names:clean,action:'remove',explicitOrder:true,original:t,createdAt:Date.now()};
  }
  return null;
}
function mdvParseLocalDedupeIntent(text){return mdvParseLocalMaintenanceIntent(text)}
function mdvQueueLocalTask(task){if(!task.chatId&&typeof currentChatId!=='undefined')task.chatId=currentChatId;mdvPendingLocalTask=task;try{sessionStorage.setItem('mdv_pending_local_task',JSON.stringify(task))}catch(_){}}
function mdvLoadPendingLocalTask(){if(mdvPendingLocalTask)return mdvPendingLocalTask;try{mdvPendingLocalTask=JSON.parse(sessionStorage.getItem('mdv_pending_local_task')||'null')}catch(_){}return mdvPendingLocalTask}
function mdvClearPendingLocalTask(){mdvPendingLocalTask=null;try{sessionStorage.removeItem('mdv_pending_local_task')}catch(_){}}
function mdvPendingForChat(){
  const task=mdvLoadPendingLocalTask();
  return task&&(!task.chatId||typeof currentChatId==='undefined'||task.chatId===currentChatId)?task:null;
}
function mdvFollowLocalTask(text){
  const task=mdvPendingForChat(); if(!task)return null;
  const t=String(text||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.!¡¿?]+$/g,'');
  if(/^(?:cancela(?:r)?|olvidalo|no|detenlo)$/.test(t))return {...task,cancelled:true};
  // Una respuesta breve pertenece a la última solicitud de acceso de este chat.
  if(/^(?:si|vale|ok|hecho|listo)$/.test(t)){
    if(!Array.isArray(globalThis.history) && typeof history==='undefined')return null;
    return Array.isArray(history) && task.grantTurn && history.at(-2)?.grantTurn===task.grantTurn ? task : null;
  }
  if(!/^(?:adelante|continua(?:r)?|sigue|hazlo|concedido|borra(?:r|los)?|elimina(?:r|los)?|limpia(?:r)?)(?:\s+(?:por favor|ya|ahora|los duplicados))?$/.test(t))return null;
  if(task.kind==='dedupe'&&/^(?:borr|elimin|limpi)/.test(t))return {...task,action:'delete-exact',explicitOrder:true};
  return task;
}
function mdvDedupeSummary(rep){
  if(!rep)return 'Sin resultado.';
  if(rep.cancelled)return 'Borrado cancelado. No se ha eliminado ningún archivo.';
  const cleaned=rep.cleanup;
  return 'Archivos revisados: '+rep.filesScanned+' · grupos exactos: '+rep.groups.length+' · copias duplicadas: '+rep.duplicateFiles+' · espacio '+(cleaned?'liberado':'recuperable')+': '+wsSize(cleaned?cleaned.freedBytes:rep.reclaimBytes)+(cleaned?' · eliminadas: '+cleaned.deleted.length:'')+(cleaned&&cleaned.failed.length?' · fallos: '+cleaned.failed.length:'');
}
async function mdvRunPendingLocalTask(task,signal){
  if(!task)return null;
  signal?.throwIfAborted?.();
  if(task.kind==='trabajar-original'){
    if(!wsHandle||wsHandle===browserProjectHandle)throw wsLocalGrantError('la carpeta original del PC');
    if(task.chatId!==currentChatId)throw new Error('El encargo pertenece a otra conversación.');
    if(task.resumeJobId){
      const trabajo=currentJob();
      if(trabajo?.id!==task.resumeJobId||!mdvResumeChatJob(trabajo))throw new Error('El trabajo que querías retomar ya no está activo en este chat.');
    }else{
      mdvStartAutonomousJob(task.goal);
    }
    mdvClearPendingLocalTask();
    return {kind:task.kind,summary:'Trabajo iniciado sobre la carpeta original «'+wsName+'».'};
  }
  if(task.kind==='papelera'){
    const resultado=await mdvConsultarPapelera(task.action,signal);
    mdvClearPendingLocalTask();
    return resultado;
  }
  if(task.kind==='borrar-ruta'){
    if(!wsHandle||(typeof browserProjectHandle!=='undefined'&&wsHandle===browserProjectHandle))throw wsLocalGrantError('la carpeta original del PC');
    let ruta;
    try{
      if(/^(?:[\\/]|[a-z]:|[a-z]+:\/\/|~)/i.test(task.destino))throw new Error('Indica la ruta dentro de la carpeta del PC que tienes abierta.');
      ruta=wsCleanPath(task.destino);
      const report=await wsDelete(ruta,{tipo:task.tipo,signal,desdeChat:true});
      return {kind:task.kind,report,summary:report.cancelled?'Cancelado. Se conserva «'+ruta+'».':'Borrado «'+ruta+'» de «'+report.carpeta+'».'};
    }finally{mdvClearPendingLocalTask();}
  }
  if(task.kind==='dedupe'){
    const rep=await wsDedupeExact({path:task.path,action:task.action,explicitOrder:task.explicitOrder,signal});
    mdvClearPendingLocalTask();
    return {kind:'dedupe',report:rep,summary:mdvDedupeSummary(rep)};
  }
  if(task.kind==='cleanup-app'){
    const rep=await wsCleanupAppRemnants({path:task.path,names:task.names,action:task.action,explicitOrder:task.explicitOrder,signal});
    mdvClearPendingLocalTask();
    return {kind:'cleanup-app',report:rep,summary:rep.cancelled?'Borrado cancelado. No se ha eliminado ningún archivo.':'Restos atribuibles: '+rep.candidates.length+' · eliminados: '+(rep.cleanup?.deleted.length||0)+' · fallos: '+(rep.cleanup?.failed.length||0)};
  }
  throw new Error('Tarea local no reconocida');
}
let mdvLocalTaskRunning=null;
function mdvMensajeOperacionLocal(out){
  if(out.kind==='trabajar-original')return out.summary;
  const estado=out.report?.cancelled?'cancelada':out.report?.fallos?.length?'con incidencias':'completada';
  return '**Operación local '+estado+'** · '+out.summary;
}
async function mdvResumePendingLocalTask(){
  const task=mdvPendingForChat(); if(!task||(!wsHandle&&!(task.kind==='papelera'&&mdvPapeleraConcedida)))return null;
  if(mdvLocalTaskRunning)return mdvLocalTaskRunning;
  const startedAt=Date.now(),ctl=new AbortController();
  const ownChat=typeof currentChatId!=='undefined'?currentChatId:null;
  const ownBusy=typeof chatBusy!=='undefined'&&!chatBusy;
  if(ownBusy){setChatBusy(true);activeAbort=ctl;}
  mdvLocalTaskRunning=mdvRunPendingLocalTask(task,ctl.signal);
  try{
    const out=await mdvLocalTaskRunning;
    if(out&&typeof appendMsg==='function'&&ownChat===currentChatId){
      const content=mdvMensajeOperacionLocal(out),timing={startedAt,deliveredAt:Date.now()};
      appendMsg('assistant',content,timing);mdvHistoryAdd({role:'assistant',content,...timing});saveCurrentChat();
    }
    return out;
  }catch(e){if(e.name==='AbortError')mdvClearPendingLocalTask();throw e;}
  finally{mdvLocalTaskRunning=null;if(ownBusy){if(activeAbort===ctl)activeAbort=null;setChatBusy(false);}}
}
const wsPending = new Map();
const wsFolderPending = new Map();
let wsSeq = 0;

function wsIdb(){
  return new Promise((res, rej)=>{
    const r = indexedDB.open('mdv_ws', 1);
    r.onupgradeneeded = ()=>{ r.result.createObjectStore('kv'); };
    r.onsuccess = ()=>res(r.result);
    r.onerror = ()=>rej(r.error);
  });
}
async function wsIdbPut(k, v){
  const db = await wsIdb();
  return new Promise((res, rej)=>{
    const tx = db.transaction('kv','readwrite');
    tx.objectStore('kv').put(v, k);
    tx.oncomplete = ()=>{db.close();res();};
    tx.onerror = ()=>{db.close();rej(tx.error);};
    tx.onabort = ()=>{db.close();rej(tx.error||new Error('Transacción cancelada'));};
  });
}
async function wsIdbGet(k){
  const db = await wsIdb();
  return new Promise((res, rej)=>{
    const tx = db.transaction('kv','readonly');
    const q = tx.objectStore('kv').get(k);
    q.onsuccess = ()=>res(q.result);
    tx.oncomplete = ()=>db.close();
    tx.onabort = ()=>{db.close();rej(tx.error||new Error('Transacción cancelada'));};
    q.onerror = ()=>rej(q.error);
  });
}

const browserProjectKey = 'mdv_browser_project_v1';
let browserProjectHandle;
const browserProjectsIndexKey = 'mdv_browser_projects_index_v1';
let mdvBrowserImportCtl = null;
function mdvBrowserProjectMeta(raw=localStorage.getItem(browserProjectKey)){
  if(raw==='1'||!raw)return {id:'mar-de-vidrio-proyecto',name:'Proyecto del navegador'};
  try{const p=JSON.parse(raw);if(p&&/^mdv-proyecto-[a-f0-9]{32}$/.test(p.id)&&typeof p.name==='string')return p;}catch(_){}
  throw Error('Referencia de proyecto guardado inválida');
}
function mdvBrowserProjects(){try{return JSON.parse(localStorage.getItem(browserProjectsIndexKey)||'[]').filter(p=>p&&/^mdv-proyecto-[a-f0-9]{32}$/.test(p.id)&&typeof p.name==='string');}catch(_){return [];}}
function mdvRenderBrowserProjects(){
  const host=document.getElementById('mdvBrowserProjects');if(!host)return;
  host.replaceChildren();
  for(const p of [{id:'mar-de-vidrio-proyecto',name:'Proyecto del navegador'},...mdvBrowserProjects()]){
    const b=document.createElement('button');b.type='button';b.textContent=p.name;b.title=p.id;b.onclick=()=>abrirProyectoNavegador(p);host.append(b);
  }
}
async function obtenerProyectoNavegador(create,meta=mdvBrowserProjectMeta()){
  if (!navigator.storage?.getDirectory) throw Error('Este navegador no ofrece almacenamiento de proyecto.');
  const root = await navigator.storage.getDirectory();
  return root.getDirectoryHandle(meta.id, {create});
}
function mdvActivateBrowserProject(selected,meta){
  localStorage.setItem(browserProjectKey,meta.id==='mar-de-vidrio-proyecto'?'1':JSON.stringify(meta));
  browserProjectHandle=wsHandle=selected;wsName=meta.name;wsLastUndo=null;
  wsLastOp='Proyecto persistente en el navegador';
  // Una copia interna no hereda una concesión externa para otra carpeta.
  displayWorkspace();renderWsPanel();mdvRenderBrowserProjects();
}
async function abrirProyectoNavegador(meta){
  const status = document.getElementById('mdvProyectoEstado');
  try {
    meta=meta||mdvBrowserProjectMeta();
    const selected = await obtenerProyectoNavegador(meta.id==='mar-de-vidrio-proyecto',meta);
    mdvActivateBrowserProject(selected,meta);
    await refreshWsList();
    if(status)status.textContent = 'Proyecto abierto. Los archivos se guardan en este navegador.';
    if(typeof mdvProjectConnected==='function') mdvProjectConnected().catch(()=>{});
  } catch (error) { if(status)status.textContent = error.message; }
}
/* Importación transaccional: los archivos se escriben por bloques a una carpeta OPFS
   nueva, verificando el tamaño de cada copia. No se toca el proyecto activo ni el
   original hasta que todas las escrituras han terminado. */
async function mdvImportBrowserProject(files){
  if(!files?.length)return null;
  if(mdvBrowserImportCtl)throw Error('Ya hay una importación activa');
  if(!navigator.storage?.getDirectory)throw Error('No hay almacenamiento editable en este navegador.');
  const status=document.getElementById('mdvProyectoEstado');
  const ctl=new AbortController();mdvBrowserImportCtl=ctl;
  const names=new Set();let name='',bytes=0;
  const entries=[];
  let storage=null,meta=null,selected=null,committed=false;
  try{
    for(const f of files){
      const parts=String(f.webkitRelativePath||'').split('/');
      if(parts.length<2||parts.some(x=>!x||x==='.'||x==='..'||/[\\\u0000]/.test(x)))throw Error('Ruta de carpeta no válida: '+f.name);
      if(!name)name=parts[0];if(parts.shift()!==name)throw Error('Selecciona una sola carpeta de proyecto');
      const path=parts.join('/');if(names.has(path))throw Error('Ruta duplicada: '+path);names.add(path);
      entries.push({file:f,parts,path});bytes+=f.size;
    }
    const previous=wsHandle;
    const estimate=await navigator.storage.estimate?.();
    if(estimate&&Number.isFinite(estimate.quota)&&Number.isFinite(estimate.usage)&&bytes>estimate.quota-estimate.usage)throw Error('No hay espacio suficiente para la copia editable');
    const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    meta={id:'mdv-proyecto-'+token,name,importedAt:Date.now()};
    storage=await navigator.storage.getDirectory();selected=await storage.getDirectoryHandle(meta.id,{create:true});
    let copied=0,count=0;
    for(const e of entries){
      ctl.signal.throwIfAborted();let dir=selected;
      for(const part of e.parts.slice(0,-1))dir=await dir.getDirectoryHandle(part,{create:true});
      const target=await dir.getFileHandle(e.parts.at(-1),{create:true});
      await mdvCopiarFlujo(e.file,target,ctl.signal,(n)=>{if(status)status.textContent='Importando '+e.path+' · '+wsSize(copied+n)+' / '+wsSize(bytes);});
      copied+=e.file.size;count++;
    }
    ctl.signal.throwIfAborted();
    if(wsHandle!==previous)throw Error('El proyecto cambió durante la importación; no se sustituirá la sesión activa.');
    // Guardar primero el índice; si la activación falla, la copia sigue recuperable.
    localStorage.setItem(browserProjectsIndexKey,JSON.stringify([...mdvBrowserProjects(),meta]));committed=true;
    mdvActivateBrowserProject(selected,meta);
    await refreshWsList();
    if(status)status.textContent='Copia editable lista: '+count+' archivos · '+wsSize(copied)+'. El original no se modifica; exporta los cambios cuando termines.';
    if(typeof mdvProjectConnected==='function')mdvProjectConnected().catch(()=>{});
    return selected;
  }catch(e){if(!committed&&storage&&meta)try{await storage.removeEntry(meta.id,{recursive:true});}catch(_){}if(status)status.textContent='Importación no completada: '+e.message;throw e;}
  finally{mdvBrowserImportCtl=null;}
}
function mdvCancelBrowserImport(){mdvBrowserImportCtl?.abort();}
async function mdvOpenSelectedFolder(files){
  if(!navigator.storage?.getDirectory)return useSnapshot(files);
  return mdvImportBrowserProject(files);
}
async function mdvZip64Write(entries, sink, signal){
  const encoder=new TextEncoder(), directory=[];
  let offset=0n;
  const write=async bytes=>{signal?.throwIfAborted();await sink.write(bytes);offset+=BigInt(bytes.byteLength);};
  const header=(length,fields)=>{
    const bytes=new Uint8Array(length),v=new DataView(bytes.buffer);
    for(const [at,size,value] of fields){
      if(size===2)v.setUint16(at,value,true);
      if(size===4)v.setUint32(at,value,true);
      if(size===8)v.setBigUint64(at,value,true);
    }
    return bytes;
  };
  for await(const entry of entries){
    const path=encoder.encode(entry.path);
    if(!path.length||path.length>65535)throw Error('Ruta demasiado larga para ZIP: '+entry.path);
    const start=offset, size=BigInt(entry.file?.size||0);
    const flags=0x808;
    await write(header(30,[[0,4,0x04034b50],[4,2,45],[6,2,flags],[12,2,33],
      [18,4,0xffffffff],[22,4,0xffffffff],[26,2,path.length],[28,2,20]]));
    await write(path);
    await write(header(20,[[0,2,1],[2,2,16],[4,8,size],[12,8,size]]));
    let crc=-1,written=0n;
    if(entry.file){
      const reader=entry.file.stream().getReader();
      const abort=()=>{reader.cancel(signal.reason).catch(()=>{});};
      signal?.addEventListener('abort',abort,{once:true});
      try{
        while(true){
          signal?.throwIfAborted();
          const {value,done}=await reader.read();
          if(done)break;
          for(let i=0;i<value.length;i++)crc=(crc>>>8)^mdvZipCrcTable[(crc^value[i])&255];
          await write(value);
          written+=BigInt(value.length);
        }
      }finally{signal?.removeEventListener('abort',abort);await reader.cancel().catch(()=>{});}
    }
    if(written!==size)throw Error('Cambió el tamaño de '+entry.path);
    crc=(crc^-1)>>>0;
    await write(header(24,[[0,4,0x08074b50],[4,4,crc],[8,8,size],[16,8,size]]));
    directory.push({path,flags,start,size,crc,folder:!entry.file});
  }
  const central=offset;
  for(const entry of directory){
    const {path,flags,start,size,crc,folder}=entry;
    await write(header(46,[[0,4,0x02014b50],[4,2,45],[6,2,45],[8,2,flags],[14,2,33],
      [16,4,crc],[20,4,0xffffffff],[24,4,0xffffffff],[28,2,path.length],[30,2,28],
      [38,4,folder?16:0],[42,4,0xffffffff]]));
    await write(path);
    await write(header(28,[[0,2,1],[2,2,24],[4,8,size],[12,8,size],[20,8,start]]));
  }
  const centralLength=offset-central, end=offset, count=BigInt(directory.length);
  await write(header(56,[[0,4,0x06064b50],[4,8,44n],[12,2,45],[14,2,45],[24,8,count],[32,8,count],[40,8,centralLength],[48,8,central]]));
  await write(header(20,[[0,4,0x07064b50],[8,8,end],[16,4,1]]));
  await write(header(22,[[0,4,0x06054b50],[8,2,0xffff],[10,2,0xffff],[12,4,0xffffffff],[16,4,0xffffffff]]));
  return {entradas:directory.length,bytes:offset};
}

async function *mdvZipWorkspaceEntries(dir,prefix=''){
  for await(const [name,handle] of dir.entries()){
    if(!name||name==='.'||name==='..'||/[\\/\u0000]/.test(name))throw Error('Ruta del proyecto no válida: '+name);
    const path=prefix+name;
    if(handle.kind==='directory'){
      yield {path:path+'/'};
      yield*mdvZipWorkspaceEntries(handle,path+'/');
    }else yield {path,file:await handle.getFile()};
  }
}

async function exportarProyectoNavegador(){
  const status=document.getElementById('mdvProyectoEstado');
  let writable,temporary,staging,retain=false;
  try{
    const selected=wsHandle;
    if(!selected)throw Error('Abre un proyecto antes de exportar.');
    const name='Mar-de-Vidrio-proyecto.zip';
    let destination;
    if(typeof window.showSaveFilePicker==='function')destination=await window.showSaveFilePicker({suggestedName:name});
    if(selected!==wsHandle)throw Error('El proyecto cambió durante la exportación.');
    if(!navigator.storage?.getDirectory)throw Error('El navegador no ofrece almacenamiento para verificar la exportación.');
    staging=await (await navigator.storage.getDirectory()).getDirectoryHandle('mdv-exportaciones',{create:true});
    temporary=crypto.randomUUID()+'.zip';
    const target=await staging.getFileHandle(temporary,{create:true});
    writable=await target.createWritable();
    if(status)status.textContent='Exportando ZIP64 por bloques…';
    const result=await mdvZip64Write(mdvZipWorkspaceEntries(selected),writable);
    await writable.close();
    writable=null;
    const archive=await target.getFile();
    if(status)status.textContent='Verificando el contenido del ZIP64…';
    const entries=await mdvZipIndice(archive,true);
    if(entries.size!==result.entradas||BigInt(archive.size)!==result.bytes)throw Error('Inventario ZIP64 incompleto.');
    for(const entry of entries.values())await mdvZipEntryTo(archive,entry,undefined,()=>{});
    if(destination){
      if(selected!==wsHandle)throw Error('El proyecto cambió antes de guardar la exportación.');
      const previous=await destination.getFile();
      if(previous.size){
        const backup=await staging.getFileHandle(temporary+'.anterior',{create:true});
        await mdvCopiarFlujo(previous,backup);
      }
      await mdvCopiarFlujo(archive,destination);
    }else{
      const url=URL.createObjectURL(archive);
      const link=document.createElement('a');link.href=url;link.download=name;link.click();
      retain=true;
      setTimeout(()=>{URL.revokeObjectURL(url);staging.removeEntry(temporary).catch(()=>{});},60000);
    }
    if(status)status.textContent='ZIP64 verificado · '+result.entradas+' entradas · '+result.bytes+' bytes.';
  }catch(error){
    if(writable)await writable.abort().catch(()=>{});
    if(status)status.textContent=error.name==='AbortError'?'Exportación cancelada.':error.message;
  }finally{
    if(staging&&temporary&&!retain)await staging.removeEntry(temporary).catch(()=>{});
  }
}
async function pickWorkspace(opts={}){
  if(!window.showDirectoryPicker){
    toast('Para trabajar sobre los archivos originales, abre Mar de Vidrio en un navegador con selector de carpetas, como Chrome.');return null;
  }
  try{
    const hint=String(opts.localPath||'').toLowerCase();
    const startIn=/descargas|downloads/.test(hint)?'downloads':'documents';
    const mode=wsMode==='read'?'read':'readwrite';
    const h = await window.showDirectoryPicker({mode, startIn});
    const perm = typeof h.queryPermission==='function' && await h.queryPermission({mode})==='granted'?'granted':await h.requestPermission({mode});
    if(perm !== 'granted'){ toast('Permiso denegado: no se escribirá nada'); return; }
    localStorage.removeItem(browserProjectKey);
    wsHandle = h; wsName = h.name; displayWorkspace(); wsLastUndo = null;
    globalThis.mdvTerminal?.enlazarHandle?.(h);
    try{await wsIdbPut('handle', h)}catch(e){toast('Carpeta abierta; no se pudo guardar su acceso: '+e.message);}
    wsLastOp = 'Carpeta original del PC: '+h.name;
    renderWsPanel();
    try{await refreshWsList()}catch(e){toast('Carpeta concedida; listado: '+e.message);}
    const mantenimiento=opts.localTask||!!mdvPendingForChat();
    
    toast('Carpeta lista: ' + wsName);
    if(!mantenimiento&&!opts.shareOnly&&typeof mdvProjectConnected==='function') mdvProjectConnected().catch(()=>{});
    if(!opts.shareOnly && !opts.deferResume && mdvPendingForChat())await mdvResumePendingLocalTask().catch(e=>toast(e.message,'err'));
    return h;
  }catch(e){
    if(e && e.name !== 'AbortError') toast('No se pudo abrir: ' + e.message);
    return null;
  }
}
async function reconnectWorkspace(){
  try{
    if (wsHandle && wsHandle === browserProjectHandle) return abrirProyectoNavegador();
    const h = wsHandle || await wsIdbGet('handle');
    if(!h){ toast('No hay carpeta guardada: elige una'); return; }
    const perm = await h.requestPermission({mode:wsMode==='read'?'read':'readwrite'});
    if(perm !== 'granted'){ toast('Permiso no concedido'); return; }
    wsHandle = h; wsName = h.name; displayWorkspace();
    globalThis.mdvTerminal?.enlazarHandle?.(h);
    renderWsPanel();
    await refreshWsList();
    const mantenimiento=!!mdvPendingForChat();
    
    toast('Carpeta reconectada: ' + wsName);
    if(!mantenimiento&&typeof mdvProjectConnected==='function') mdvProjectConnected().catch(()=>{});
    if(mdvPendingForChat())await mdvResumePendingLocalTask().catch(e=>toast(e.message,'err'));
  }catch(e){ toast('No se pudo reconectar: ' + e.message); }
}
async function restoreWorkspace(){
  try{
    if (localStorage.getItem(browserProjectKey)){
      const meta=mdvBrowserProjectMeta();
      browserProjectHandle = wsHandle = await obtenerProyectoNavegador(false,meta);
      wsName = meta.name;
      mdvRenderBrowserProjects();
      displayWorkspace();
      await refreshWsList();
      renderWsPanel();
      if(typeof mdvProjectConnected==='function') mdvProjectConnected().catch(()=>{});
      return;
    }
    const h = await wsIdbGet('handle');
    if(h){
      wsSavedName = h.name;
      let perm = 'prompt';
      try{ perm = await h.queryPermission({mode:wsMode==='read'?'read':'readwrite'}); }catch(_){}
      if(perm === 'granted'){ wsHandle = h; wsName = h.name; displayWorkspace(); setTimeout(()=>globalThis.mdvTerminal?.enlazarHandle?.(h),1500); await refreshWsList(); if(typeof mdvProjectConnected==='function') mdvProjectConnected().catch(()=>{}); }
    }
  }catch(_){}
  mdvRenderBrowserProjects();
  renderWsPanel();
}
function setWsMode(mode){
  wsMode = ['read','ask','auto'].includes(mode) ? mode : 'ask';
  wsAuto = wsMode === 'auto';
  localStorage.setItem('mdv_ws_mode', wsMode);
  localStorage.setItem('mdv_ws_auto', wsAuto?'1':'0');
  renderWsPanel();
  try{ window.dispatchEvent(new CustomEvent('mdv-escudo', {detail:{modo:wsMode}})); }catch(_){}
}
async function chooseWsMode(mode){
  closeMenus();
  setWsMode(mode);
  if(wsMode!=='read'&&wsHandle&&(typeof browserProjectHandle==='undefined'||wsHandle!==browserProjectHandle)&&typeof wsHandle.queryPermission==='function'&&typeof wsHandle.requestPermission==='function'){
    try{if(await wsHandle.queryPermission({mode:'readwrite'})!=='granted')await wsHandle.requestPermission({mode:'readwrite'});}catch(_){}
  }
  toast({read:'Solo lectura del PC/USB: revisión, pruebas e informes, sin escribir código ni modificar proyectos.',ask:'Bajo confirmación: revisión y pruebas libres; confirmar antes de escribir o borrar en el PC.',auto:'Control total: ejecución autónoma del encargo; pregunta antes de borrar, sustituir lo tuyo, conectarse fuera o tocar secretos.'}[wsMode]);
}
function openFilesFromMenu(){ closeMenus(); openFiles(); }

function wsLocalPathLabel(path){
  const raw=String(path||'').trim().replace(/\\/g,'/').replace(/^file:\/\//i,'');
  return raw || '(carpeta local)';
}
function wsLocalFolderToken(v){const s=String(v||'').toLowerCase();return /^(?:descargas|downloads|downoads|donwloads)$/.test(s)?'downloads':s;}
function wsLocalPathMatchesWorkspace(path){
  if(!wsHandle)return false;
  const raw=String(path||'').trim().replace(/\\/g,'/').replace(/^file:\/\//i,'').replace(/\/+$/,'');
  return !raw||wsLocalFolderToken(raw.split('/').filter(Boolean).pop())===wsLocalFolderToken(wsName);
}
function wsLocalGrantError(path){return Object.assign(new Error('ACCESS_GRANT_REQUIRED:'+wsLocalPathLabel(path)),{code:'ACCESS_GRANT_REQUIRED',localPath:wsLocalPathLabel(path)});}
async function wsLocalTaskRoot(path){
  if(!wsHandle)throw wsLocalGrantError(path);
  const raw=String(path||'').trim().replace(/\\/g,'/').replace(/^file:\/\//i,'').replace(/\/+$/,'');
  if(!raw)return {base:wsHandle,prefix:''};
  const bits=raw.split('/').filter(Boolean),token=wsLocalFolderToken(wsName);
  if(bits.length===1&&wsLocalFolderToken(bits[0])===token)return {base:wsHandle,prefix:''};
  if(bits.some(x=>x==='.'||x==='..'))throw new Error('Ruta fuera de la carpeta concedida.');
  const idx=bits.findIndex(x=>wsLocalFolderToken(x)===token);
  if(idx<0&&(/^(?:[A-Za-z]:)?\//.test(raw)||wsLocalFolderToken(raw)==='downloads'))throw wsLocalGrantError(path);
  const prefix=idx>=0?bits.slice(idx+1).join('/'):raw;
  try{return {base:await wsDirAt(prefix,false),prefix};}catch(e){if(e.name==='NotFoundError'||e.name==='TypeMismatchError')throw wsLocalGrantError(path);throw e;}
}
async function wsEnsureWorkspaceForLocalTask(path){await wsLocalTaskRoot(path);return true;}
async function wsQuickFingerprint(file){
  const n=file.size, chunk=65536, parts=[];
  const offsets=[0,Math.max(0,Math.floor(n/2)-Math.floor(chunk/2)),Math.max(0,n-chunk)];
  for(const off of [...new Set(offsets)]){
    const ab=await file.slice(off,Math.min(n,off+chunk)).arrayBuffer();
    parts.push(new Uint8Array(ab));
  }
  let total=8; for(const a of parts) total+=a.byteLength;
  const data=new Uint8Array(total); const dv=new DataView(data.buffer);
  dv.setBigUint64(0,BigInt(n));
  let pos=8; for(const a of parts){data.set(a,pos);pos+=a.byteLength;}
  const dig=await crypto.subtle.digest('SHA-256',data);
  return Array.from(new Uint8Array(dig)).map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function wsFilesEqualExact(a,b,signal,onProgress){
  if(a.size!==b.size)return false;
  const step=1024*1024;
  for(let off=0;off<a.size;off+=step){
    signal?.throwIfAborted?.();
    const [aa,bb]=await Promise.all([a.slice(off,off+step).arrayBuffer(),b.slice(off,off+step).arrayBuffer()]);
    const x=new Uint8Array(aa),y=new Uint8Array(bb); if(x.length!==y.length)return false;
    for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;
    if(onProgress)onProgress(Math.min(a.size,off+step),a.size);
    if(off && off%(32*step)===0)await new Promise(r=>setTimeout(r,0));
  }
  return true;
}
async function wsWalkFiles(dir,prefix,signal,out){
  for await(const [name,h] of dir.entries()){
    signal?.throwIfAborted?.();
    if(name==='.mdv_papelera'||name==='.git'||name==='node_modules')continue;
    const rel=prefix?prefix+'/'+name:name;
    if(h.kind==='directory')await wsWalkFiles(h,rel,signal,out);
    else{try{const f=await h.getFile();out.push({rel,handle:h,file:f,size:f.size,modified:f.lastModified||0});}catch(_){}}
    if(out.length%200===0)await new Promise(r=>setTimeout(r,0));
  }
}
function wsPickDuplicateKeeper(items){
  return [...items].sort((a,b)=>(a.rel.length-b.rel.length)||(a.modified-b.modified)||a.rel.localeCompare(b.rel))[0];
}
async function wsFindExactDuplicates(opts={}){
  const signal=opts.signal,{base,prefix}=await wsLocalTaskRoot(opts.path);
  const files=[]; await wsWalkFiles(base,prefix,signal,files);
  const bySize=new Map();
  for(const it of files){const a=bySize.get(it.size)||[];a.push(it);bySize.set(it.size,a)}
  const groups=[]; let compared=0;
  for(const [size,items] of bySize){
    if(items.length<2)continue;
    const byQuick=new Map();
    for(const it of items){signal?.throwIfAborted?.();const q=await wsQuickFingerprint(it.file);const a=byQuick.get(q)||[];a.push(it);byQuick.set(q,a)}
    for(const cand of byQuick.values()){
      if(cand.length<2)continue;
      const remaining=[...cand];
      while(remaining.length){
        const rep=remaining.shift(), exact=[rep];
        for(let i=remaining.length-1;i>=0;i--){
          const other=remaining[i]; compared++;
          if(await wsFilesEqualExact(rep.file,other.file,signal,opts.onProgress)){exact.push(other);remaining.splice(i,1)}
        }
        if(exact.length>1){const keeper=wsPickDuplicateKeeper(exact);groups.push({size,keeper:keeper.rel,duplicates:exact.filter(x=>x!==keeper).map(x=>x.rel),count:exact.length});}
      }
    }
  }
  groups.sort((a,b)=>b.size*(b.count-1)-a.size*(a.count-1));
  const reclaim=groups.reduce((n,g)=>n+g.size*g.duplicates.length,0);
  return {version:1,workspace:wsName,rootPrefix:prefix,filesScanned:files.length,groups,duplicateFiles:groups.reduce((n,g)=>n+g.duplicates.length,0),reclaimBytes:reclaim,comparisons:compared,at:new Date().toISOString()};
}
async function wsDeleteExactDuplicates(report,opts={}){
  if(!report||!Array.isArray(report.groups))throw new Error('Informe de duplicados no válido');
  const deleted=[],failed=[]; let freed=0;
  if(report.workspace!==wsName)throw new Error('El informe pertenece a otra carpeta.');
  const paths=report.groups.flatMap(g=>g.duplicates);
  if(!paths.length)return {deleted,failed,freedBytes:0};
  if(wsMode==='read')await wsEnsureExternalAuthority('eliminar duplicados exactos');
  /* Regla de la casa: borrar del PC pide DOBLE confirmación, diciendo qué se borra y qué pasa. */
  const listaDup=paths.slice(0,40).join('\n')+(paths.length>40?'\n… y '+(paths.length-40)+' más':'');
  if(!(confirm('¿Borrar estos duplicados exactos del PC en «'+wsName+'»? ¿Estás seguro? Vas a BORRAR del disco de tu PC '+paths.length+' archivo(s) duplicado(s). Se queda una copia de cada uno; estos se borran de verdad y no van a la papelera:\n'+listaDup)
    && confirm('¿Realmente estás seguro?\n\nSegunda y última confirmación para borrar '+paths.length+' archivo(s) del PC.')))return {deleted,failed,freedBytes:0,cancelled:true};
  await wsEnsureExternalAuthority('eliminar duplicados exactos',{...opts,confirmed:true});
  const root=wsHandle, keepers=new Set(report.groups.map(g=>g.keeper));
  for(const g of report.groups){
    for(const rel of g.duplicates){
      opts.signal?.throwIfAborted?.();
      try{
        if(root!==wsHandle||keepers.has(rel)||rel===g.keeper)throw new Error('Origen cambiado o archivo a conservar');
        const keeper=await wsGetHandle(g.keeper),src=await wsGetHandle(rel);
        if(src.kind!=='file'||keeper.kind!=='file')throw new Error('No es archivo');
        const a=await keeper.h.getFile(),b=await src.h.getFile();
        if(a.size!==g.size||b.size!==g.size||!await wsFilesEqualExact(a,b,opts.signal))throw new Error('El contenido cambió desde el escaneo');
        const nowA=await keeper.h.getFile(),nowB=await src.h.getFile();
        if(nowA.lastModified!==a.lastModified||nowB.lastModified!==b.lastModified||nowA.size!==a.size||nowB.size!==b.size||root!==wsHandle)throw new Error('Archivo o carpeta cambiado durante la verificación');
        opts.signal?.throwIfAborted?.();await src.dir.removeEntry(src.name);deleted.push(rel);freed+=b.size;
      }catch(e){if(e.name==='AbortError')throw e;failed.push({path:rel,error:String(e&&e.message||e)});}
      if(deleted.length%50===0)await new Promise(r=>setTimeout(r,0));
    }
  }
  const result={version:1,workspace:wsName,deleted,failed,freedBytes:freed,kept:report.groups.map(g=>g.keeper),at:new Date().toISOString()};
  try{localStorage.setItem('mdv_last_dedupe_report',JSON.stringify(result));}catch(_){ }
  wsLastOp='Duplicados exactos eliminados: '+deleted.length+' · '+wsSize(freed)+' liberados'; renderWsPanel();
  try{await refreshWsList();}catch(_){ }
  return result;
}
async function wsDedupeExact(opts={}){
  const report=await wsFindExactDuplicates(opts);
  if(opts.action==='delete-exact'){
    const result=await wsDeleteExactDuplicates(report,opts);
    return {...report,cleanup:result,...(result.cancelled?{cancelled:true}:{})};
  }
  return report;
}

function wsNormOwnerToken(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'')}
function wsOwnerMatchName(name,tokens){const n=wsNormOwnerToken(name);return !!n&&tokens.some(t=>n===t||n.startsWith(t)||n.endsWith(t)||n.includes(t+'cache')||n.includes(t+'config')||n.includes(t+'data')||n.includes(t+'temp'))}
async function wsWalkEntries(dir,prefix,signal,out){
  for await(const [name,h] of dir.entries()){
    signal?.throwIfAborted?.();
    if(name==='.mdv_papelera'||name==='.git'||name==='node_modules')continue;
    const rel=prefix?prefix+'/'+name:name;
    out.push({rel,name,kind:h.kind,parent:dir,handle:h});
    if(h.kind==='directory')await wsWalkEntries(h,rel,signal,out);
    if(out.length%200===0)await new Promise(r=>setTimeout(r,0));
  }
}
function wsTopOwnedCandidates(items,tokens){
  const matched=items.filter(it=>wsOwnerMatchName(it.name,tokens)).sort((a,b)=>a.rel.split('/').length-b.rel.split('/').length||a.rel.localeCompare(b.rel));
  const kept=[];
  for(const it of matched){if(kept.some(k=>it.rel===k.rel||it.rel.startsWith(k.rel+'/')))continue;kept.push(it)}
  return kept;
}
async function wsFindAppRemnants(opts={}){
  const {base,prefix}=await wsLocalTaskRoot(opts.path);
  const names=(Array.isArray(opts.names)?opts.names:[]).map(x=>String(x).trim()).filter(x=>x.length>=3).slice(0,12);
  const tokens=[...new Set(names.map(wsNormOwnerToken).filter(x=>x.length>=3))];
  if(!tokens.length)throw new Error('Indica al menos una aplicación o nombre de restos (mínimo 3 caracteres).');
  const entries=[];await wsWalkEntries(base,prefix,opts.signal,entries);
  const candidates=wsTopOwnedCandidates(entries,tokens).map(it=>({path:it.rel,name:it.name,kind:it.kind,matched:names.filter(n=>wsOwnerMatchName(it.name,[wsNormOwnerToken(n)]))}));
  return {version:1,workspace:wsName,names,candidates,entriesScanned:entries.length,at:new Date().toISOString()};
}
async function wsRemoveAppRemnants(report,opts={}){
  if(!report||!Array.isArray(report.candidates))throw new Error('Informe de restos no válido');
  const deleted=[],failed=[];
  if(report.workspace!==wsName)throw new Error('El informe pertenece a otra carpeta.');
  if(!report.candidates.length)return {deleted,failed};
  if(wsMode==='read')await wsEnsureExternalAuthority('eliminar restos');
  /* Regla de la casa: borrar del PC pide DOBLE confirmación, diciendo qué se borra y qué pasa. */
  const rutasRestos=report.candidates.map(c=>c.path);
  const listaRestos=rutasRestos.slice(0,40).join('\n')+(rutasRestos.length>40?'\n… y '+(rutasRestos.length-40)+' más':'');
  if(!(confirm('¿Borrar estos archivos o carpetas del PC en «'+wsName+'»? ¿Estás seguro? Vas a BORRAR del disco de tu PC '+rutasRestos.length+' archivo(s) o carpeta(s) porque su nombre coincide con «'+(report.names||[]).join(', ')+'». Se borran de verdad, con todo lo que tengan dentro, y no van a la papelera:\n'+listaRestos)
    && confirm('¿Realmente estás seguro?\n\nSegunda y última confirmación para borrar '+rutasRestos.length+' archivo(s) o carpeta(s) del PC.')))return {deleted,failed,cancelled:true};
  await wsEnsureExternalAuthority('eliminar restos',{...opts,confirmed:true});
  const root=wsHandle,tokens=report.names.map(wsNormOwnerToken);
  for(const c of report.candidates){
    opts.signal?.throwIfAborted?.();
    try{if(root!==wsHandle)throw new Error('Carpeta cambiada');const src=await wsGetHandle(c.path);if(!wsOwnerMatchName(src.name,tokens))throw new Error('El nombre ya no coincide');await src.dir.removeEntry(src.name,{recursive:true});deleted.push(c.path)}catch(e){if(e.name==='AbortError')throw e;failed.push({path:c.path,error:String(e&&e.message||e)})}
    if((deleted.length+failed.length)%30===0)await new Promise(r=>setTimeout(r,0));
  }
  wsLastOp='Restos eliminados: '+deleted.length+' · '+report.names.join(', ');renderWsPanel();try{await refreshWsList()}catch(_){}
  return {version:1,workspace:wsName,names:report.names,deleted,failed,at:new Date().toISOString()};
}
async function wsCleanupAppRemnants(opts={}){
  const report=await wsFindAppRemnants(opts);
  if(opts.action==='remove'){
    const cleanup=await wsRemoveAppRemnants(report,opts);return {...report,cleanup,...(cleanup.cancelled?{cancelled:true}:{})};
  }
  return report;
}

function wsCleanPath(p){
  let s = String(p || '').trim().replace(/\\/g,'/').replace(/^\/+/,'').replace(/^(\.\/)+/,'');
  if(!s) throw new Error('Ruta vacía');
  if(/^[a-zA-Z]:/.test(s)) throw new Error('No se permiten rutas absolutas');
  const parts = s.split('/').filter(Boolean);
  if(!parts.length) throw new Error('Ruta vacía');
  if(parts.some(x => x==='.' || x==='..')) throw new Error('La ruta intenta salir de la carpeta');
  return parts.join('/');
}
async function wsDirFor(rel, create, root=wsHandle){
  const parts = wsCleanPath(rel).split('/');
  const file = parts.pop();
  let dir = root;
  for(const p of parts) dir = await dir.getDirectoryHandle(p, {create});
  return {dir, file};
}
async function wsWrite(rel,text,opts={}){
  if(!opts.agent||opts.system)return wsWriteRaw(rel,text,opts);
  const reg=globalThis.MDVTIMERegistro;if(!reg)throw Error('Registro TIME no disponible');
  const path=wsCleanPath(rel),root=opts.root||wsHandle,J=typeof currentJob==='function'?currentJob():null;
  if(typeof mdvEncargoPermite==='function'&&!mdvEncargoPermite(path))throw mdvEncargoFuera(path);
  const ensure=()=>{if(root!==wsHandle)throw Object.assign(Error('La carpeta activa cambió'),{code:'MDV_WORKSPACE_WAIT'});};
  ensure();await wsEnsureExternalAuthority('escribir '+path,opts);ensure();
  const read=async()=>{try{const {dir,file}=await wsDirFor(path,false,root);return await (await dir.getFileHandle(file)).getFile();}catch(e){if(e.name==='NotFoundError')return null;throw e;}};
  const content=text instanceof Blob?text:new Blob([String(text)]);
  const proof=await reg.write({path,jobId:J?.id,content,read,write:()=>{ensure();return wsWriteRaw(path,text,{...opts,root,confirmed:true});},restore:async prev=>{const {dir,file}=await wsDirFor(path,true,root);if(prev===null){if(!confirm('¿Borrar «'+path+'» del PC para revertir la escritura fallida?'))throw Error('Borrado de restauración cancelado; archivo conservado');await wsEnsureExternalAuthority('borrar '+path,{confirmed:true});try{await dir.removeEntry(file);}catch(e){if(e.name!=='NotFoundError')throw e;}}else await mdvCopiarFlujo(prev,await dir.getFileHandle(file,{create:true}));}});
  if(J?.agentRun){const run=J.agentRun;run.fileProofs=run.fileProofs||{};run.fileProofs[path]=proof.verified;run.fileRevision=(run.fileRevision||0)+(proof.changed?1:0);saveJobs();}
  return true;
}
async function wsWriteRaw(rel, text, opts={}){
  const cleanRel = wsCleanPath(rel);
  const root=opts.root||wsHandle;
  const ensureRoot=()=>{if(root!==wsHandle)throw Object.assign(Error('La carpeta activa cambió; esperando el proyecto original'),{code:'MDV_WORKSPACE_WAIT'});};
  ensureRoot();
  await wsEnsureExternalAuthority('escribir '+cleanRel,opts);
  ensureRoot();
  if(typeof mdvIntegratorGuard==='function') mdvIntegratorGuard(opts);
  const {dir, file} = await wsDirFor(cleanRel, true, root);
  ensureRoot();
  let prev = null;
  try{
    const fh = await dir.getFileHandle(file);
    prev = await fh.getFile();
  }catch(e){if(e.name!=='NotFoundError')throw e;}
  if(prev !== null){
    try{
      if(typeof mdvBackupBeforeWrite==='function' && !opts.noBackup) await mdvBackupBeforeWrite(cleanRel,prev);
      ensureRoot();
      const bh = await dir.getFileHandle(file + '.bak', {create:true});
      await mdvCopiarFlujo(prev,bh);
      prev=await bh.getFile();
    }catch(e){if(e.code==='MDV_WORKSPACE_WAIT')throw e;throw Error('No se pudo guardar la copia anterior: '+e.message);}
  }
  ensureRoot();
  const fh = await dir.getFileHandle(file, {create:true});
  ensureRoot();
  const w = await fh.createWritable();
  try{ensureRoot();await w.write(text instanceof Blob?text:String(text));ensureRoot();await w.close()}catch(e){try{await w.abort()}catch(_){}throw e;}
  wsLastUndo = {rel:cleanRel, prev};
  wsLastOp = (prev === null ? 'Creado ' : 'Actualizado ') + cleanRel + ' · ' + wsSize(text instanceof Blob?text.size:new Blob([String(text)]).size);
  if(typeof mdvRepoWikiUpdate==='function' && !opts.noWiki && typeof text==='string'){
    let meta={root,force:true};try{const saved=await fh.getFile();meta={root,force:true,bytes:saved.size,lastModified:saved.lastModified};}catch(_){}
    mdvRepoWikiUpdate(cleanRel,text,meta);
  }
  if(typeof text==='string'){
    if(opts.agent===true && typeof mdvRecordAgentSnapshot==='function'){ let before=''; try{before=prev?await prev.text():''}catch(_){ } mdvRecordAgentSnapshot(cleanRel,before,text,{jobId:(typeof currentJob==='function'&&currentJob())?.id||'',planSig:(typeof currentJob==='function'&&currentJob())?.planApprovedSignature||''}); }
    else if(!opts.system && !opts.noLearn && typeof mdvObserveManualCorrection==='function') mdvObserveManualCorrection(cleanRel,text);
  }
  if(typeof mdvSupervisorAfterWrite==='function' && typeof text==='string') await mdvSupervisorAfterWrite(cleanRel,text,opts);
  if(!opts.system) jobTouchFile(cleanRel);
  renderWsPanel();
  return true;
}
async function wsRead(rel, opts={}){
  const cleanRel=wsCleanPath(rel);
  const root=wsHandle;
  const {dir, file} = await wsDirFor(cleanRel, false,root);
  const fh = await dir.getFileHandle(file);
  const snapshot=await fh.getFile(),txt=await snapshot.text();
  if(typeof mdvRepoWikiUpdate==='function' && !opts.noWiki && root===wsHandle) mdvRepoWikiUpdate(cleanRel,txt,{root,bytes:snapshot.size,lastModified:snapshot.lastModified});
  return txt;
}
function wsSize(b){
  if(b < 1024) return b + ' B';
  if(b < 1e6) return (b/1024).toFixed(1) + ' KB';
  if(b < 1e9) return (b/1e6).toFixed(1) + ' MB';
  return (b/1e9).toFixed(1) + ' GB';
}
function wsLangFor(rel){
  const ext = (String(rel).split('.').pop() || '').toLowerCase();
  return ({js:'js',mjs:'js',ts:'js',json:'js',html:'html',htm:'html',css:'css',py:'python',sh:'bash',md:'md',txt:'txt',yml:'yaml',yaml:'yaml'})[ext] || 'txt';
}
async function refreshWsList(){
  const box = $('#wsFiles'); if(!box) return;
  if(!wsHandle){ box.innerHTML = '<div class="hint" style="padding:6px">Sin carpeta elegida.</div>'; return; }
  box.innerHTML = '<div class="hint" style="padding:6px">Leyendo…</div>';
  try{
    const out = [];
    let recorridos=0;
    async function walk(dir, prefix, depth){
      for await (const [name, h] of dir.entries()){
        if(name.startsWith('.') || name === 'node_modules') continue;
        const rel = prefix ? prefix + '/' + name : name;
        if(h.kind === 'directory'){
          out.push({rel, dir:true, depth});
          await walk(h, rel, depth + 1);
        }else{
          let size = 0;
          try{ size = (await h.getFile()).size; }catch(_){}
          out.push({rel, dir:false, size, depth});
        }
        recorridos++; if(recorridos%200===0) await new Promise(r=>setTimeout(r,0));
      }
    }
    await walk(wsHandle, '', 0);
    if(!out.length){ box.innerHTML = '<div class="hint" style="padding:6px">Carpeta vacía.</div>'; return; }
    box.innerHTML = out.map(f => {
      const acts = `<span class="ws-acts">
        <button class="ws-act" type="button" title="Renombrar" data-act="rename" data-rel="${escA(f.rel)}">✎</button>
        <button class="ws-act" type="button" title="Mover a otra carpeta" data-act="move" data-rel="${escA(f.rel)}">➜</button>
        <button class="ws-act danger" type="button" title="Borrar" data-act="delete" data-rel="${escA(f.rel)}">✕</button>
      </span>`;
      const pad = 6 + f.depth*12;
      if(f.dir) return `<div class="ws-file dir" style="padding-left:${pad}px"><span class="p">📁 ${esc(f.rel)}</span>${acts}</div>`;
      const main = `<button class="ws-open" type="button" data-rel="${escA(f.rel)}" onclick="openWorkspaceFile(this.dataset.rel)"><span class="p">${esc(f.rel)}</span><span class="s">${f.size ? wsSize(f.size) : ''}</span></button>`;
      return `<div class="ws-file" style="padding-left:${pad}px">${main}${acts}</div>`;
    }).join('');
    box.onclick = (e) => {
      const b = e.target.closest('.ws-act'); if(!b) return;
      e.stopPropagation();
      const rel = b.dataset.rel;
      if(b.dataset.act === 'rename') wsRename(rel);
      else if(b.dataset.act === 'move') wsMove(rel);
      else if(b.dataset.act === 'delete') wsDelete(rel);
    };
  }catch(e){
    box.innerHTML = '<div class="hint" style="padding:6px">No se pudo leer: ' + esc(e.message) + '</div>';
  }
}
async function openWorkspaceFile(rel){
  try{
    const clean=wsCleanPath(rel);
    const {dir,file}=await wsDirFor(clean,false);
    const f=await (await dir.getFileHandle(file)).getFile();
    await handleAttachFiles([new File([f],clean,{type:f.type,lastModified:f.lastModified})]);
    toast('Archivo disponible en el chat: ' + clean);
  }catch(e){ toast('No se pudo abrir: ' + e.message); }
}
async function wsSaveActive(){
  if(!wsHandle){ toast('Elige una carpeta en Archivos del PC primero'); openFiles(); return; }
  syncActive();
  const t = tabs[activeTab]; if(!t) return;
  try{
    await wsWrite(t.name, t.content);
    toast('Guardado en el PC: ' + t.name);
    await refreshWsList();
  }catch(e){ toast('No se pudo guardar: ' + e.message); }
}
async function wsNewFile(){
  if(!wsHandle){ openPanel('workspace'); toast('Elige una carpeta primero'); return; }
  const rel = prompt('Ruta del archivo dentro de la carpeta (ej. src/index.html)');
  if(!rel) return;
  try{
    await wsWrite(rel, '');
    await openWorkspaceFile(rel);
    await refreshWsList();
    toast('Archivo creado: ' + rel);
  }catch(e){ toast('No se pudo crear: ' + e.message); }
}
async function wsNewFolder(relArg){
  if(!wsHandle){ openPanel('workspace'); toast('Elige una carpeta primero'); return; }
  const rel = relArg || prompt('Ruta de la carpeta dentro de la carpeta (ej. proyectos/web)');
  if(!rel) return;
  try{
    await wsEnsureExternalAuthority('crear carpeta '+rel);
    const parts = wsCleanPath(rel).split('/');
    let dir = wsHandle;
    for(const p of parts) dir = await dir.getDirectoryHandle(p, {create:true});
    const clean = parts.join('/');
    wsLastOp = 'Carpeta creada: ' + clean;
    renderWsPanel(); await refreshWsList();
    toast('Carpeta creada: ' + clean);
  }catch(e){ toast('No se pudo crear la carpeta: ' + e.message); }
}
function wsParentOf(rel){ const i = rel.lastIndexOf('/'); return i < 0 ? '' : rel.slice(0, i); }
async function wsDirAt(rel, create){
  let dir = wsHandle;
  if(!rel) return dir;
  for(const p of wsCleanPath(rel).split('/')) dir = await dir.getDirectoryHandle(p, {create});
  return dir;
}
async function wsGetHandle(rel){
  const parts = wsCleanPath(rel).split('/');
  const name = parts.pop();
  let dir = wsHandle;
  for(const p of parts) dir = await dir.getDirectoryHandle(p, {create:false});
  for(const kind of ['file','dir']){
    try{
      const h=kind==='file'?await dir.getFileHandle(name):await dir.getDirectoryHandle(name);
      return {h,kind,dir,name};
    }catch(e){
      if(!['TypeMismatchError','NotFoundError'].includes(e.name))throw e;
    }
  }
  throw new Error('No existe: ' + rel);
}
async function wsCopyEntry(src, destDir, name, budget){
  if(src.kind === 'file'){
    const data = await src.getFile();
    const fh = await destDir.getFileHandle(name, {create:true});
    await mdvCopiarFlujo(data,fh);
    budget.n++;
    return;
  }
  const nd = await destDir.getDirectoryHandle(name, {create:true});
  for await (const [child, h] of src.entries()){
    await wsCopyEntry(h, nd, child, budget);
  }
}
async function wsTransfer(srcRel, destDirRel, newName){
  if(wsMode==='read')await wsEnsureExternalAuthority('mover o renombrar '+srcRel);
  const src = await wsGetHandle(srcRel);
  const name = String(newName || '').trim();
  if(!name || /[\/\\]/.test(name) || name === '.' || name === '..') throw new Error('Nombre no válido');
  const cleanSrc=wsCleanPath(srcRel),cleanDest=destDirRel?wsCleanPath(destDirRel):'';
  if(src.kind==='dir'&&(cleanDest===cleanSrc||cleanDest.startsWith(cleanSrc+'/')))throw Error('Destino dentro del origen');
  let destDir=null;
  try{destDir=await wsDirAt(destDirRel,false);}catch(e){if(e.name!=='NotFoundError')throw e;}
  if(destDir&&await destDir.isSameEntry(src.dir) && name === src.name) return false;
  let exists = null;
  if(destDir){try{ await destDir.getDirectoryHandle(name); exists = 'dir'; }catch(_){ try{ await destDir.getFileHandle(name); exists = 'file'; }catch(_){} }}
  if(exists === 'dir') throw new Error('Ya existe una carpeta con ese nombre');
  if(exists === 'file') throw Error('Ya existe un archivo con ese nombre. Elige otro para evitar pérdida de datos.');
  if(!(confirm('¿Estás seguro? Vas a MOVER «'+cleanSrc+'» a «'+(cleanDest?cleanDest+'/':'')+name+'». Primero se copia y después se BORRA el original del PC.')&&confirm('¿Realmente estás seguro?\n\nSegunda y última confirmación: tras copiarlo, el original se borra del disco de tu PC.')))return false;
  await wsEnsureExternalAuthority('mover o renombrar '+srcRel,{confirmed:true});
  if(!destDir)destDir=await wsDirAt(destDirRel,true);
  const budget = {n:0};
  try{
    await wsCopyEntry(src.h, destDir, name, budget);
  }catch(e){
    if(!exists&&confirm('La copia falló. ¿Estás seguro? Se BORRA del PC el destino a medias «'+(cleanDest?cleanDest+'/':'')+name+'» (el original no se toca).')&&confirm('¿Realmente estás seguro?\n\nSegunda y última confirmación: se borra del disco de tu PC de verdad.')){try{await wsEnsureExternalAuthority('borrar destino parcial',{confirmed:true});await destDir.removeEntry(name,{recursive:true});}catch(_){} }
    throw e;
  }
  await src.dir.removeEntry(src.name, {recursive:true});
  if(typeof mdvRepoWikiForget==='function')mdvRepoWikiForget(cleanSrc);
  if(typeof mdvRepoWikiWarmup==='function')mdvRepoWikiWarmup().catch(()=>{});
  return true;
}
function wsRetargetTabs(oldRel, newRel){
  let changed = false;
  tabs.forEach(t => {
    if(t.name === oldRel){ t.name = newRel; changed = true; }
    else if(t.name.startsWith(oldRel + '/')){ t.name = newRel + t.name.slice(oldRel.length); changed = true; }
  });
  if(changed) renderTabs();
}
function wsDropTabs(rel){
  const cur = tabs[activeTab];
  const next = tabs.filter(t => t.name !== rel && !t.name.startsWith(rel + '/'));
  if(next.length === tabs.length) return;
  tabs = next;
  if(!tabs.length){ activeTab = 0; ideCode.value = ''; }
  else if(!tabs.includes(cur)){ activeTab = 0; ideCode.value = tabs[0].content; }
  else activeTab = tabs.indexOf(cur);
  renderTabs();
}
async function wsRename(rel){
  if(!wsHandle){ openPanel('workspace'); toast('Elige una carpeta primero'); return; }
  let src;
  try{ src = await wsGetHandle(rel); }catch(e){ return toast(e.message); }
  const ans = prompt('Nuevo nombre para «' + src.name + '»:', src.name);
  if(ans === null) return;
  const name = ans.trim();
  if(!name || name === src.name) return;
  try{
    if(await wsTransfer(rel, wsParentOf(rel), name) === false) return;
    const newRel = (wsParentOf(rel) ? wsParentOf(rel) + '/' : '') + name;
    wsRetargetTabs(rel, newRel);
    wsLastUndo = null;
    wsLastOp = 'Renombrado: ' + rel + ' → ' + newRel;
    renderWsPanel(); await refreshWsList();
    toast('Renombrado: ' + newRel);
  }catch(e){ toast('No se pudo renombrar: ' + e.message); }
}
async function wsMove(rel){
  if(!wsHandle){ openPanel('workspace'); toast('Elige una carpeta primero'); return; }
  let src;
  try{ src = await wsGetHandle(rel); }catch(e){ return toast(e.message); }
  const parent = wsParentOf(rel);
  const ans = prompt('Mover «' + rel + '» a la carpeta (vacío = raíz):', parent);
  if(ans === null) return;
  let destRel;
  try{ destRel = ans.trim() ? wsCleanPath(ans) : ''; }catch(e){ return toast(e.message); }
  if(src.kind === 'dir' && (destRel === rel || destRel.startsWith(rel + '/'))) return toast('No puedes mover una carpeta dentro de sí misma');
  if(destRel === parent) return toast('Ya está en esa carpeta');
  try{
    if(await wsTransfer(rel, destRel, src.name) === false) return;
    const newRel = (destRel ? destRel + '/' : '') + src.name;
    wsRetargetTabs(rel, newRel);
    wsLastUndo = null;
    wsLastOp = 'Movido: ' + rel + ' → ' + newRel;
    renderWsPanel(); await refreshWsList();
    toast('Movido: ' + newRel);
  }catch(e){ toast('No se pudo mover: ' + e.message); }
}
async function wsDelete(rel, opciones={}){
  if(!wsHandle){openPanel('workspace');toast('Elige una carpeta primero');return;}
  const raiz=wsHandle, carpeta=wsName;
  try{
    const src=await wsGetHandle(rel);
    if(opciones.tipo&&src.kind!==opciones.tipo)throw new Error('El tipo de elemento no coincide con la orden.');
    const what=src.kind==='dir'?'la carpeta «'+rel+'» y todo su contenido':'«'+rel+'»';
    if(wsMode==='read')await wsEnsureExternalAuthority('borrar '+rel);
    opciones.signal?.throwIfAborted?.();
    if(raiz!==wsHandle)throw new Error('Ha cambiado la carpeta abierta.');
    /* Doble confirmación, explicando qué es y qué pasa. Vale también cuando lo pide una IA desde el chat. */
    if(!confirm('¿Estás seguro?\n\nVas a borrar ' + what + ' del PC en «'+carpeta+'».' + (opciones.desdeChat ? '\nLo ha pedido una IA desde el chat.' : '') + '\n\nQué pasa: desaparece de esa carpeta del PC. No pasa por papelera: no se puede deshacer.'))return {cancelled:true,carpeta};
    if(!confirm('¿Realmente estás seguro?\n\nSegunda y última confirmación para borrar ' + what + '.'))return {cancelled:true,carpeta};
    await wsEnsureExternalAuthority('borrar '+rel,{confirmed:true});
    if(src.h?.isSameEntry){
      const actual=await wsGetHandle(rel);
      if(!await src.h.isSameEntry(actual.h))throw new Error('El elemento ha cambiado después de la confirmación.');
    }
    opciones.signal?.throwIfAborted?.();
    if(raiz!==wsHandle||wsMode==='read')throw new Error('Ha cambiado la carpeta o el permiso de escritura.');
    await src.dir.removeEntry(src.name,{recursive:src.kind==='dir'});
    if(typeof mdvRepoWikiForget==='function')mdvRepoWikiForget(rel);
    if(typeof mdvRepoWikiWarmup==='function')mdvRepoWikiWarmup().catch(()=>{});
    wsDropTabs(rel);
    wsLastUndo = null;
    wsLastOp = 'Borrado: ' + rel;
    renderWsPanel(); await refreshWsList();
    toast('Borrado: ' + rel);
    return {cancelled:false,carpeta};
  }catch(e){if(opciones.desdeChat)throw e;toast('No se pudo borrar: '+e.message);}
}

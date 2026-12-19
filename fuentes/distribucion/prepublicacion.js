/* ===== DISTRIBUCIÓN PROFESIONAL · BLOQUE 8 =====
   Migración segura, exportación limpia, preflight y soporte de restauración.
   No sustituye capacidades existentes: añade una capa reversible para compartir y recuperar. */
const MDV_DIST_VERSION = 8;
const MDV_DIST_FORMAT = 'mdv-distribucion-8';
const MDV_DIST_SAFE_PREFIXES = ['mdv_','ultraforge.'];
const MDV_DIST_ALIASES = {
  mdv_chats:'mdv_chats_v1', mdv_profiles:'mdv_profiles_v1', mdv_jobs:'mdv_jobs_v1',
  mdv_agents:'mdv_agents_v1', mdv_models_v4:'mdv_models_v5', mdv_active_v4:'mdv_active_v5'
};
function mdvDistLooksSecret(key,value){
  const k=String(key||'').toLowerCase(),v=String(value||'');
  if(/(?:api.?key|secret|password|passwd|token|credential|authorization|authkey)/i.test(k)) return true;
  return /(?:^|[\s"'=])(sk-[A-Za-z0-9_-]{16,}|AIza[A-Za-z0-9_-]{20,}|hf_[A-Za-z0-9]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|Bearer\s+[A-Za-z0-9._~+\/-]{16,})/.test(v);
}
function mdvDistAllowedKey(key){return MDV_DIST_SAFE_PREFIXES.some(p=>String(key||'').startsWith(p))}
function mdvDistStorageSnapshot(includeSecrets=false){
  const values={},excluded=[];
  for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i); if(!mdvDistAllowedKey(k)) continue;
    const v=localStorage.getItem(k);
    if(!includeSecrets && mdvDistLooksSecret(k,v)){excluded.push(k);continue}
    values[k]=v;
  }
  return {format:MDV_DIST_FORMAT,version:MDV_DIST_VERSION,createdAt:new Date().toISOString(),includeSecrets:!!includeSecrets,values,excluded};
}
function mdvDistDownload(name,text,type='application/json'){
  const blob=new Blob([text],{type}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function mdvDistribucionExportarSeguro(){
  const p=mdvDistStorageSnapshot(false);
  mdvDistDownload('mar_de_vidrio_estado_seguro_'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(p,null,2));
  if(typeof toast==='function')toast('Estado exportado sin credenciales: '+Object.keys(p.values).length+' claves');
  return p;
}
function mdvDistNormalizePayload(data){
  if(!data||typeof data!=='object') throw new Error('Copia inválida');
  let values=data.values&&typeof data.values==='object'?data.values:data.localStorage&&typeof data.localStorage==='object'?data.localStorage:data;
  const out={},renamed=[];
  for(const [rawK,rawV] of Object.entries(values||{})){
    const k=MDV_DIST_ALIASES[rawK]||rawK;
    if(!mdvDistAllowedKey(k)) continue;
    if(k!==rawK)renamed.push([rawK,k]);
    out[k]=typeof rawV==='string'?rawV:JSON.stringify(rawV);
  }
  return {format:MDV_DIST_FORMAT,version:MDV_DIST_VERSION,values:out,renamed,sourceFormat:data.format||'legacy'};
}
function mdvDistValidateValue(k,v){
  if(typeof v!=='string') return {ok:false,reason:'no es texto serializable'};
  const jsonKeys=/_(?:v\d+)$|mdv_(?:chats|profiles|jobs|agents|models|mesa_models|engine_prefs|nexo|red_|forjas_|partidas|identidades)/i;
  if(jsonKeys.test(k) && /^[\[{]/.test(v.trim())){try{JSON.parse(v)}catch(e){return {ok:false,reason:'JSON inválido: '+e.message}}}
  return {ok:true};
}
function mdvDistribucionPlanMigracion(data,{includeSecrets=false}={}){
  const p=mdvDistNormalizePayload(data),changes=[],skipped=[];
  for(const [k,v] of Object.entries(p.values)){
    const val=mdvDistValidateValue(k,v);
    if(!val.ok){skipped.push({key:k,reason:val.reason});continue}
    if(!includeSecrets&&mdvDistLooksSecret(k,v)){skipped.push({key:k,reason:'credencial/secret excluido'});continue}
    const old=localStorage.getItem(k);
    if(old!==v)changes.push({key:k,exists:old!==null,oldBytes:(old||'').length,newBytes:v.length});
  }
  return {...p,changes,skipped,includeSecrets:!!includeSecrets};
}
async function mdvDistBackupBeforeMigration(plan){
  const backup={format:'mdv-pre-migration-backup',createdAt:new Date().toISOString(),values:{}};
  for(const c of plan.changes)backup.values[c.key]=localStorage.getItem(c.key);
  try{
    if(typeof wsRawWrite==='function'&&typeof wsHandle!=='undefined'&&wsHandle){
      const stamp=new Date().toISOString().replace(/[:.]/g,'-');
      await wsRawWrite('mdv_copias/migracion_'+stamp+'.json',JSON.stringify(backup,null,2));
      backup.savedTo='mdv_copias/migracion_'+stamp+'.json';
    }
  }catch(_){ }
  return backup;
}
async function mdvDistribucionAplicarMigracion(data,{includeSecrets=false,dryRun=false}={}){
  const plan=mdvDistribucionPlanMigracion(data,{includeSecrets});
  if(dryRun)return {ok:true,dryRun:true,plan};
  const backup=await mdvDistBackupBeforeMigration(plan),old=new Map();
  try{
    for(const c of plan.changes){old.set(c.key,localStorage.getItem(c.key));localStorage.setItem(c.key,plan.values[c.key]);}
    return {ok:true,applied:plan.changes.length,skipped:plan.skipped,renamed:plan.renamed,backup};
  }catch(e){
    for(const [k,v] of old){try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(_){}}
    throw new Error('Migración revertida: '+(e&&e.message||e));
  }
}
function mdvDistribucionPreflight(){
  const nav=typeof navigator!=='undefined'?navigator:{};
  const caps={
    indexedDB:typeof indexedDB!=='undefined',worker:typeof Worker!=='undefined',webAssembly:typeof WebAssembly!=='undefined',
    fileSystemAccess:typeof showDirectoryPicker==='function',opfs:!!(nav.storage&&nav.storage.getDirectory),
    persistentStorage:!!(nav.storage&&nav.storage.persist),webGPU:!!nav.gpu,webCodecs:typeof VideoEncoder!=='undefined',
    mediaRecorder:typeof MediaRecorder!=='undefined',audio:typeof AudioContext!=='undefined'||typeof webkitAudioContext!=='undefined',
    crypto:!!(globalThis.crypto&&crypto.subtle),broadcast:typeof BroadcastChannel!=='undefined'
  };
  const required=['indexedDB','worker','webAssembly','crypto'];
  const ok=required.every(k=>caps[k]);
  return {format:'mdv-preflight-1',at:new Date().toISOString(),ok,caps,userAgent:nav.userAgent||'',locationProtocol:typeof location!=='undefined'?location.protocol:'',notes:[
    !caps.fileSystemAccess&&caps.opfs?'File System Access no disponible; OPFS puede mantener workspace interno.':'',
    !caps.webGPU?'WebGPU no disponible: WebLLM/3D avanzado usarán alternativas disponibles.':'',
    typeof location!=='undefined'&&location.protocol==='file:'?'Ejecución file:// detectada. Los módulos usan rutas locales y fallbacks compatibles cuando el navegador lo permite.':''
  ].filter(Boolean)};
}
async function mdvDistribucionPreflightCompleto(){
  const r=mdvDistribucionPreflight();
  try{if(navigator.storage&&navigator.storage.estimate)r.storage=await navigator.storage.estimate()}catch(_){ }
  try{if(navigator.storage&&navigator.storage.persisted)r.storagePersisted=await navigator.storage.persisted()}catch(_){ }
  r.workspace=typeof wsHandle!=='undefined'&&!!wsHandle;
  r.rules=typeof mdvRulesText==='function'?String(mdvRulesText()).length:null;
  r.repoWiki=typeof mdvRepoWikiGet==='function'?Object.keys((mdvRepoWikiGet()||{}).files||{}).length:null;
  return r;
}
async function mdvDistribucionImportarArchivo(file){
  const data=JSON.parse(await file.text()),plan=mdvDistribucionPlanMigracion(data,{includeSecrets:false});
  const resumen=plan.changes.length+' cambios; '+plan.skipped.length+' omitidos; '+plan.renamed.length+' claves antiguas migradas.';
  const r=await mdvDistribucionAplicarMigracion(data,{includeSecrets:false});
  if(typeof toast==='function')toast('Migración aplicada: '+r.applied+' claves. Recarga para activar todo.');
  return r;
}
function mdvDistribucionMontarUI(){
  const sec=document.getElementById('sec-funciones'); if(!sec||document.getElementById('mdvDistBox'))return;
  const box=document.createElement('div');box.id='mdvDistBox';box.innerHTML=`
    <div class="nav-sep" style="width:100%;margin:8px 0"></div>
    <div style="font-size:12px;font-weight:600;color:var(--text-muted);margin-bottom:4px">DISTRIBUCIÓN / RECUPERACIÓN</div>
    <button class="panel-btn" id="mdvPreflightBtn">Comprobar compatibilidad de este equipo</button>
    <button class="panel-btn" id="mdvExportSafeBtn">Exportar estado seguro para migrar/compartir</button>
    <button class="panel-btn" id="mdvImportSafeBtn">Migrar / restaurar estado (sin credenciales)</button>
    <input id="mdvImportSafeFile" hidden type="file" accept="application/json,.json">
    <pre id="mdvPreflightOut" style="display:none;white-space:pre-wrap;max-height:220px;overflow:auto;font-size:11px"></pre>`;
  const securityLabel=[...sec.querySelectorAll('div')].find(x=>x.textContent.trim()==='SEGURIDAD / PRIVACIDAD');
  if(securityLabel)sec.insertBefore(box,securityLabel.previousElementSibling||securityLabel);else sec.appendChild(box);
  box.querySelector('#mdvPreflightBtn').onclick=async()=>{const r=await mdvDistribucionPreflightCompleto(),o=box.querySelector('#mdvPreflightOut');o.style.display='block';o.textContent=JSON.stringify(r,null,2)};
  box.querySelector('#mdvExportSafeBtn').onclick=mdvDistribucionExportarSeguro;
  box.querySelector('#mdvImportSafeBtn').onclick=()=>box.querySelector('#mdvImportSafeFile').click();
  box.querySelector('#mdvImportSafeFile').onchange=async e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;try{await mdvDistribucionImportarArchivo(f)}catch(err){if(typeof toast==='function')toast(err.message||String(err),'err')}};
  // Retira una opción histórica que ya no gobierna la reconexión real.
  const retry=document.getElementById('lnRetries'); if(retry){const row=retry.closest('.ln-row');if(row)row.remove();}
  const hints=[...sec.querySelectorAll('.hint')];
  for(const h of hints){
    h.innerHTML=h.innerHTML
      .replace(/Se guardan los 30 chats más recientes, cada mensaje hasta 12\.000 caracteres; las imágenes de más de ~300 KB se muestran pero no se guardan en el historial\./g,'El historial usa almacenamiento local y archivo del workspace; los contenidos grandes se procesan por referencias/rangos para no forzar la RAM ni el contexto del modelo.')
      .replace(/El navegador guarda los 50 chats más recientes;/g,'Los chats pueden archivarse en el workspace cuando convenga;');
  }
}
if(typeof window!=='undefined'){
  Object.assign(window,{mdvDistribucionExportarSeguro,mdvDistribucionPlanMigracion,mdvDistribucionAplicarMigracion,mdvDistribucionPreflight,mdvDistribucionPreflightCompleto,mdvDistribucionImportarArchivo});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(mdvDistribucionMontarUI,0),{once:true});else setTimeout(mdvDistribucionMontarUI,0);
}

/* ===== BLOQUE 9 · DATOS PESADOS PORTABLES (IndexedDB → workspace, por registros) ===== */
function mdvDistSafeFilePart(v){return String(v??'item').normalize('NFKC').replace(/[\\/:*?"<>|\x00-\x1f]+/g,'_').replace(/^\.+|\.+$/g,'').trim()||'item'}
async function mdvDistWorkspaceBlob(rel){
  if(typeof wsDirFor!=='function')throw new Error('Workspace no disponible');
  const {dir,file}=await wsDirFor(rel,false),fh=await dir.getFileHandle(file);return fh.getFile();
}
async function mdvDistIdbExists(name){
  try{if(indexedDB.databases){const a=await indexedDB.databases();return a.some(x=>x.name===name)}}catch(_){}
  return true;
}
function mdvDistOpenDb(name){return new Promise((resolve,reject)=>{const r=indexedDB.open(name);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||new Error('No se pudo abrir '+name));r.onblocked=()=>reject(new Error('Cierra otras pestañas que usen '+name))})}
function mdvDistReq(r){return new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function mdvDistStoreKeys(dbName,store){
  if(!(await mdvDistIdbExists(dbName)))return [];
  const db=await mdvDistOpenDb(dbName);try{if(!db.objectStoreNames.contains(store))return [];const tx=db.transaction(store,'readonly');return await mdvDistReq(tx.objectStore(store).getAllKeys())}finally{db.close()}
}
async function mdvDistStoreGet(dbName,store,key){const db=await mdvDistOpenDb(dbName);try{const tx=db.transaction(store,'readonly');return await mdvDistReq(tx.objectStore(store).get(key))}finally{db.close()}}
async function mdvDistStorePut(dbName,store,key,value){
  const db=await mdvDistOpenDb(dbName);try{if(!db.objectStoreNames.contains(store))throw new Error(dbName+'/'+store+' no existe');const tx=db.transaction(store,'readwrite'),os=tx.objectStore(store);let r;if(os.keyPath)r=os.put(value);else r=os.put(value,key);await mdvDistReq(r);await new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('Transacción abortada'))})}finally{db.close()}
}
function mdvDistSplitRecord(v){
  if(v instanceof Blob)return {meta:{kind:'blob'},blob:v};
  if(!v||typeof v!=='object')return {meta:{kind:'value',value:v},blob:null};
  const meta={kind:'object',value:{}},blobs=[];
  for(const [k,x] of Object.entries(v)){
    if(x instanceof Blob){meta.value[k]={__mdvBlob:true,index:blobs.length,type:x.type||'',name:x.name||''};blobs.push(x)}
    else meta.value[k]=x;
  }
  return {meta,blob:null,blobs};
}
function mdvDistJoinRecord(meta,blobs){
  if(meta.kind==='blob')return blobs[0];
  if(meta.kind==='value')return meta.value;
  const out={...meta.value};for(const [k,x] of Object.entries(out))if(x&&x.__mdvBlob)out[k]=blobs[x.index];return out;
}
async function mdvDistBackupStore(dbName,store,root,progress){
  const keys=await mdvDistStoreKeys(dbName,store),entries=[];let n=0;
  for(const key of keys){
    const value=await mdvDistStoreGet(dbName,store,key),split=mdvDistSplitRecord(value),files=[];
    const blobs=split.blobs||([split.blob].filter(Boolean));
    for(let i=0;i<blobs.length;i++){
      const b=blobs[i],path=root+'/'+mdvDistSafeFilePart(dbName)+'/'+mdvDistSafeFilePart(store)+'/'+String(n).padStart(6,'0')+'_'+i+'.blob';
      await wsRawWrite(path,b);files.push({path,size:b.size,type:b.type||''});
      if(typeof mdvSupervisorRelievePressure==='function')mdvSupervisorRelievePressure();
    }
    entries.push({key,meta:split.meta,files});n++;if(progress)progress({dbName,store,done:n,total:keys.length});await new Promise(r=>setTimeout(r,0));
  }
  return {dbName,store,count:entries.length,entries};
}
async function mdvDistribucionRespaldarIndexedDB(){
  if(typeof wsRawWrite!=='function'||typeof wsHandle==='undefined'||!wsHandle)throw new Error('Conecta un workspace/carpeta antes de respaldar los datos del navegador');
  const stamp=new Date().toISOString().replace(/[:.]/g,'-'),root='mdv_migracion/navegador_'+stamp;
  const specs=[['mdv_galeria','piezas'],['mdv_galeria','adjuntosMuro'],['mdv_red_binarios','files'],['mdv_red_binarios','assets'],['mdv_red_binarios','chunks'],['mdv_red_binarios','transfers'],['mar-de-vidrio-editor','estado'],['mar-de-vidrio-editor','medios']];
  const manifest={format:'mdv-indexeddb-backup-1',createdAt:new Date().toISOString(),root,stores:[]};
  const status=document.getElementById('mdvDistHeavyOut');
  for(const [db,store] of specs){
    try{const x=await mdvDistBackupStore(db,store,root,p=>{if(status)status.textContent='Respaldando '+p.dbName+'/'+p.store+' · '+p.done+'/'+p.total});manifest.stores.push(x)}
    catch(e){manifest.stores.push({dbName:db,store,count:0,skipped:true,error:String(e.message||e)})}
  }
  await wsRawWrite(root+'/manifest.json',JSON.stringify(manifest,null,2));
  if(status)status.textContent='Respaldo pesado listo: '+root;
  if(typeof toast==='function')toast('Datos del navegador respaldados en '+root);
  return manifest;
}
async function mdvDistribucionRestaurarIndexedDB(manifestRel){
  const mf=JSON.parse(await (await mdvDistWorkspaceBlob(manifestRel)).text());
  if(mf?.format!=='mdv-indexeddb-backup-1'||!Array.isArray(mf.stores))throw new Error('Manifest de IndexedDB no válido');
  let restored=0;const status=document.getElementById('mdvDistHeavyOut');
  for(const spec of mf.stores){
    if(spec.skipped||!Array.isArray(spec.entries))continue;
    for(const entry of spec.entries){
      const blobs=[];
      for(const f of entry.files||[]){const b=await mdvDistWorkspaceBlob(f.path);if(Number.isFinite(f.size)&&b.size!==f.size)throw new Error('Tamaño inesperado en '+f.path);blobs.push(f.type?b.slice(0,b.size,f.type):b)}
      const value=mdvDistJoinRecord(entry.meta,blobs);await mdvDistStorePut(spec.dbName,spec.store,entry.key,value);restored++;if(status)status.textContent='Restaurando '+spec.dbName+'/'+spec.store+' · '+restored;await new Promise(r=>setTimeout(r,0));
    }
  }
  try{if(typeof galCargar==='function')await galCargar()}catch(_){}
  if(status)status.textContent='Restauración IndexedDB terminada · '+restored+' registro(s)';
  if(typeof toast==='function')toast('Restauración de datos pesados terminada: '+restored+' registros');return {ok:true,restored};
}
function mdvDistribucionMontarDatosPesadosUI(){
  const box=document.getElementById('mdvDistBox');if(!box||document.getElementById('mdvDistHeavyBackup'))return;
  const b=document.createElement('button');b.className='panel-btn';b.id='mdvDistHeavyBackup';b.textContent='Respaldar Galería / P2P / Montajes al workspace';
  const r=document.createElement('button');r.className='panel-btn';r.id='mdvDistHeavyRestore';r.textContent='Restaurar datos pesados desde manifest';
  const inp=document.createElement('input');inp.type='text';inp.id='mdvDistHeavyManifest';inp.className='red-in';inp.placeholder='mdv_migracion/.../manifest.json';inp.setAttribute('aria-label','Ruta del manifest de datos pesados');
  const out=document.createElement('p');out.className='hint';out.id='mdvDistHeavyOut';out.setAttribute('role','status');
  box.append(b,r,inp,out);b.onclick=()=>mdvDistribucionRespaldarIndexedDB().catch(e=>{out.textContent=e.message});r.onclick=()=>mdvDistribucionRestaurarIndexedDB(inp.value.trim()).catch(e=>{out.textContent=e.message});
}
if(typeof window!=='undefined'){
  Object.assign(window,{mdvDistribucionRespaldarIndexedDB,mdvDistribucionRestaurarIndexedDB});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(mdvDistribucionMontarDatosPesadosUI,20),{once:true});else setTimeout(mdvDistribucionMontarDatosPesadosUI,20);
}

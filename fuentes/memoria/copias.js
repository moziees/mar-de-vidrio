

/* ===== Archivo de chats + copias de seguridad (en la carpeta del PC) ===== */
function archivarCaen(objs){
  if(!wsHandle || !Array.isArray(objs) || !objs.length) return;
  (async () => {
    for(const c of objs){
      try{ await wsRawWrite('mdv_archivo/chat_' + c.id + '.json', JSON.stringify(c)); }catch(_){}
    }
  })();
}
async function archivarChats(silencioso){
  if(!wsHandle){ if(!silencioso){ toast('Elige la carpeta del PC primero'); openPanel('workspace'); } return; }
  try{
    const list = loadChats();
    for(const c of list){ await wsRawWrite('mdv_archivo/chat_' + c.id + '.json', JSON.stringify(c)); }
    if(!silencioso) toast('Archivados ' + list.length + ' chats en mdv_archivo/');
  }catch(e){ if(!silencioso) toast('No se pudo archivar: ' + e.message); }
}
async function restaurarChatsDelArchivo(){
  if(!wsHandle){ toast('Elige la carpeta del PC primero'); openPanel('workspace'); return; }
  try{
    const dir = await wsDirAt('mdv_archivo', false);
    const list = loadChats();
    const ids = new Set(list.map(c => c.id));
    let n = 0;
    for await (const [name, h] of dir.entries()){
      if(h.kind !== 'file' || !/^chat_[\w.-]+\.json$/.test(name)) continue;
      try{
        const c = JSON.parse(await (await h.getFile()).text());
        if(c && c.id && !ids.has(c.id)){ list.push(c); ids.add(c.id); n++; }
      }catch(_){}
    }
    if(!n){ toast('No hay chats nuevos en el archivo'); return; }
    persistChats(list);
    renderChatList();
    toast('Recuperados ' + n + ' chats (el resto sigue en mdv_archivo)');
  }catch(e){ toast('No se pudo leer mdv_archivo: ' + e.message); }
}
async function archivarGaleriaAlPC(){
  if(!wsHandle){ toast('Elige la carpeta del PC primero'); openPanel('workspace'); return; }
  if(wsMode === 'read'){ toast('La carpeta esta en Solo leer'); return; }
  const piezas = galeriaItems.filter(it => it.blob instanceof Blob && it.blob.size && !it.temporal);
  if(!piezas.length){ toast('La galeria ya esta vacia'); return; }
  if(typeof wsMode!=='undefined' && wsMode==='ask' && !confirm('Copiar ' + piezas.length + ' piezas a mdv_galeria/ en "' + (wsName || 'la carpeta') + '" y liberarlas del navegador?')) return;
  let okc = 0, pesos = 0;
  const usados = new Set();
  for(const it of piezas){
    try{
      let base = (it.nombre || ('pieza_' + it.uid)).replace(/[^\w.\-]+/g, '_').slice(-60);
      if(usados.has(base)) base = it.uid.slice(0, 8) + '_' + base;
      usados.add(base);
      await wsRawWrite('mdv_galeria/' + base, it.blob,{confirmed:wsMode==='ask'});
      await galIdbDel(it.uid);
      if(it.url) URL.revokeObjectURL(it.url);
      pesos += it.blob.size;
      galeriaItems = galeriaItems.filter(g => g.uid !== it.uid);
      okc++;
    }catch(_){ }
  }
  renderEstudio();
  toast('Galeria archivada: ' + okc + '/' + piezas.length + ' piezas (' + wsSize(pesos) + ') en mdv_galeria/');
}
async function limpiarSnapshotsMax(){
  const snaps = Object.keys(localStorage).filter(k => /^(?:mdv|[a-z0-9_-]+)_max_snap_/i.test(k)).sort();
  if(snaps.length <= 1){ toast('No hay snapshots antiguas de MAX que limpiar'); return; }
  const viejas = snaps.slice(0, -1);
  const pesos = viejas.reduce((a, k) => a + (localStorage.getItem(k) || '').length, 0);
  const fecha = k => { const t = Number(String(k).split('_').pop()); return t ? new Date(t).toLocaleDateString('es-ES') : String(k); };
  const ultima = fecha(snaps[snaps.length - 1]);
  if(typeof wsMode!=='undefined' && wsMode==='ask' && !confirm('Borrar las ' + viejas.length + ' copias más viejas y conservar la última?')) return;
  let n = 0;
  for(const k of viejas){ try{ localStorage.removeItem(k); n++; }catch(_){ } }
  toast('Limpiadas ' + n + ' snapshots (' + wsSize(pesos) + ' liberados)');
}
async function recuperarVocesDelPC(){
  if(!wsHandle){ toast('Elige la carpeta del PC primero'); openPanel('workspace'); return; }
  let dir = null;
  try{ dir = await wsHandle.getDirectoryHandle('mdv_galeria'); }catch(_){ }
  if(!dir){ toast('No hay carpeta mdv_galeria en "' + (wsName || 'la carpeta') + '"'); return; }
  const voces = [];
  for await(const h of dir.values()){
    if(h.kind !== 'file') continue;
    const m = /^(voz_[a-z0-9]+)/i.exec(h.name);
    if(!m || !/\.wav$/i.test(h.name)) continue;
    if(galeriaItems.some(g => g.uid === m[1].toLowerCase())) continue;
    const f = await h.getFile();
    if(!f.size) continue;
    voces.push({clave: m[1].toLowerCase(), nombre: h.name, blob: f});
  }
  if(!voces.length){ toast('No hay voces nuevas por recuperar en mdv_galeria/'); return; }
  const pesos = voces.reduce((a, v) => a + v.blob.size, 0);
  let ok = 0;
  for(const v of voces){
    try{
      const buf = await decodificarBlob(v.blob);
      if(!buf || buf.duration <= 0.4) continue;
      const nuevo = {uid: v.clave, t: v.blob.lastModified || Date.now(), blob: v.blob, kind: 'audio', nombre: v.nombre, url: URL.createObjectURL(v.blob), temporal: false};
      await galIdbPut(nuevo);
      galeriaItems.push(nuevo);
      ok++;
    }catch(_){ }
  }
  renderEstudio();
  toast('Voces recuperadas: ' + ok + '/' + voces.length + ' \u00b7 salen del navegador, sin llamar afuera');
}
async function mdvCopiaHashTexto(texto,algoritmo='auto'){
  const bytes=new TextEncoder().encode(String(texto||''));
  try{
    if(algoritmo!=='fnv'&&globalThis.crypto?.subtle){
      const d=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
      return [...d].map(x=>x.toString(16).padStart(2,'0')).join('');
    }
  }catch(_){}
  if(algoritmo==='sha256')throw Error('SHA-256 no disponible para verificar la copia');
  let h=2166136261;
  for(const b of bytes){h^=b;h=Math.imul(h,16777619)>>>0;}
  return h.toString(16).padStart(8,'0')+'_'+bytes.length.toString(16);
}
function mdvCopiaNombreSeguro(v){return String(v||'chat').replace(/[^a-z0-9._-]+/gi,'_').slice(0,80)||'chat';}
async function mdvCopiaGuardarChatsDedup(){
  try{if(typeof chatStoreHydrate==='function')await chatStoreHydrate();}catch(_){}
  const refs=[];
  for(const c of (loadChats()||[])){
    if(!c?.id)continue;
    const raw=JSON.stringify(c),hash=await mdvCopiaHashTexto(raw);
    const name=mdvCopiaNombreSeguro(c.id)+'_'+hash+'.json';
    const path='mdv_copias/chats/'+name;
    let existe=false;
    try{await wsGetHandle(path);existe=true;}catch(_){}
    if(!existe)await wsRawWrite(path,raw);
    refs.push({id:c.id,title:c.title||'',updated:+c.updated||0,hash,size:new Blob([raw]).size,path});
  }
  return refs;
}
async function mdvCopiaLeerChatsRefs(refs){
  const out=[],seen=new Set();
  for(const r of (Array.isArray(refs)?refs:[])){
    if(!r?.id||seen.has(r.id)||!/^mdv_copias\/chats\/[a-z0-9._-]+\.json$/i.test(r.path||''))throw Error('Referencia de chat inválida en la copia');
    const raw=await wsRead(r.path);
    if(r.hash&&await mdvCopiaHashTexto(raw,/^[a-f0-9]{64}$/i.test(r.hash)?'sha256':'fnv')!==r.hash)throw Error('La copia del chat '+r.id+' no coincide con su huella');
    const c=JSON.parse(raw);if(c?.id!==r.id||!Array.isArray(c.messages))throw Error('Chat no válido en la copia: '+r.id);
    seen.add(c.id);out.push(c);
  }
  return out;
}
function mdvCopiaMezclar(actual,anterior,date='updatedAt'){
  const out=new Map((actual||[]).filter(x=>x?.id).map(x=>[x.id,x]));
  for(const x of anterior||[]){if(!x?.id)continue;const old=out.get(x.id);
    if(!old||Number(x[date]||0)>Number(old[date]||0))out.set(x.id,x);
  }
  return [...out.values()];
}
async function copiaSeguridad(silencioso){
  if(!wsHandle){ if(!silencioso){ toast('Elige la carpeta del PC primero'); openPanel('workspace'); } return false; }
  try{
    const hoy = new Date().toISOString().slice(0, 10);
    const chatRefs=await mdvCopiaGuardarChatsDedup();
    const data = {
      app:'mar-de-vidrio', kind:'copia', version:2, fecha:new Date().toISOString(),
      theme: localStorage.getItem('mdv_theme') || '', accent: localStorage.getItem('mdv_accent') || '',
      bg: localStorage.getItem('mdv_bg') || '', finish: localStorage.getItem('mdv_finish') || '',
      skinOptions: skinExportOptions(), chatFondo:localStorage.getItem('mdv_fondo_chat')||'',
      activeId, models: models.map(m => ({...m, key: ''})),
      chatRefs, jobs, currentJobId, profiles, currentProfileId,
      memoria:mdvMemLeer(),
      agentCards, smartMesaOn, enginePrefs, mesaModels, webMode, wsMode
    };
    await wsRawWrite('mdv_copias/copia_' + hoy + '.json', JSON.stringify(data));
    await podarCopias();
    if(!silencioso) toast('Copia incremental guardada en mdv_copias/ (chats deduplicados · sin claves API)');
    return true;
  }catch(e){ if(!silencioso) toast('No se pudo hacer la copia: ' + e.message); return false; }
}
async function copiaDiaria(silencioso){
  const hoy = new Date().toISOString().slice(0, 10);
  if(silencioso && localStorage.getItem('mdv_last_copia') === hoy) return;
  const ok = await copiaSeguridad(true);
  if(ok) localStorage.setItem('mdv_last_copia', hoy);
  else if(!silencioso) toast('No se pudo hacer la copia: elige la carpeta del PC');
}
async function podarCopias(){
  if(wsMode==='read')return;
  /* Sin retención fija: las copias son del usuario. Solo se eliminan objetos de chat huérfanos
     que ya no están referenciados por ningún manifiesto de copia existente. */
  try{
    const dir = await wsDirAt('mdv_copias', false);
    const files = [];
    for await (const [name, h] of dir.entries()){
      if(h.kind === 'file' && /^copia_\d{4}-\d{2}-\d{2}\.json$/.test(name)) files.push(name);
    }
    files.sort();
    const keep=new Set();
    for(const name of files){
      try{
        const d=JSON.parse(await wsRead('mdv_copias/'+name));
        for(const r of (d?.chatRefs||[]))if(r?.path)keep.add(String(r.path).split('/').pop());
      }catch(_){return;}
    }
    try{
      const cdir=await wsDirAt('mdv_copias/chats',false);
      const orphaned=[];
      for await(const [name,h] of cdir.entries()){
        if(h.kind==='file'&&!keep.has(name))orphaned.push(name);
      }
      if(!orphaned.length||!(confirm('¿Borrar estas copias de chat sin referencias del PC? ¿Estás seguro? Vas a BORRAR del PC '+orphaned.length+' copia(s) de seguridad de chats que ninguna copia diaria nombra. Si las borras, esos chats ya no se pueden recuperar desde ellas:\n'+orphaned.slice(0,40).map(n=>'mdv_copias/chats/'+n).join('\n'))&&confirm('¿Realmente estás seguro?\n\nSegunda y última confirmación: se borra del disco de tu PC de verdad.')))return;
      await wsEnsureExternalAuthority('borrar copias sin referencias',{confirmed:true});
      for(const name of orphaned)try{await cdir.removeEntry(name);}catch(_){}
    }catch(_){}
  }catch(_){}
}
async function restaurarUltimaCopia(){
  if(!wsHandle){ toast('Elige la carpeta del PC primero'); openPanel('workspace'); return; }
  let mejor = null;
  try{
    const dir = await wsDirAt('mdv_copias', false);
    const files = [];
    for await (const [name, h] of dir.entries()){
      if(h.kind === 'file' && /^copia_\d{4}-\d{2}-\d{2}\.json$/.test(name)) files.push(name);
    }
    files.sort();
    if(!files.length){ toast('No hay copias todavía'); return; }
    mejor = JSON.parse(await wsRead('mdv_copias/' + files[files.length - 1]));
  }catch(e){ toast('No se pudo leer la copia: ' + e.message); return; }
  if(!mejor || mejor.kind !== 'copia'){ toast('La copia no es válida'); return; }
  try{
    const chatsCopia=Array.isArray(mejor.chats)?mejor.chats:(Array.isArray(mejor.chatRefs)?await mdvCopiaLeerChatsRefs(mejor.chatRefs):[]);
    if(chatsCopia.some(c=>!c?.id||!Array.isArray(c.messages)))throw Error('Conversaciones de copia inválidas');
    await chatStoreHydrate();
    saveCurrentChat();
    await persistChats(mdvCopiaMezclar(loadChats(),chatsCopia,'updated'),{strict:true});
    if(Array.isArray(mejor.models)){
      const known=new Set(models.map(m=>m.id));
      for(const m of mejor.models)if(m?.id&&!known.has(m.id)){models.push({...m,key:'',engine:m.engine||m.id});known.add(m.id);}
      if(!activeId&&models.some(m=>m.id===mejor.activeId))activeId=mejor.activeId;
    }
    if(Array.isArray(mejor.jobs)) jobs = mdvCopiaMezclar(jobs,mejor.jobs);
    if(Array.isArray(mejor.profiles)) profiles = mdvCopiaMezclar(profiles,mejor.profiles);
    if(Array.isArray(mejor.memoria?.items)){const d=mdvMemLeer();d.items=mdvCopiaMezclar(d.items,mejor.memoria.items,'updated');mdvMemGuardar(d);}
    if(Array.isArray(mejor.agentCards) && mejor.agentCards.length) agentCards = mejor.agentCards;
    currentJobId = currentJobId || mejor.currentJobId || '';
    if(currentJobId && !jobs.some(j => j.id === currentJobId)) currentJobId = '';
    if(!profiles.some(p=>p.id===currentProfileId))currentProfileId=profiles.some(p=>p.id===mejor.currentProfileId)?mejor.currentProfileId:'';
    if(Array.isArray(mejor.mesaModels)) mesaModels = mejor.mesaModels.filter(x => models.some(m => m.id === x));
    if(typeof mejor.smartMesaOn === 'boolean') smartMesaOn = mejor.smartMesaOn;
    if(mejor.enginePrefs && typeof mejor.enginePrefs === 'object')for(const [k,v] of Object.entries(mdvProfileTokenPrefs(mejor.enginePrefs)))enginePrefs[k]={...enginePrefs[k],...v,...mdvProfileTokenPrefs({[k]:enginePrefs[k]})[k]};
    saveJobs(); saveProfiles(); saveAgentCards(); saveEnginePrefs(); saveMesaSel();
    localStorage.setItem('mdv_smart_mesa', smartMesaOn ? '1' : '0');
    if(typeof mejor.webMode === 'string' && ['off','ask','auto'].includes(mejor.webMode)) setWebMode(mejor.webMode);
    // El modo del Escudo es una elección global vigente; una copia histórica no lo cambia.
    const prefs = [[ 'mdv_theme', mejor.theme], ['mdv_accent', mejor.accent], ['mdv_bg', mejor.bg], ['mdv_finish', mejor.finish], ['mdv_fondo_chat', mejor.chatFondo]];
    for(const [k, v] of prefs) if(typeof v === 'string') localStorage.setItem(k, v);
    applyTheme(); applyAccent(); applyBg(); applyFinish();
    skinImportOptions(mejor.skinOptions); renderApariencia();
    saveModels(); refreshModelUI(); scanLocals();
    renderChatList(); renderJobPanel(); renderWsPanel(); renderProfilePanel(); renderAgentPanel(); renderMesaSelect();
    toast('Copia restaurada');
  }catch(e){ toast('Error al restaurar: ' + e.message); }
}

/* Anti-cortes antiguo retirado: la continuidad se decide solo por señal real del proveedor. */

/* ===== Mesa de trabajo: turnos de un trabajo consultados por varios modelos ===== */
function mesaJobReviewers(executor){
  const execId=executor?.id||'';
  return mesaModels.map(id=>models.find(x=>x.id===id)).filter(m=>m&&m.id!==execId);
}
function mesaJobReviewPrompt(J,executor,reply){
  const plan=(J.plan||[]).map((p,i)=>(i+1)+'. ['+(p.st||'pendiente')+'] '+p.text).join('\n')||'—';
  const files=(J.files||[]).slice(-20).join(', ')||'—';
  const unresolved=Object.keys(J.agentRun?.unresolved||{}).join(', ')||'—';
  const run=J.agentRun||{},receipts=run.receipts||[];
  const evidence={operations:receipts.length,successful:receipts.filter(r=>r.ok===true).length,failed:receipts.filter(r=>r.ok===false).length,testsPassed:receipts.filter(r=>r.kind==='pruebas'&&r.ok===true&&!r.skipped).length,testsFailed:receipts.filter(r=>r.kind==='pruebas'&&r.ok===false&&!r.skipped).length,testsSkipped:receipts.filter(r=>r.kind==='pruebas'&&r.skipped).length,pendingTests:run.pendingExecutable||[],verified:run.verified===true};
  return [
    {role:'system',content:'Eres REVISOR de un trabajo por turnos. No eres el ejecutor. No escribas archivos, no marques pasos como hechos y no sustituyas al modelo activo. Revisa únicamente contra lo que pidió el autor. Devuelve hallazgos concretos, riesgos, pruebas que faltan y órdenes técnicas claras para la siguiente intervención del ejecutor, dentro del mismo turno si sigue trabajando. Si está correcto, dilo y señala qué debe comprobar después. No inventes resultados.'},
    {role:'user',content:'OBJETIVO ORIGINAL DEL AUTOR:\n'+String(J.originalGoal||J.goal||'')+'\n\nOBJETIVO OPERATIVO ACTUAL:\n'+String(J.workingGoal||J.goal||'')+'\n\nEJECUTOR DE ESTE TURNO: '+String(executor?.name||executor?.id||'modelo activo')+'\n\nPLAN ACTUAL:\n'+plan+'\n\nARCHIVOS TOCADOS:\n'+files+'\n\nPENDIENTES/INCIDENCIAS REGISTRADAS:\n'+unresolved+'\n\nEVIDENCIA REGISTRADA (metadatos, no contenido de archivos):\n'+JSON.stringify(evidence)+'\n\nRESULTADO VISIBLE DEL EJECUTOR EN ESTE TURNO:\n'+String(reply||'(sin texto visible; revisa el estado disponible)')+'\n\nRevisa este estado. Da instrucciones para la siguiente intervención del ejecutor, sin esperar al cierre del turno; no ejecutes el trabajo tú.'}
  ];
}
async function runJobMesaTurn(kind){
  const J=currentJob();
  if(!J){toast('No hay trabajo activo');return {ok:false};}
  if(J.status!=='activo'){toast('El trabajo no está activo. Reábrelo para continuar.');return {ok:false};}
  if(chatBusy){toast('Espera o detén la respuesta actual');return {ok:false,busy:true};}
  const executor=getActive();
  if(!executor){toast('Elige el modelo activo que hará el trabajo');return {ok:false};}
  const revisores=mesaJobReviewers(executor);
  if(!revisores.length){
    toast('La Mesa no tiene una IA revisora seleccionada');
    return {ok:false,error:new Error('Mesa sin revisores')};
  }
  const lecturaPendiente=mdvLeerLecturasTarea();
  const lecturas=(lecturaPendiente?.pendiente||lecturaPendiente?.pasos?.length)&&wsHandle&&wsName===lecturaPendiente.carpeta?lecturaPendiente:null;
  ensureJobDigest(J);
  if(kind!=='retry'){
    J.turns=(J.turns||0)+1;
    const oldModel=J.lastModelIdentity||null;
    const activeInfo=jobRegisterModel(J,executor,kind==='handoff'?'relevo':'turno');
    J.updatedAt=Date.now();
    const changed=!!(oldModel&&(oldModel.id!==activeInfo.id||oldModel.model!==activeInfo.model));
    const label=(kind==='handoff'||changed)?'[Relevo a '+activeInfo.name+']':'[Continuar trabajo]';
    mdvHistoryAdd({role:'user',content:label});
    appendMsg('user',(kind==='handoff'||changed)?'(Relevo al modelo activo: '+activeInfo.name+' · conserva el estado de la tarea)':'(Continuar trabajo · turno '+J.turns+' · ejecuta '+activeInfo.name+' · revisan '+revisores.map(r=>r.name).join(' + ')+')');
    if(kind==='handoff'||changed)jobLog(J,'relevo',(oldModel?.name?oldModel.name+' → ':'')+activeInfo.name,activeInfo.name,{from:oldModel,to:activeInfo});
    else jobLog(J,'turno','Ejecuta '+activeInfo.name+'; revisión: '+revisores.map(r=>r.name).join(' + '),activeInfo.name);
    saveJobs();saveCurrentChat();
  }
  if(lecturas){lecturas.pregunta=mdvPreguntaLectura();guardarLecturasAgente(lecturas);}
  const ctl=new AbortController();activeAbort=ctl;setChatBusy(true);const epoch=chatEpoch;
  let usageLogged=false;
  const recordUsage=(model,role)=>usage=>{
    if(epoch!==chatEpoch)return;
    const show=n=>n===null?'sin dato':String(n);
    const text=usage
      ? 'Tokens '+role+' · entrada '+show(usage.input)+' · salida '+show(usage.output)
        +(usage.cached===null?'':' · caché '+usage.cached)
        +(usage.reasoning===null?'':' · razonamiento '+usage.reasoning)
      : 'Tokens '+role+' · el proveedor no comunicó el consumo';
    jobLog(J,'tokens',text,model.name,{usage,modelId:model.id,model:model.model||'',role,local:model.group==='local'});
    usageLogged=true;
  };
  const reviewTurn=async reviewText=>{
    J.reviewFeedback=Array.isArray(J.reviewFeedback)?J.reviewFeedback:[];
    const feedback=[];
    for(const revisor of revisores){
      if(ctl.signal.aborted)break;
      const startedAt=Date.now();
      let rr;
      try{
        rr=await modelRespond(revisor,mesaJobReviewPrompt(J,executor,reviewText),{
          tag:revisor.name+' · revisión T'+J.turns,
          epoch,
          agent:false,
          allowWeb:webMode!=='off',
          allowConsole:false,
          signal:ctl.signal,
          sources:[],
          noWorkOps:true,
          onUsage:recordUsage(revisor,'revisión')
        });
      }catch(e){rr={error:e};}
      if(epoch!==chatEpoch)return "";
      if(rr?.aborted&&!rr?.reply)continue;
      if(rr?.error){
        appendMsg('assistant','[Revisión no disponible] '+humanError(rr.error,revisor),{modelName:revisor.name+' · revisión T'+J.turns,startedAt,deliveredAt:Date.now()});
        jobLog(J,'revision','Falló '+revisor.name+': '+String(rr.error?.message||rr.error).slice(0,180),'Mesa');
        continue;
      }
      const txt=stripThinking(rr.reply||'').trim();
      if(!txt)continue;
      const deliveredAt=Date.now();
      const el=appendMsg('assistant',txt,{modelName:revisor.name+' · REVISIÓN T'+J.turns,startedAt,deliveredAt});
      appendSources(el,rr.sources);
      mdvHistoryAdd({role:'assistant',content:txt,sources:rr.sources||[],modelName:revisor.name+' · revisión T'+J.turns,startedAt,deliveredAt});
      J.reviewFeedback.push({turn:J.turns,model:revisor.name,modelId:revisor.id,text:txt,at:deliveredAt});
      feedback.push(revisor.name+': '+txt);
      jobLog(J,'revision',revisor.name+': '+txt.replace(/\s+/g,' ').slice(0,220),'Mesa');
    }
    saveJobs();saveCurrentChat();return feedback.join('\n\n');
  };
  let ultimo=null;
  try{
    let execRes=null;
    try{execRes=await runAssistant(executor,epoch,{webPrefetched:false,sources:[],signal:ctl.signal,quietError:true,lecturas,onUsage:recordUsage(executor,'ejecución'),onWorkProgress:evidence=>reviewTurn('Estado de operaciones en este mismo turno (sin código ni contenido de archivos): '+JSON.stringify(evidence))});}
    catch(e){ultimo=e;}
    if(epoch!==chatEpoch)return {ok:false,aborted:true};
    if(!execRes?.ok){
      if(execRes?.aborted)return {ok:false,aborted:true};
      if(execRes?.error)ultimo=execRes.error;
      jobLog(J,'fallo','El ejecutor no completó el turno; no se lanza revisión. '+String(ultimo?.message||ultimo||'').slice(0,240),'Mesa');
      saveJobs();renderJobPanel();
      return {ok:false,error:ultimo};
    }
    // Una entrega final no dispara revisores adicionales.
    if(J.agentRun?.finishRequested)return {ok:true,reply:execRes.reply,reviews:0,expectedReviews:0};
    const previousReviews = J.reviewFeedback?.length ?? 0;
    await reviewTurn(execRes.reply);
    if(epoch!==chatEpoch||ctl.signal.aborted)return {ok:false,aborted:true};
    const reviews = J.reviewFeedback.length - previousReviews;
    if (reviews < revisores.length) {
      const status = 'Revisiones finales recibidas: ' + reviews + ' de ' + revisores.length + '. Se conserva el trabajo del ejecutor.';
      jobLog(J,'revision',status,'Mesa');
      toast(status);
    }
    J.updatedAt=Date.now();
    ensureJobDigest(J);saveJobs();saveCurrentChat();renderJobPanel();
    return {ok:true,reply:execRes.reply,reviews,expectedReviews:revisores.length};
  }finally{
    if(activeAbort===ctl)activeAbort=null;
    setChatBusy(false);
    if(usageLogged){saveJobs();renderJobPanel();}
  }
}
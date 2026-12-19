/* ===== BLOQUE 4 · MOTOR DE CAPACIDADES VIVAS + TRABAJOS PERSISTENTES ===== */
const MDV_CAPABILITIES_KEY='mdv_capabilities_v1';
const MDV_CAP_STATS_KEY='mdv_capability_stats_v1';
const MDV_CAP_PROPOSALS_KEY='mdv_capability_proposals_v1';
const MDV_LONGJOB_KEY='mdv_longjob_checkpoint_v1';
let mdvCapabilityCache=null;

function mdvCapNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9._:+/-]+/g,' ').trim()}
function mdvCapUnique(a){return [...new Set((a||[]).filter(Boolean).map(x=>String(x)))]}
function mdvCapLoadJson(key,fallback){try{const x=JSON.parse(localStorage.getItem(key)||'null');return x??fallback}catch(_){return fallback}}
function mdvCapSaveJson(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch(_){return false}}
function mdvCapScript(fragment){try{return [...document.querySelectorAll('script[src]')].some(s=>String(s.getAttribute('src')||'').includes(fragment))}catch(_){return false}}
function mdvCapFn(...names){return names.some(n=>typeof globalThis[n]==='function')}

function mdvCapabilityBuiltins(){
  return [
    {id:'plan.live',name:'Plan vivo autónomo',tags:['plan','objetivo','tarea','proyecto','continuar'],kind:'governance',cost:'low',probe:'plan'},
    {id:'repowiki.graph',name:'RepoWiki 2.0',tags:['codigo','repositorio','dependencias','impacto','arquitectura','buscar'],kind:'memory',cost:'low',probe:'repowiki'},
    {id:'workspace.read',name:'Workspace · leer/listar/rangos',tags:['archivo','carpeta','leer','listar','buscar','codigo','datos'],kind:'workspace',cost:'low',probe:'workspace-read'},
    {id:'workspace.write',name:'Workspace · escribir',tags:['archivo','crear','guardar','codigo','editar'],kind:'workspace',cost:'medium',probe:'workspace-write'},
    {id:'workspace.patch',name:'Parches exactos + diff + rollback',tags:['codigo','editar','parche','refactor','bug','reparar'],kind:'workspace',cost:'medium',probe:'patch'},
    {id:'sandbox.javascript',name:'Sandbox JavaScript',tags:['javascript','js','ejecutar','test','codigo'],kind:'sandbox',cost:'medium',probe:'sandbox'},
    {id:'sandbox.python',name:'Sandbox Python/Pyodide',tags:['python','datos','ejecutar','test','analisis'],kind:'sandbox',cost:'high',probe:'sandbox'},
    {id:'web.search',name:'Web · buscar/leer',tags:['web','internet','buscar','investigar','actual','documentacion'],kind:'network',cost:'medium',probe:'web'},
    {id:'memory.persist',name:'Memoria persistente',tags:['memoria','continuar','recordar','proyecto','contexto'],kind:'memory',cost:'low',probe:'memory'},
    {id:'supervisor.verify',name:'Capataz · supervisor determinista',tags:['validar','probar','regresion','seguridad','supervisar'],kind:'governance',cost:'low',probe:'supervisor'},
    {id:'integrator.write',name:'Integrador único',tags:['integrar','multiagente','codigo','editar','merge'],kind:'governance',cost:'low',probe:'integrator'},
    {id:'models.multiagent',name:'Mesa de inteligencias',tags:['ia','modelo','multiagente','investigar','comparar','razonar'],kind:'model',cost:'adaptive',probe:'models'},
    {id:'nexo.exchange',name:'Nexo · intercambio',tags:['nexo','importar','exportar','compartir','intercambio'],kind:'network',cost:'low',probe:'nexo'},
    {id:'gallery.media',name:'Galería multimedia',tags:['imagen','video','audio','galeria','multimedia','asset'],kind:'media',cost:'medium',probe:'gallery'},
    {id:'social.redes',name:'Redes · Muro/Perfil/Vídeos/Comunidades',tags:['redes','muro','perfil','video','comunidad','publicar'],kind:'social',cost:'medium',probe:'redes'},
    {id:'social.p2p',name:'Mensajes + P2P/E2E reanudable',tags:['p2p','e2e','mensaje','archivo','compartir','sala'],kind:'network',cost:'medium',probe:'p2p'},
    {id:'studio.compositor',name:'Compositor multimedia por escenas',tags:['video','escena','audio','imagen','montaje','compositor'],kind:'media',cost:'high',probe:'compositor'},
    {id:'workspace.pcusb',name:'Archivos del PC / USB',tags:['pc','usb','carpeta','archivo','importar','exportar','portable'],kind:'workspace',cost:'low',probe:'pcusb'},
    {id:'engines.vendor',name:'Motores/vendor local-first',tags:['motor','vendor','webgl','ffmpeg','ocr','pyodide','libreria'],kind:'engine',cost:'adaptive',probe:'vendor'},
    {id:'forja.videojuegos',name:'Forja Videojuegos',tags:['videojuego','juego','game','sprite','jugable','paper','webcartoon','cdi'],kind:'forja',cost:'high',probe:'forja-videojuegos'},
    {id:'forja.musica',name:'Forja Música',tags:['musica','audio','sonido','midi'],kind:'forja',cost:'medium',probe:'forja-musica'},
    {id:'forja.pixel',name:'Forja Pixel',tags:['pixel','sprite','imagen','arte'],kind:'forja',cost:'medium',probe:'forja-pixel'},
    {id:'forja.ocr',name:'Forja OCR/PDF',tags:['ocr','pdf','documento','imagen','texto'],kind:'forja',cost:'medium',probe:'forja-ocr'},
    {id:'forja.escuela',name:'Forja Escuela',tags:['curso','aprender','ensenar','escuela'],kind:'forja',cost:'low',probe:'forja-escuela'},
    {id:'forja.narrativa',name:'NarraForge · historia estructurada',tags:['historia','relato','narrar','guion','texto','personajes','escenas'],kind:'forja',cost:'low',probe:'forja-narra'},
    {id:'forja.mundo',name:'MundoForge',tags:['mundo','objeto','world','recurso'],kind:'forja',cost:'low',probe:'forja-mundo'},
    {id:'forja.ojos',name:'Ojos · análisis visual/OCR',tags:['ojos','imagen','medir','ocr','url'],kind:'forja',cost:'medium',probe:'forja-ojos'},
    {id:'forja.motor',name:'MotorForge',tags:['motorforge','html','herramienta','motor'],kind:'forja',cost:'medium',probe:'forja-motor'},
    {id:'forja.oficio',name:'OficioForge',tags:['oficio','documento','trabajo','texto'],kind:'forja',cost:'low',probe:'forja-oficio'},
    {id:'forja.tiempo',name:'TiempoForge',tags:['tiempo','agenda','diario','calendario'],kind:'forja',cost:'low',probe:'forja-tiempo'},
    {id:'forja.git',name:'GitForge · inspección de repositorio',tags:['git','repo','rama','remoto'],kind:'forja',cost:'low',probe:'forja-git'},
    {id:'studio.ultraforge',name:'UltraForge',tags:['ultraforge','3d','mundo','juego','arte','fisica'],kind:'studio',cost:'high',probe:'ultraforge'},
    {id:'studio.pixelforge',name:'PixelForge',tags:['pixelforge','pixel','sprite','imagen','arte'],kind:'studio',cost:'medium',probe:'pixelforge'},
    {id:'studio.3d',name:'Estudio 3D',tags:['3d','modelo','escena','malla','webgl'],kind:'studio',cost:'high',probe:'studio3d'}
  ];
}
function mdvCapabilityAvailable(cap){
  switch(cap.probe){
    case 'plan':return mdvCapFn('mdvPlanApproved','mdvApprovePlan');
    case 'repowiki':return mdvCapFn('mdvRepoWikiLoad','mdvRepoWikiImpact');
    case 'workspace-read':return mdvCapFn('wsRead','leerRango','wsListForAgent');
    case 'workspace-write':return mdvCapFn('wsWrite');
    case 'patch':return mdvCapFn('mdvApplyPatchUnique','mdvLineDiff')||mdvCapFn('extractPatchBlocks');
    case 'sandbox':return mdvCapFn('runCode','runTerminal','ejecutarCodigo','executeCode')||typeof Worker!=='undefined';
    case 'web':return typeof webMode==='undefined'||webMode!=='off';
    case 'memory':return mdvCapFn('addMemory','saveMemory','mdvRepoWikiMirror')||typeof localStorage!=='undefined';
    case 'supervisor':return mdvCapFn('mdvSupervisorInvariantCheck');
    case 'integrator':return mdvCapFn('mdvIntegratorRun','mdvIntegratorGuard');
    case 'models':return (typeof models!=='undefined'&&Array.isArray(models)&&models.length>0)||(typeof agentCards!=='undefined'&&Array.isArray(agentCards)&&agentCards.length>0);
    case 'nexo':return mdvCapScript('redes/nexo.js')||mdvCapFn('mdvNexo','nexoAbrir','abrirNexo');
    case 'gallery':return mdvCapScript('redes/historias.js')||mdvCapFn('galGuardar','montarGaleriaVentana');
    case 'redes':return mdvCapScript('redes/social.js')&&mdvCapScript('redes/historias.js');
    case 'p2p':return mdvCapScript('redes/sesion-compartida.js')&&mdvCapFn('mdvRedEnviarArchivoP2P');
    case 'compositor':return mdvCapScript('estudios/montaje.js')||mdvCapFn('mdvMontajeProyectoPortable');
    case 'pcusb':return mdvCapFn('wsRead','wsWrite')||typeof wsHandle!=='undefined';
    case 'vendor':return mdvCapScript('vendor/')||mdvCapFn('mdvVendorEnsure','mdvVendorLoad');
    case 'forja-videojuegos':return mdvCapScript('forjas/videojuegos.js');
    case 'forja-musica':return mdvCapScript('forjas/musica.js');
    case 'forja-pixel':return mdvCapScript('forjas/pixel.js');
    case 'forja-ocr':return mdvCapScript('forjas/ocr.js')||mdvCapScript('forjas/ocr-pdf.js');
    case 'forja-escuela':return mdvCapScript('forjas/escuela.js');
    case 'forja-narra':return mdvCapScript('forjas/narra-y-comunes.js');
    case 'forja-mundo':return mdvCapScript('forjas/mundo-ojos-git.js');
    case 'forja-ojos':return mdvCapScript('forjas/mundo-ojos-git.js');
    case 'forja-motor':return mdvCapScript('forjas/motor-oficio.js');
    case 'forja-oficio':return mdvCapScript('forjas/motor-oficio.js');
    case 'forja-tiempo':return mdvCapScript('forjas/tiempo.js');
    case 'forja-git':return mdvCapScript('forjas/mundo-ojos-git.js');
    case 'ultraforge':return mdvCapScript('estudios/ultra-integracion.js')||mdvCapScript('estudios/ultraforge.js');
    case 'pixelforge':return mdvCapScript('estudios/pixel-integracion.js')||mdvCapScript('estudios/pixelforge.js');
    case 'studio3d':return mdvCapFn('mdvAbrirForjaPC');
    default:return cap.available!==false;
  }
}
function mdvCapabilityLoad(){
  if(mdvCapabilityCache)return mdvCapabilityCache;
  const custom=mdvCapLoadJson(MDV_CAPABILITIES_KEY,[]); const all=new Map();
  for(const c of mdvCapabilityBuiltins())all.set(c.id,{...c,builtin:true});
  for(const c of Array.isArray(custom)?custom:[])if(c&&c.id)all.set(c.id,{...c,builtin:false});
  mdvCapabilityCache=[...all.values()]; return mdvCapabilityCache;
}
function mdvCapabilityRegister(cap){
  if(!cap||!cap.id||!cap.name)throw Error('Capacidad inválida');
  const c={id:String(cap.id),name:String(cap.name),tags:mdvCapUnique(cap.tags||[]),kind:String(cap.kind||'custom'),cost:String(cap.cost||'adaptive'),probe:String(cap.probe||''),available:cap.available!==false,builtin:false,meta:cap.meta||{}};
  const custom=(mdvCapLoadJson(MDV_CAPABILITIES_KEY,[])||[]).filter(x=>x&&x.id!==c.id);custom.push(c);mdvCapSaveJson(MDV_CAPABILITIES_KEY,custom);mdvCapabilityCache=null;return c;
}
function mdvCapabilityStats(){return mdvCapLoadJson(MDV_CAP_STATS_KEY,{})||{}}
function mdvCapabilityRecordSync(id,result={}){
  const all=mdvCapabilityStats(),s=all[id]||{runs:0,ok:0,fail:0,totalMs:0,lastAt:0,lastEvidence:''};
  s.runs++; if(result.ok===false)s.fail++;else s.ok++; s.totalMs+=Math.max(0,Number(result.ms)||0);s.lastAt=Date.now();s.lastEvidence=String(result.evidence||result.message||'').slice(0,800);all[id]=s;mdvCapSaveJson(MDV_CAP_STATS_KEY,all);return s;
}
async function mdvCapabilityRecord(id,result={}){
  const s=mdvCapabilityRecordSync(id,result); const ev={version:1,at:new Date().toISOString(),capability:id,ok:result.ok!==false,objective:String(result.objective||''),evidence:String(result.evidence||result.message||''),ms:Number(result.ms)||0,meta:result.meta||{}};
  if(typeof wsHandle!=='undefined'&&wsHandle&&typeof wsWrite==='function'){
    const stamp=ev.at.replace(/[:.]/g,'-');const safe=String(id).replace(/[^a-z0-9._-]/gi,'_');
    try{await wsWrite('workspace/tareas/evidencias/'+stamp+'_'+safe+'.json',JSON.stringify(ev,null,2),{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true,noSupervisor:true})}catch(_){ }
  }
  return s;
}
const MDV_CAP_KEYWORDS={
  plan:['plan','objetivo','tarea','proyecto'],codigo:['codigo','programar','bug','refactor','funcion','script'],archivo:['archivo','carpeta','guardar','leer','editar'],
  web:['web','internet','noticias','documentacion','actual'],python:['python','pandas','numpy'],javascript:['javascript','js'],datos:['datos','csv','json','analisis'],
  imagen:['imagen','foto','arte','pixel','sprite'],video:['video','pelicula','render'],audio:['audio','musica','sonido','midi'],
  videojuego:['videojuego','juego','game','jugable'], '3d':['3d','webgl','malla','escena','modelo 3d'], ocr:['ocr','pdf','escanear'],
  memoria:['memoria','recordar','continuar','contexto'], nexo:['nexo','compartir','importar','exportar'], multiagente:['multiagente','agentes','inteligencias','mesa']
};
function mdvCapabilityRequirements(goal){
  const g=mdvCapNorm(goal),out=[];let m;
  const explicit=/\bcap:([a-z0-9._:+/-]+)\b/g;while((m=explicit.exec(g)))out.push(m[1]);
  for(const [tag,words] of Object.entries(MDV_CAP_KEYWORDS))if(words.some(w=>g.includes(mdvCapNorm(w))))out.push(tag);
  if(!out.length)out.push('plan','memoria');return mdvCapUnique(out);
}
function mdvCapabilityResourcePenalty(cap){
  let p=null;try{p=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile():null}catch(_){ }
  if(!p||p.freeRatio===null)return 0; if(cap.cost==='high'&&p.freeRatio<.2)return 4;if(cap.cost==='medium'&&p.freeRatio<.12)return 2;return 0;
}
function mdvCapabilityPlan(goal){
  const required=mdvCapabilityRequirements(goal),stats=mdvCapabilityStats(),caps=mdvCapabilityLoad().map(c=>({...c,available:mdvCapabilityAvailable(c)}));
  const scored=[];
  for(const c of caps){
    if(!c.available)continue;const tags=(c.tags||[]).map(mdvCapNorm);let hits=0;for(const r of required)if(tags.includes(mdvCapNorm(r)))hits++;
    if(!hits&&required.includes('plan')&&c.id==='plan.live')hits=1;if(!hits&&required.includes('memoria')&&c.kind==='memory')hits=1;
    if(!hits)continue;const st=stats[c.id]||{},rate=st.runs?st.ok/st.runs:.5;scored.push({...c,hits,score:hits*10+rate*3-mdvCapabilityResourcePenalty(c),successRate:rate});
  }
  scored.sort((a,b)=>b.score-a.score||b.hits-a.hits||a.id.localeCompare(b.id));
  const missing=required.filter(r=>!caps.some(c=>c.available&&(c.tags||[]).map(mdvCapNorm).includes(mdvCapNorm(r))));
  return {version:1,goal:String(goal||''),required,selected:scored,missing,at:Date.now()};
}
function mdvCapabilityProposals(){return mdvCapLoadJson(MDV_CAP_PROPOSALS_KEY,[])||[]}
function mdvCapabilityProposeMissing(goal,missing){
  const list=mdvCapabilityProposals();const created=[];
  for(const tag of mdvCapUnique(missing||[])){
    if(list.some(x=>x.status==='pending'&&x.tag===tag&&x.goal===String(goal||'')))continue;
    const p={id:'cap_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7),status:'pending',createdAt:Date.now(),tag,goal:String(goal||''),proposal:'Crear o adaptar una herramienta para la capacidad «'+tag+'» con el Plan vivo, probarla, registrarla y reanudar el objetivo original.'};list.push(p);created.push(p);
  }
  if(created.length)mdvCapSaveJson(MDV_CAP_PROPOSALS_KEY,list);return created;
}
function mdvCapabilityInventory(){
  const all=mdvCapabilityLoad(),available=all.filter(mdvCapabilityAvailable);
  return {version:2,total:all.length,available:available.map(c=>({id:c.id,name:c.name,kind:c.kind,cost:c.cost})),workspace:{connected:!!(typeof wsHandle!=='undefined'&&wsHandle),name:(typeof wsName!=='undefined'&&wsName)||''},execution:{sandbox:'browser/Pyodide',cwdMeaning:'sandbox-only',projectDiskVisible:!!(typeof wsHandle!=='undefined'&&wsHandle)},repoWikiFiles:(typeof mdvRepoWikiLoad==='function'?Object.keys(mdvRepoWikiLoad()?.files||{}).length:0),at:Date.now()};
}
function mdvCapabilityInventoryPrompt(){
  const i=mdvCapabilityInventory();
  return 'INVENTARIO REAL DEL ENTORNO: '+i.available.map(x=>x.name).join(' · ')+'. Sandbox de ejecución: '+i.execution.sandbox+' (su cwd no es la carpeta del proyecto). '+(i.workspace.connected?'Carpeta PC/USB conectada: '+i.workspace.name+'.':'Carpeta PC/USB todavía no confirmada: no deduzcas que el proyecto está vacío.')+' RepoWiki: '+i.repoWikiFiles+' archivo(s) indexado(s). Antes de decir que una capacidad o archivo falta, consulta este inventario, RepoWiki y el estado real de Workspace.';
}
globalThis.mdvCapabilityInventory=mdvCapabilityInventory;
function mdvCapabilityPrompt(goal){
  const p=mdvCapabilityPlan(goal);if(p.missing.length)mdvCapabilityProposeMissing(goal,p.missing);
  const chosen=p.selected.map(c=>c.id+' ['+(c.tags||[]).filter(t=>p.required.includes(t)).join(',')+']').join('; ');
  return 'MOTOR DE CAPACIDADES VIVAS: objetivo → capacidades → herramientas → evidencia. Capacidades requeridas: '+p.required.join(', ')+'. Disponibles/relevantes: '+(chosen||'ninguna detectada')+'. '+(p.missing.length?'Faltan: '+p.missing.join(', ')+'. NO abandones el objetivo: busca una capacidad equivalente; si no existe, propón/crea un adaptador con el Plan vivo, pruébalo, regístralo y después retoma el objetivo original. ':'')+'No descartes capacidades por topes fijos: regula ritmo, memoria y concurrencia según recursos.';
}
function mdvCapabilityHtml(){
  const J=typeof currentJob==='function'?currentJob():null;const goal=J?.goal||'';const p=mdvCapabilityPlan(goal);const pending=mdvCapabilityProposals().filter(x=>x.status==='pending');
  const e=typeof esc==='function'?esc:(s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
  let h='<div class="panel-note" style="margin-top:8px"><b>Capacidades vivas · '+p.selected.length+' disponibles para el objetivo</b><div style="font-size:11px;color:var(--text-muted);margin-top:4px">'+e(p.selected.slice(0,8).map(x=>x.name).join(' · ')||'Sin objetivo activo; registro preparado.')+'</div>';
  if(pending.length)h+='<div style="margin-top:7px"><b>Huecos de capacidad pendientes</b>'+pending.slice(-5).reverse().map(x=>'<div style="margin-top:5px"><code>'+e(x.tag)+'</code> · '+e(x.proposal)+' <button class="mini-btn primary" onclick="mdvCapabilityApproveProposal(\''+x.id+'\')">Añadir al Quest</button> <button class="mini-btn" onclick="mdvCapabilityRejectProposal(\''+x.id+'\')">Descartar</button></div>').join('')+'</div>';
  if(!J&&mdvWorkspaceCheckpointCandidate)h+='<div style="margin-top:7px"><b>Trabajo recuperable:</b> '+e(mdvWorkspaceCheckpointCandidate.goal||'')+' <button class="mini-btn primary" onclick="mdvResumeLastWorkspaceJob().catch(e=>toast(e.message,\'err\'))">Reanudar</button></div>';
  return h+'</div>';
}

function mdvLongJobCheckpointData(J,reason=''){
  if(!J)return null;const caps=mdvCapabilityPlan(J.goal||'');return {version:1,at:Date.now(),sourceUpdatedAt:J.updatedAt||0,chatId:J.chatId||'',log:JSON.parse(JSON.stringify(J.log||[])),reason,jobId:J.id||'',goal:J.goal||'',originalGoal:J.originalGoal||J.goal||'',workingGoal:J.workingGoal||J.goal||'',status:J.status||'',turns:J.turns||0,reviewFeedback:JSON.parse(JSON.stringify(J.reviewFeedback||[])),digest:JSON.parse(JSON.stringify(J.digest||[])),digestedUpTo:J.digestedUpTo||0,autoStrategyHint:J._autoStrategyHint||'',agentRun:J.agentRun?JSON.parse(JSON.stringify(J.agentRun)):null,serTime:J.serTime?JSON.parse(JSON.stringify(J.serTime)):null,plan:JSON.parse(JSON.stringify(J.plan||[])),planApproved:J.planApproved===true,planApprovedSignature:J.planApprovedSignature||'',summary:J.summary||'',files:[...(J.files||[])],busquedas:JSON.parse(JSON.stringify(J.busquedas||[])),modelHistory:Array.isArray(J.modelHistory)?J.modelHistory.slice(-100):[],lastModelIdentity:J.lastModelIdentity||null,handoff:(typeof jobHandoffPacket==='function'?jobHandoffPacket(J):null),capabilities:{required:caps.required,selected:caps.selected.map(x=>x.id),missing:caps.missing},supervisor:{failure:J._supervisorFailure||null,strategy:J._supervisorStrategyTried||''},repoWikiUpdated:(typeof mdvRepoWikiLoad==='function'?mdvRepoWikiLoad()?.updated:0)||0,strategy:(typeof mdvStrategyActive==='function'?(()=>{try{const s=mdvStrategyActive(J,J.goal||'');return {id:s?.id||'',source:s?.source||'',phases:s?.phases||[]};}catch(_){return null}})():null),trade:(typeof mdvTradeActive==='function'?(()=>{try{const t=mdvTradeActive(J,J.goal||'');return {id:t?.id||'',source:t?.source||'',stage:Number(J._mdvTradeStage)||0,stages:(t?.stages||[]).map(x=>({name:x.name,phase:x.phase,status:x.status,capabilities:x.capabilities||[]}))};}catch(_){return null}})():null)};
}
let mdvLongJobWrites=Promise.resolve();
async function mdvLongJobCheckpoint(J,reason='',scheduledRoot=typeof wsHandle!=='undefined'?wsHandle:null){
  const cp=mdvLongJobCheckpointData(J,reason);if(!cp)return null;
  const prev=mdvLongJobLatest();if(!prev||Number(cp.at)>=Number(prev.at))mdvCapSaveJson(MDV_LONGJOB_KEY,cp);
  if(typeof wsHandle!=='undefined'&&wsHandle&&wsHandle===scheduledRoot&&typeof wsWrite==='function'){
    const root=scheduledRoot, safe=String(cp.jobId||'trabajo').replace(/[^a-z0-9._-]/gi,'_');
    const body=JSON.stringify(cp,null,2);
    const write=async()=>{if(wsHandle!==root)return;try{
      await wsWrite('workspace/tareas/checkpoints/'+safe+'.json',body,{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true,noSupervisor:true});
      if(wsHandle===root)await wsWrite('workspace/tareas/checkpoints/ultimo.json',body,{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true,noSupervisor:true});
    }catch(_){ }};
    mdvLongJobWrites=mdvLongJobWrites.then(write,write);await mdvLongJobWrites;
  }
  return cp;
}
const mdvLongJobTimers=new Map();
function mdvLongJobSchedule(J,reason='progreso'){
  if(!J?.id)return;clearTimeout(mdvLongJobTimers.get(J.id));
  const root=typeof wsHandle!=='undefined'?wsHandle:null;
  mdvLongJobTimers.set(J.id,setTimeout(()=>{mdvLongJobTimers.delete(J.id);mdvLongJobCheckpoint(J,reason,root).catch(()=>{})},250));
}
function mdvLongJobLatest(){return mdvCapLoadJson(MDV_LONGJOB_KEY,null)}
function mdvLongJobRestoreInto(J,cp=mdvLongJobLatest()){
  if(!J||!cp||cp.jobId!==J.id||cp.goal!==J.goal)return false;
  const newer=Number(cp.sourceUpdatedAt||cp.at)>Number(J.updatedAt||0);
  // Restaurar recibos de un checkpoint portable, sin reemplazar un trabajo vivo más reciente.
  if(cp.agentRun&&Array.isArray(cp.agentRun.receipts)&&(!J.agentRun||(newer&&cp.goal===J.goal))){
    J.agentRun=JSON.parse(JSON.stringify(cp.agentRun));J.agentRun.reviewPending=false;J.agentRun.verified=false;
  }
  if(cp.serTime&&cp.goal===J.goal&&(!J.serTime||Number(cp.serTime.state?.t)>Number(J.serTime.state?.t||0))&&globalThis.MDVSERTime?.validState(cp.serTime.state))J.serTime=JSON.parse(JSON.stringify(cp.serTime));
  if(cp.goal===J.goal){
    if(!J.originalGoal)J.originalGoal=cp.originalGoal||J.goal;
    if(!J.workingGoal||newer)J.workingGoal=cp.workingGoal||J.goal;
    // No sustituir avances vivos; combinar solo evidencias ausentes de este mismo encargo.
    for(const field of ['reviewFeedback','digest','log'])if(Array.isArray(cp[field])){
      const current=Array.isArray(J[field])?J[field]:[],seen=new Set(current.map(x=>JSON.stringify(x)));
      const missing=cp[field].filter(x=>!seen.has(JSON.stringify(x)));
      J[field]=[...missing,...current];
      if(field==='reviewFeedback')J[field].sort((a,b)=>(a.at||0)-(b.at||0)||(a.turn||0)-(b.turn||0));
    }
    if((!cp.chatId||!J.chatId||cp.chatId===J.chatId)&&!J.digestedUpTo&&cp.digestedUpTo)J.digestedUpTo=cp.digestedUpTo;
    if(!J._autoStrategyHint&&cp.autoStrategyHint)J._autoStrategyHint=cp.autoStrategyHint;
  }
  if((newer||!J.plan||!J.plan.length)&&Array.isArray(cp.plan))J.plan=JSON.parse(JSON.stringify(cp.plan));
  if((newer||!J.summary)&&cp.summary)J.summary=cp.summary;if(Array.isArray(cp.files))J.files=[...new Set([...(cp.files||[]),...(J.files||[])])];
  if(newer){J.turns=Math.max(J.turns||0,cp.turns||0);if(!cp.chatId||!J.chatId||cp.chatId===J.chatId)J.digestedUpTo=cp.digestedUpTo||0;J.updatedAt=Number(cp.sourceUpdatedAt||cp.at);}
  if(!J.chatId&&cp.chatId)J.chatId=cp.chatId;
  if((!J.busquedas||!J.busquedas.length)&&Array.isArray(cp.busquedas))J.busquedas=cp.busquedas;
  if((!J.modelHistory||!J.modelHistory.length)&&Array.isArray(cp.modelHistory))J.modelHistory=cp.modelHistory.slice(-100);
  if(!J.lastModelIdentity&&cp.lastModelIdentity)J.lastModelIdentity=cp.lastModelIdentity;
  if(newer||!J.planApprovedSignature){J.planApproved=!!cp.planApproved;J.planApprovedSignature=cp.planApprovedSignature||'';}
  if(newer||J._supervisorFailure===undefined)J._supervisorFailure=cp.supervisor?.failure||null;if(newer||J._supervisorStrategyTried===undefined)J._supervisorStrategyTried=cp.supervisor?.strategy||'';if(cp.trade&&(newer||!J._mdvTradeRun)&&typeof mdvTradeLoad==='function'){J._mdvTradeActive=cp.trade.id||J._mdvTradeActive;J._mdvTradeStage=Number(cp.trade.stage)||0;const known=mdvTradeLoad().find(x=>x.id===cp.trade.id);if(known){J._mdvTradeRun=JSON.parse(JSON.stringify(known));J._mdvTradeRun.stages=(cp.trade.stages||known.stages||[]).map(x=>({...x}));}}return true;
}
function mdvLongJobPrompt(J){const cp=mdvLongJobLatest();if(!J||!cp||cp.jobId!==J.id)return '';return 'TRABAJO PERSISTENTE: checkpoint '+new Date(cp.at).toLocaleString()+'. Objetivo: '+cp.goal+'. Estado conservado: '+(cp.summary||'sin resumen')+'. Continúa desde el plan/checkpoint; no reinicies el trabajo desde cero.'}

async function mdvCapabilityDelegate(req,signal){
  const task=String(req?.task||'').trim();const tag=String(req?.tag||'').trim();if(!task)throw Error('delegate necesita task');
  const plan=mdvCapabilityPlan((tag?'cap:'+tag+' ':'')+task);const started=Date.now();
  let pick=null;try{const ps=typeof pickAgents==='function'?pickAgents(task):[];pick=ps&&ps[0]?ps[0].a:null}catch(_){ }
  let model=null;try{model=(pick?.modelo&&models?.find(x=>x.id===pick.modelo))||(typeof getActive==='function'?getActive():null)}catch(_){ }
  if(!model)throw Error('No hay modelo disponible para delegar la subtarea');
  const cap=plan.selected.find(x=>!tag||(x.tags||[]).map(mdvCapNorm).includes(mdvCapNorm(tag)))||plan.selected[0]||null;
  const sys='ESPECIALISTA DE MAR DE VIDRIO. Investiga/analiza esta subtarea y devuelve evidencia concreta al Integrador. NO escribas archivos, NO emitas bloques file:/patch:/folder:, NO declares terminado el trabajo principal. Capacidad solicitada: '+(tag||cap?.id||'general')+'. '+(pick?.instruccion||'Sé preciso y verificable.');
  const msgs=[{role:'system',content:sys},{role:'user',content:task}];
  let text='';
  if(typeof chatStreamOrCall==='function')text=await chatStreamOrCall(model,msgs,false,false,()=>{},signal,false);
  else throw Error('El motor de modelos no está disponible');
  text=String(text||'').trim();
  await mdvCapabilityRecord(cap?.id||('agent:'+(pick?.id||'general')),{ok:true,objective:task,evidence:text,ms:Date.now()-started,meta:{agent:pick?.id||'',model:model.id||model.name||''}}).catch(()=>{});
  try{const J=typeof currentJob==='function'?currentJob():null;if(J&&typeof mdvStrategyActive==='function'&&typeof mdvStrategyRecord==='function')await mdvStrategyRecord(mdvStrategyActive(J,J.goal||task),{ok:true,evidence:'Delegación: '+text.slice(0,800),ms:Date.now()-started,progress:.25});if(J&&typeof mdvTradeEvidence==='function')mdvTradeEvidence(J,{ok:true,capability:cap?.id||'',evidence:'Delegación: '+text.slice(0,800),progress:.25});}catch(_){}
  return '[Evidencia de especialista '+(pick?.nombre||model.name||'IA')+(cap?' · '+cap.name:'')+']\n'+text;
}
async function mdvLongJobRestoreFromWorkspace(J){
  if(!J||!wsHandle||typeof wsRead!=='function')return false;const root=wsHandle;const safe=String(J.id||'trabajo').replace(/[^a-z0-9._-]/gi,'_');
  try{const txt=await wsRead('workspace/tareas/checkpoints/'+safe+'.json',{system:true,noWiki:true});const cp=JSON.parse(txt);if(wsHandle!==root||!cp||cp.jobId!==J.id)return false;const ok=mdvLongJobRestoreInto(J,cp);if(ok){const latest=mdvLongJobLatest();if(!latest||Number(cp.at)>=Number(latest.at))mdvCapSaveJson(MDV_LONGJOB_KEY,cp);try{saveJobs()}catch(_){ }}return ok}catch(_){return false}
}
let mdvRestoreRoot=null,mdvRestoreSeen=new Set();
function mdvLongJobTryWorkspaceRestore(J){if(!J||!wsHandle)return;if(mdvRestoreRoot!==wsHandle){mdvRestoreRoot=wsHandle;mdvRestoreSeen=new Set();}if(mdvRestoreSeen.has(J.id))return;mdvRestoreSeen.add(J.id);mdvLongJobRestoreFromWorkspace(J).catch(()=>{})}

function mdvCapabilityApproveProposal(id){
  const list=mdvCapabilityProposals(),p=list.find(x=>x.id===id);if(!p||p.status!=='pending')return false;
  p.status='approved';p.decidedAt=Date.now();mdvCapSaveJson(MDV_CAP_PROPOSALS_KEY,list);
  try{
    const J=typeof currentJob==='function'?currentJob():null;
    if(J&&J.status==='activo'){
      J.plan=Array.isArray(J.plan)?J.plan:[];
      const text='Crear/adaptar capacidad «'+p.tag+'», validarla, registrarla y retomar el objetivo original.';
      if(!J.plan.some(x=>x.text===text))J.plan.push({text,st:'pendiente'});
      if(typeof mdvPlanInvalidate==='function')mdvPlanInvalidate(J,'se aprobó incorporar una capacidad nueva');
      if(typeof jobLog==='function')jobLog(J,'capacidad',text,'usuario');
      if(typeof saveJobs==='function')saveJobs();
    }
  }catch(_){ }
  try{renderWsPanel()}catch(_){ } return true;
}
function mdvCapabilityRejectProposal(id){const list=mdvCapabilityProposals(),p=list.find(x=>x.id===id);if(!p)return false;p.status='rejected';p.decidedAt=Date.now();mdvCapSaveJson(MDV_CAP_PROPOSALS_KEY,list);try{renderWsPanel()}catch(_){}return true}
let mdvWorkspaceCheckpointCandidate=null,mdvWorkspaceCheckpointProbeKey='';
async function mdvLongJobDiscoverWorkspace(){
  if(!wsHandle){mdvWorkspaceCheckpointCandidate=null;mdvWorkspaceCheckpointProbeKey='';return null;}const key=wsHandle;
  if(mdvWorkspaceCheckpointProbeKey===key)return mdvWorkspaceCheckpointCandidate;mdvWorkspaceCheckpointProbeKey=key;mdvWorkspaceCheckpointCandidate=null;
  try{const txt=await wsRead('workspace/tareas/checkpoints/ultimo.json',{system:true,noWiki:true});const cp=JSON.parse(txt);if(wsHandle===key&&cp?.jobId)mdvWorkspaceCheckpointCandidate=cp;}catch(_){ }
  try{renderWsPanel()}catch(_){ }return mdvWorkspaceCheckpointCandidate;
}
async function mdvResumeLastWorkspaceJob(){
  const cp=mdvWorkspaceCheckpointCandidate||await mdvLongJobDiscoverWorkspace();if(!cp)throw Error('No hay checkpoint de trabajo en la carpeta');
  let J=typeof jobs!=='undefined'?jobs.find(x=>x.id===cp.jobId):null;
  if(!J){
    J={id:cp.jobId,goal:cp.goal||'Trabajo recuperado',plan:Array.isArray(cp.plan)?cp.plan:[],planApproved:!!cp.planApproved,planApprovedSignature:cp.planApprovedSignature||'',planApprovedAt:0,log:[],digest:[],summary:cp.summary||'',files:Array.isArray(cp.files)?cp.files:[],busquedas:Array.isArray(cp.busquedas)?cp.busquedas:[],turns:Number(cp.turns)||0,status:'activo',chatId:cp.chatId||(typeof currentChatId!=='undefined'?currentChatId:''),createdAt:cp.at||Date.now(),updatedAt:0,lastModel:'',lastModelIdentity:cp.lastModelIdentity||null,modelHistory:Array.isArray(cp.modelHistory)?cp.modelHistory.slice(-100):[]};
    if(typeof jobs!=='undefined')jobs.unshift(J);
  }
  mdvLongJobRestoreInto(J,cp);J.status='activo';J.updatedAt=Date.now();if(typeof currentJobId!=='undefined')currentJobId=J.id;if(typeof saveJobs==='function')saveJobs();if(typeof renderJobPanel==='function')renderJobPanel();if(typeof renderWsPanel==='function')renderWsPanel();try{toast('Trabajo recuperado desde el checkpoint de la carpeta')}catch(_){}return J;
}

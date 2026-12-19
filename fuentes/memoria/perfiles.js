

/* ===== Arranque por Perfiles ===== */
const PROF_KEY = 'mdv_profiles_v1';
const PROF_CUR_KEY = 'mdv_current_profile';
let profiles = [], currentProfileId = '', profilesReady = false;

function loadProfiles(){
  try{ const a = JSON.parse(casaTexto(localStorage.getItem(PROF_KEY)) || '[]'); profiles = Array.isArray(a) ? a : []; }
  catch(_){ profiles = []; }
  currentProfileId = localStorage.getItem(PROF_CUR_KEY) || '';
  if(currentProfileId && !profiles.some(p => p.id === currentProfileId)) currentProfileId = '';
  profilesReady = true;
}
function saveProfiles(){
  guardarColeccionLocal(PROF_KEY,profiles,'los perfiles');
  try{ if(currentProfileId) localStorage.setItem(PROF_CUR_KEY, currentProfileId); else localStorage.removeItem(PROF_CUR_KEY); }catch(_){}
}
function currentProfile(){ return profiles.find(p => p.id === currentProfileId) || null; }

function profileSnapshot(name){
  const J = currentJob();
  const pend = (J && Array.isArray(J.plan)) ? J.plan.filter(p => p.st !== 'hecho').map(p => p.text) : [];
  const act = getActive();
  return {
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: String(name || 'Perfil').slice(0, 60),
    createdAt: Date.now(), updatedAt: Date.now(),
    chatId: currentChatId || '', jobId: J ? J.id : '',
    chatIds: currentChatId?[currentChatId]:[], jobIds: J?[J.id]:[],
    goal: J ? J.goal : '',
    pendientes: pend,
    summary: J ? String(J.summary || '').slice(0, JOB_SUMMARY_MAX) : '',
    notas: (J && J.log ? J.log.slice(-5).map(l => l.text) : []),
    lastModel: (act && act.name) || '',
    activeModelId: activeId || '',
    wsMode: wsMode
  };
}
function newProfile(){
  const name = prompt('Nombre del perfil (ej. «Web de recetas», «TAVARA»):');
  if(name === null) return;
  const n = name.trim();
  if(!n){ toast('Escribe un nombre para el perfil'); return; }
  saveCurrentChat();
  const p = profileSnapshot(n);
  profiles.unshift(p);
  
  currentProfileId = p.id;
  saveProfiles();
  renderProfilePanel();
  writeProfileFiles();
  toast('Perfil creado: ' + n + ' · su contexto entra solo en cada mensaje');
}
function saveActiveProfile(explicit){
  const p = currentProfile();
  if(!p || !profilesReady) return;
  const snap = profileSnapshot(p.name);
  snap.chatIds=[...new Set([...(Array.isArray(p.chatIds)?p.chatIds:[]),p.chatId,...snap.chatIds].filter(Boolean))];
  snap.jobIds=[...new Set([...(Array.isArray(p.jobIds)?p.jobIds:[]),p.jobId,...snap.jobIds].filter(Boolean))];
  // Un chat de conversación sin tarea no borra el enlace al trabajo guardado del perfil.
  if(!snap.jobId && p.jobId && jobs.some(j=>j.id===p.jobId)){
    for(const key of ['chatId','jobId','goal','pendientes','summary','notas'])snap[key]=p[key];
  }
  Object.assign(p, snap, {id: p.id, name: p.name, createdAt: p.createdAt, updatedAt: Date.now()});
  saveProfiles();
  renderProfilePanel();
  writeProfileFiles();
  if(explicit) toast('Perfil guardado: ' + p.name);
}
function renderProfilePanel(){
  const st = $('#profStatus'), list = $('#profList'), chip = $('#profChip');
  const imp = document.getElementById('profImportFile');
  if(imp && !imp._wired){ imp._wired = true; imp.addEventListener('change', () => importProfileFile(imp)); }
  /* espacio público y privado de cada perfil: lo privado no sale de tu PC; solo publicas lo que tú decidas */
  try{
    const raiz = document.getElementById('sec-perfiles');
    if(raiz){
      let caja = document.getElementById('profPublicoPrivado');
      if(!caja){
        caja = document.createElement('div');
        caja.id = 'profPublicoPrivado';
        caja.style.cssText = 'border:1px solid var(--border);border-left:3px solid var(--accent);border-radius:10px;background:var(--bg-app);padding:10px 12px;margin-top:8px;display:flex;flex-direction:column;gap:6px';
        raiz.insertBefore(caja, raiz.firstChild);
      }
      const act = currentProfile();
      const nombre = act ? act.name : '(sin perfil activo)';
      caja.innerHTML = '<b style="font-size:12.5px">Espacio público y privado</b>'
        + '<span style="font-size:11.5px;color:var(--text-muted);line-height:1.45">Privado: todo lo tuyo se queda en tu PC. Público: <b>solo</b> lo que TÚ publiques abajo, en <b>mdv_publico/' + esc(nombre) + '/</b> — cada cual decide qué comparte.</span>';
      const fila = document.createElement('div');
      fila.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
      const bPub = document.createElement('button');
      bPub.className = 'panel-btn primary'; bPub.style.cssText = 'flex:1;min-width:140px;padding:8px';
      bPub.textContent = '📤 Publicar mi estado ahora';
      bPub.title = 'Escribe un resumen de este perfil (título, objetivo, pendientes) en mdv_publico/';
      bPub.addEventListener('click', async () => {
        if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» primero', 'err'); return; }
        const p2 = currentProfile();
        if(!p2){ toast('Activa un perfil para publicarlo', 'err'); return; }
        const trabajo = (JSON.parse(localStorage.getItem('mdv_jobs_v1') || '{}'));
        const job = trabajo.activo ? (trabajo.lista || []).find(j => j.id === trabajo.activo) : null;
        const resumen = '# ' + p2.name + '\n\nActualizado: ' + new Date().toLocaleString() + '\nObjetivo: ' + (job && job.objetivo || '—') + '\nPendientes: ' + (job && job.pendientes ? job.pendientes.length : 0) + '\nNotas: ' + (job && job.notas || '—') + '\n';
        try{
          await wsRawWrite('mdv_publico/' + nfSlug(p2.name) + '/estado.md', resumen);
          toast('Publicado en tu espacio público: mdv_publico/' + nfSlug(p2.name) + '/estado.md');
          const stx = caja.querySelector('.pub-ok');
          if(stx) stx.textContent = '✓ publicado hace un momento en mdv_publico/' + nfSlug(p2.name) + '/';
        }catch(e){ toast('No se pudo publicar: ' + ((e && e.message) || e), 'err'); }
      });
      fila.appendChild(bPub);
      const nota = document.createElement('span');
      nota.className = 'pub-ok';
      nota.style.cssText = 'font-size:11px;color:var(--text-muted);flex:1 1 100%';
      fila.appendChild(nota);
      caja.appendChild(fila);
      if(typeof mdvFilaIdentidad === 'function') mdvFilaIdentidad();
      if(typeof mdvListaIdentidades === 'function') mdvListaIdentidades();
      if(typeof mdvProyPinta === 'function') mdvProyPinta();
    }
  }catch(e){ console.warn('perfil·publico:', e); }
  const p = currentProfile();
  if(chip){
    chip.hidden = !p;
    if(p){ chip.innerHTML = '<b>●</b> ' + esc(p.name); chip.title = 'Perfil activo: ' + p.name + ' · pulsa para cambiar'; }
  }
  if(st){
    st.innerHTML = p
      ? 'Perfil activo: <b>' + esc(p.name) + '</b><br><span style="color:var(--text-muted)">Guardado ' + new Date(p.updatedAt).toLocaleString('es-ES') + ' · chat y trabajo enlazados · el contexto se inyecta solo en cada mensaje.</span>'
      : 'Sin perfil activo. Crea uno para guardar el estado de este proyecto y retomarlo sin escribir nada.';
  }
  if(list){
    list.innerHTML = profiles.length
      ? profiles.map(x => '<div class="prof-card' + (x.id === currentProfileId ? ' act' : '') + '">' +
          '<div class="prof-card-head">' + (x.id === currentProfileId ? '✓ ' : '') + esc(x.name) + '<small>' + new Date(x.updatedAt).toLocaleDateString('es-ES') + '</small></div>' +
          (x.goal ? '<div class="tx">🎯 ' + esc(x.goal.slice(0, 90)) + '</div>' : '') +
          (x.pendientes && x.pendientes.length ? '<div class="tx">⏳ ' + x.pendientes.length + ' pendiente(s): ' + esc(x.pendientes[0].slice(0, 70)) + '</div>' : '') +
          '<div class="prof-card-actions">' +
          (x.id === currentProfileId ? '' : '<button class="mini-btn" onclick="switchProfile(\'' + escA(x.id) + '\')">Activar</button>') +
          '<button class="mini-btn" onclick="renameProfile(\'' + escA(x.id) + '\')">Renombrar</button>' +
          '<button class="mini-btn danger" onclick="deleteProfile(\'' + escA(x.id) + '\')">Borrar</button>' +
          '</div></div>').join('')
      : '<div class="hint" style="margin:0">Todavía no hay perfiles. Crea el primero con el botón de arriba.</div>';
  }
}
function renameProfile(id){
  const p = profiles.find(x => x.id === id); if(!p) return;
  const t = prompt('Nuevo nombre del perfil:', p.name);
  if(t === null) return;
  const n = t.trim();
  if(!n){ toast('El nombre no puede estar vacío'); return; }
  p.name = n.slice(0, 60); p.updatedAt = Date.now();
  saveProfiles(); renderProfilePanel();
  toast('Perfil renombrado');
}
function deleteProfile(id, confirmado){
  const p = profiles.find(x => x.id === id); if(!p) return;
  /* Borrar un perfil solo lo hace una persona, con doble confirmación y explicando qué se pierde. */
  if(!confirmado){
    const hacer = () => deleteProfile(id, true);
    if(typeof mdvBorrarSeguro === 'function') mdvBorrarSeguro({que:'el perfil «' + (p.name || 'sin nombre') + '»', hace:'Se quita el perfil de esta app: su nombre, su identidad y su configuración. Tus chats y tus archivos no se borran. Si lo exportaste antes, lo puedes volver a importar.', hacer});
    else if(confirm('¿Estás seguro? Se borra el perfil «' + p.name + '».') && confirm('¿Realmente estás seguro?')) hacer();
    return;
  }
  profiles = profiles.filter(x => x.id !== id);
  if(currentProfileId === id) currentProfileId = '';
  saveProfiles(); renderProfilePanel();
  toast('Perfil borrado');
}
function switchProfile(id){
  const p = profiles.find(x => x.id === id); if(!p) return;
  saveCurrentChat();
  saveActiveProfile(false); // guarda el estado del perfil saliente
  currentProfileId = id;
  saveProfiles();
  mdvProfileOpenLinked(p);
  renderProfilePanel(); renderJobPanel(); renderWsPanel();
  writeProfileFiles();
  injectProfileHandshake(false);
  toast('Perfil activo: ' + p.name);
}
function profileHandshakePrompt(){
  const p = currentProfile();
  if(!p) return null;
  const parts = [];
  parts.push('CONTEXTO DEL PERFIL «' + p.name + '» (Arranque por Perfiles de Mar de Vidrio). Estado guardado para continuar cuando el autor lo solicite. Un saludo o una conversación normal no inicia un trabajo.');
  if(p.goal) parts.push('Objetivo del proyecto: ' + p.goal);
  if(p.summary) parts.push('Resumen acumulado: ' + p.summary);
  if(p.pendientes && p.pendientes.length){
    parts.push('Qué queda pendiente:');
    p.pendientes.forEach((t, i) => parts.push('  ' + (i + 1) + '. ' + t));
  }
  if(p.notas && p.notas.length) parts.push('Últimas notas: ' + p.notas.join(' | '));
  if(p.lastModel) parts.push('Último modelo usado en este perfil: ' + p.lastModel);
  parts.push('Este contexto lo inyecta la app al activar el perfil. No lo repitas al usuario salvo que lo pregunte.');
  return {role:'system', content: parts.join('\n').slice(0, 1600)};
}
function injectProfileHandshake(explicit){
  const p = currentProfile();
  if(!p){ if(explicit) toast('No hay perfil activo'); return; }
  const desc = ['Perfil activo: ' + p.name];
  if(p.goal) desc.push('🎯 ' + p.goal);
  if(p.pendientes && p.pendientes.length) desc.push('⏳ Pendientes: ' + p.pendientes.map(t => '· ' + t).join('  '));
  appendMsg('assistant', '**' + desc[0] + '** · contexto cargado' + (desc.length > 1 ? '\n' + desc.slice(1).join('\n') : '') + '\n\nLa IA ya recibe este contexto en cada mensaje, sin que escribas nada.', {modelName: 'Arranque por Perfiles'});
  if(explicit) toast('Contexto del perfil reinyectado');
}
// El perfil portátil incluye únicamente sus conversaciones y trabajos enlazados.
// No incluye credenciales, permisos del PC ni configuraciones de conexión.
function mdvProfileTokenPrefs(prefs=enginePrefs){
  const out=Object.create(null);
  for(const [key,value] of Object.entries(prefs||{})){
    if(!/^[a-z0-9._:-]+$/i.test(key)||['__proto__','constructor','prototype'].includes(key)||!value||typeof value!=='object')continue;
    const safe={};
    for(const k of ['maxTokens','numCtx'])if(Number.isSafeInteger(value[k])&&value[k]>0)safe[k]=value[k];
    if(Object.keys(safe).length)out[key]=safe;
  }
  return out;
}
function mdvProfilePortable(p,allChats=loadChats(),allJobs=jobs,prefs=enginePrefs){
  const linked=new Set([p.chatId,...(Array.isArray(p.chatIds)?p.chatIds:[])].filter(Boolean));
  const selected=new Set([p.jobId,...(Array.isArray(p.jobIds)?p.jobIds:[])].filter(Boolean));
  // Un perfil puede abarcar más de un trabajo en su chat.
  let changed=true;
  while(changed){changed=false;for(const j of allJobs){
    if(!selected.has(j.id)&&!linked.has(j.chatId))continue;
    if(!selected.has(j.id)){selected.add(j.id);changed=true;}
    if(j.chatId&&!linked.has(j.chatId)){linked.add(j.chatId);changed=true;}
  }}
  const {wsMode:modoLocal,...perfil}=p;
  return JSON.parse(JSON.stringify({app:'mar-de-vidrio',kind:'perfil',version:2,perfil,
    chats:allChats.filter(c=>linked.has(c.id)&&Array.isArray(c.messages)),
    jobs:allJobs.filter(j=>selected.has(j.id)),tokenPrefs:mdvProfileTokenPrefs(prefs)}));
}
function mdvProfileImportPlan(data,allChats,allJobs,allProfiles){
  const p=data?.perfil||(data?.name?data:null);
  if(!p||typeof p.name!=='string'||!p.name.trim())throw Error('El archivo no es un perfil de Mar de Vidrio');
  if(data.version!==undefined&&data.kind==='perfil'&&![1,2].includes(data.version))throw Error('Versión de perfil no compatible');
  const safeId=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]+$/.test(x);
  const incomingChats=data.version===2?data.chats:[],incomingJobs=data.version===2?data.jobs:[];
  if(!Array.isArray(incomingChats)||!Array.isArray(incomingJobs))throw Error('Colecciones del perfil inválidas');
  const valid=(xs,check)=>{const seen=new Set();for(const x of xs){if(!x||!safeId(x.id)||seen.has(x.id)||!check(x))throw Error('Entrada de perfil inválida o duplicada');seen.add(x.id);}};
  valid(incomingChats,c=>Array.isArray(c.messages)&&c.messages.every(m=>m&&['user','assistant'].includes(m.role)&&typeof m.content==='string'));
  valid(incomingJobs,j=>typeof j.goal==='string'&&(!j.plan||Array.isArray(j.plan))&&(!j.chatId||safeId(j.chatId)));
  const unique=(id,prefix,used)=>{let next=id;if(!safeId(next)||used.has(next)){do{next=prefix+Date.now().toString(36)+Math.random().toString(36).slice(2,10);}while(used.has(next));}used.add(next);return next;};
  const cUsed=new Set([...allChats,...incomingChats].map(c=>c.id)),jUsed=new Set([...allJobs,...incomingJobs].map(j=>j.id));
  const cMap=new Map(),jMap=new Map(),chats=allChats.slice(),nextJobs=allJobs.slice();
  for(const src of incomingChats){const old=allChats.find(c=>c.id===src.id);
    const id=old&&JSON.stringify(old)!==JSON.stringify(src)?unique('', 'c',cUsed):src.id;
    cMap.set(src.id,id);if(!old||id!==src.id)chats.push({...src,id});}
  for(const src of incomingJobs){
    if(src.chatId&&!cMap.has(src.chatId)){
      const id=unique('', 'c',cUsed);cMap.set(src.chatId,id);
      chats.push({id,title:src.goal,updated:src.updatedAt||Date.now(),messages:[]});
    }
    const old=allJobs.find(j=>j.id===src.id),chatId=cMap.get(src.chatId)||'';
    const id=old&&(JSON.stringify(old)!==JSON.stringify(src)||chatId!==src.chatId)?unique('','j',jUsed):src.id;
    jMap.set(src.id,id);if(!old||id!==src.id){const j={...src,id,chatId};
      // Los recibos viajan como evidencia histórica, no certifican los archivos de este PC.
      if(j.agentRun)j.agentRun={...j.agentRun,verified:false,reviewPending:false};nextJobs.push(j);}}
  const {wsMode:modoImportado,...datosPerfil}=p;
  const nuevo={...datosPerfil,id:unique(p.id,'p',new Set(allProfiles.map(x=>x.id))),name:p.name.trim().slice(0,60),createdAt:p.createdAt||Date.now(),updatedAt:Date.now()};
  if(data.version===2){nuevo.chatId=cMap.get(p.chatId)||'';nuevo.jobId=jMap.get(p.jobId)||'';
    nuevo.chatIds=[...cMap.values()];nuevo.jobIds=[...jMap.values()];}
  else{ // Una ficha antigua no prueba que sus identificadores pertenezcan a este equipo.
    const match=allJobs.find(j=>j.id===p.jobId&&j.goal===p.goal&&j.chatId===p.chatId);
    const local=allProfiles.find(x=>x.id===p.id&&x.name===p.name&&x.chatId===p.chatId);
    nuevo.jobId=match?.id||'';nuevo.chatId=(match||local)&&allChats.some(c=>c.id===p.chatId)?p.chatId:'';
    nuevo.chatIds=nuevo.chatId?[nuevo.chatId]:[];nuevo.jobIds=nuevo.jobId?[nuevo.jobId]:[];
  }
  return {perfil:nuevo,chats,jobs:nextJobs,tokenPrefs:mdvProfileTokenPrefs(data.tokenPrefs||{})};
}
function mdvProfileOpenLinked(p){
  const j=jobs.find(x=>x.id===p.jobId),list=loadChats();
  const c=list.find(x=>x.id===j?.chatId)||list.find(x=>x.id===p.chatId);
  if(c)openChat(c.id,true);
  else{currentChatId=j?.chatId||'';if(currentChatId)localStorage.setItem(CUR_CHAT_KEY,currentChatId);else localStorage.removeItem(CUR_CHAT_KEY);resetChatView();renderChatList();}
  currentJobId=j?.id||'';saveJobs();
}
async function exportActiveProfile(){
  const p=currentProfile();if(!p){toast('No hay perfil activo');return;}
  try{await chatStoreHydrate();saveCurrentChat();
    const data=mdvProfilePortable(currentProfile());
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download='perfil_'+p.name.replace(/[^\w]+/g,'_')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    toast('Perfil exportado · '+data.chats.length+' chats y '+data.jobs.length+' trabajos (sin claves de conexión)');
  }catch(e){toast('Exportar perfil: '+e.message,'err');}
}
async function importProfileFile(input){
  const f=input.files&&input.files[0];input.value='';if(!f)return;
  try{
    const data=JSON.parse(await f.text());await chatStoreHydrate();saveCurrentChat();
    const plan=mdvProfileImportPlan(data,loadChats(),jobs,profiles);
    // Guardar primero los chats y trabajos; no activar un perfil sin sus datos.
    const previousChats=loadChats().slice(),previousJobs=jobs,previousProfiles=profiles,previousId=currentProfileId,previousJobId=currentJobId;
    try{
      await persistChats(plan.chats,{strict:true});
      jobs=plan.jobs;saveJobs();profiles=[plan.perfil,...profiles];currentProfileId=plan.perfil.id;saveProfiles();
    }catch(e){jobs=previousJobs;profiles=previousProfiles;currentProfileId=previousId;currentJobId=previousJobId;
      try{await persistChats(previousChats,{strict:true});saveJobs();saveProfiles();}catch(rollback){throw Error(e.message+'; restauración incompleta: '+rollback.message);}throw e;}
    for(const [key,pref] of Object.entries(plan.tokenPrefs))enginePrefs[key]={...enginePrefs[key],...pref,...mdvProfileTokenPrefs({[key]:enginePrefs[key]})[key]};
    saveEnginePrefs();mdvProfileOpenLinked(plan.perfil);renderProfilePanel();renderJobPanel();renderWsPanel();
    injectProfileHandshake(false);toast('Perfil importado y activado: '+plan.perfil.name);
  }catch(e){toast('Importar perfil: '+e.message,'err');}
}
async function wsRawWrite(rel, text, opts={}){
  if(typeof wsEnsureExternalAuthority==='function')await wsEnsureExternalAuthority('escribir '+rel,opts);
  const {dir, file} = await wsDirFor(rel, true);
  const fh = await dir.getFileHandle(file, {create:true});
  const w = await fh.createWritable();
  await w.write(text); /* string o Blob */
  await w.close();
}
async function writeProfileFiles(){
  const p = currentProfile();
  if(!p || !wsHandle) return;
  try{ await wsRawWrite('.mar_de_vidrio_estado.json', JSON.stringify({app:'mar-de-vidrio', kind:'perfil', perfil:p, exportado:new Date().toISOString()}, null, 2),{system:true}); }catch(_){}
}
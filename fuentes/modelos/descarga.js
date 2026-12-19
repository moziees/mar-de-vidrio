

/* ---------- Descarga automática de modelos de Ollama ---------- */
const OLLAMA_CATALOG = [
  {id:'qwen2.5:0.5b',    size:0.4, tags:'mínimo · para empezar'},
  {id:'llama3.2:1b',     size:1.3, tags:'meta · ligero'},
  {id:'qwen2.5:1.5b',    size:1.0, tags:'buen equilibrio'},
  {id:'gemma2:2b',       size:1.6, tags:'google · rápido'},
  {id:'qwen2.5:3b',      size:1.9, tags:'calidad media'},
  {id:'phi4:3.8b',       size:2.5, tags:'microsoft · muy competente'},
  {id:'llama3.1:8b',     size:4.7, tags:'meta · uso general'},
  {id:'qwen2.5:7b',      size:4.7, tags:'alibaba · muy bueno en español'},
  {id:'qwen2.5-coder:7b',size:4.7, tags:'programación'},
  {id:'mistral-small:24b',size:15.0, tags:'francés · potente'}
];
const OLLAMA_CATALOG_ALT = [
  {id:'huihui_ai/qwen2.5-abliterate:7b', size:4.7, tags:'abliterated · sin filtro'},
  {id:'huihui_ai/qwen3-abliterated:4b',   size:2.5, tags:'abliterated · sin filtro'},
  {id:'huihui_ai/gemma3-abliterated:4b',  size:2.5, tags:'abliterated · sin filtro'}
];
const pullState = {};
let pullCtrl = null;
function ollamaEngine(){ return LOCAL_ENGINES.find(e => e.id === 'ollama'); }
async function ollamaPull(name, onProgress, signal){
  const eng = ollamaEngine();
  const res = await fetch(eng.base + '/api/pull', {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({name, stream:true}), signal, cache:'no-store'
  });
  if(!res.ok){
    const t = await res.text().catch(()=>'');
    throw new Error('HTTP ' + res.status + (t ? ' · ' + t.slice(0,200) : ''));
  }
  if(!res.body || !res.body.getReader) throw new Error('Este motor no devuelve el progreso de la descarga');
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  while(true){
    const {done, value} = await reader.read();
    if(done) break;
    buf += dec.decode(value, {stream:true});
    let nl;
    while((nl = buf.indexOf('\n')) !== -1){
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if(!line) continue;
      let obj;
      try{ obj = JSON.parse(line); }catch(_){ continue; }
      if(obj.error) throw new Error(String(obj.error));
      if(onProgress) onProgress(obj);
    }
  }
}
async function pullModel(id){
  if(pullState[id]) return;
  const eng = ollamaEngine();
  const sc = localScan['ollama'];
  if(!sc || sc.status !== 'ok'){
    toast('Ollama no responde: arráncalo y vuelve a intentarlo');
    return;
  }
  pullState[id] = {pct:0, status:'iniciando'};
  const ctl = new AbortController();
  pullCtrl = ctl;
  renderEngineDetail();
  try{
    await ollamaPull(id, (o)=>{
      const st = pullState[id];
      if(!st) return;
      if(o.status && o.total){ st.pct = Math.round(100 * (o.completed||0) / o.total); st.status = o.status; }
      else if(o.status){ st.status = o.status; }
      renderEngineDetail();
    }, ctl.signal);
    delete pullState[id];
    toast('Modelo descargado: ' + id);
    await probeEngine(eng);
    rebuildLocalEntries();
    modalEngine = 'ollama';
    modalModel = id;
    renderEngineList(); renderEngineDetail();
    toast('Listo. Pulsa «Usar modelo».');
  }catch(e){
    delete pullState[id];
    if(e && e.name === 'AbortError') toast('Descarga cancelada');
    else toast('No se pudo descargar: ' + ((e && e.message) ? e.message : e));
  }finally{
    pullCtrl = null;
    if(!$('#engineModal').hidden){ renderEngineList(); renderEngineDetail(); }
  }
}
function cancelPull(){
  if(pullCtrl){ pullCtrl.abort(); pullCtrl = null; }
  for(const k in pullState) delete pullState[k];
  renderEngineDetail();
}
function renderOllamaCatalog(){
  const box = $('#ollamaCatalog');
  if(!box) return;
  const installed = new Set((((localScan['ollama']||{}).models)||[]).map(m=>m.id));
  const row = (m, alt)=>{
    const inst = installed.has(m.id);
    const st = pullState[m.id];
    const action = inst
      ? '<span class="badge-activo">instalado</span>'
      : (st ? `<button class="mini-btn pull-btn" onclick="cancelPull()" title="Cancelar">${st.pct}% ✕</button>`
            : `<button class="mini-btn" onclick="pullModel('${escA(m.id)}')">Bajar</button>`);
    const sub = st ? (st.status || 'descargando') + (st.pct ? ' · ' + st.pct + '%' : '') : m.size.toFixed(1) + ' GB · ' + m.tags;
    return `<div class="model-option pull-row${alt?' alt':''}" style="cursor:default">
      <span style="min-width:0;flex:1">
        <span class="mo-name">${esc(m.id)}</span>
        <span class="mo-sub">${esc(sub)}</span>
      </span>${action}
    </div>`;
  };
  const anyPull = Object.keys(pullState).length > 0;
  box.innerHTML =
    (anyPull ? '<div class="pull-note">Descargando… puedes seguir usando la app.</div>' : '') +
    OLLAMA_CATALOG.map(m=>row(m,false)).join('') +
    '<div class="pull-sub">Sin filtro</div>' +
    OLLAMA_CATALOG_ALT.map(m=>row(m,true)).join('');
}
function rebuildLocalEntries(){
  const auto = [];
  for(const eng of LOCAL_ENGINES){
    const sc = localScan[eng.id];
    if(!sc || sc.status!=='ok') continue;
    for(const lm of sc.models){
      auto.push({
        id:'local:'+eng.id+':'+lm.id, auto:true, group:'local', engine:eng.id,
        name:eng.name + ' · ' + lm.id, model:lm.id, size:lm.size,
        contextWindow:lm.contextWindow, maxTokens:lm.maxTokens,
        url: eng.type==='ollama' ? eng.base+'/api/chat' : eng.base+'/v1/chat/completions',
        type:eng.type, key:''
      });
    }
  }
  for(const lm of ((localScan['webllm'] || {}).models || [])){
    auto.push({
      id:'local:webllm:'+lm.id, auto:true, group:'local', engine:'webllm',
      name:'Navegador · ' + lm.id, model:lm.id, url:'', type:'webllm', key:''
    });
  }
  const known = new Map(models.map(model => [model.id, model]));
  const detected = new Set(auto.map(model => model.id));
  for (const model of auto) {
    const previous = known.get(model.id);
    known.set(model.id, {...model, ...previous, size:model.size, contextWindow:model.contextWindow??previous?.contextWindow, maxTokens:model.maxTokens??previous?.maxTokens, _st:'ok'});
  }
  models = Array.from(known.values(), model =>
    model.auto && !detected.has(model.id) ? {...model, _st:'fail'} : model);
  if(activeId && !models.some(m=>m.id===activeId)) activeId = '';
  /* Si hay un modelo local encendido, contesta ese; «Automático · gratis» queda para cuando no lo hay. */
  if((!activeId || activeId==='autofree') && auto.length){
    const useful = auto.filter(m => !m.size || m.size >= 300e6);
    const pool = useful.length ? useful : auto;
    const smallest = pool.slice().sort((a,b)=>(a.size||0)-(b.size||0))[0];
    activeId = smallest.id;
  }
  saveModels(); updateChip(); renderMesaSelect();
  if(typeof mdvRenderModelInventory==='function')mdvRenderModelInventory();
}
async function checkEngines(){
  toast('Comprobando motores locales…');
  if(typeof mdvModelFolder!=='undefined'&&mdvModelFolder)await mdvChooseModelFolder(true);
  await scanLocals();
  const ok = LOCAL_ENGINES.filter(e=>localScan[e.id]?.status==='ok');
  const total = ok.reduce((n,e)=>n+localScan[e.id].models.length,0);
  toast(ok.length ? ok.length+' motores activos · '+total+' modelos' : 'No hay servidores locales encendidos');
}
async function testEngine(id){
  const e = engineCatalog().find(x=>x.id===id);
  if(!e) return;
  if(e.group==='local'){
    if(e.type==='chrome'){ toast('Chrome IA no se puede probar desde aquí'); return; }
    await probeEngine(e);
    rebuildLocalEntries();
    renderEngineList(); renderEngineDetail();
    const sc = localScan[e.id];
    toast(e.name + ': ' + (sc.status==='ok' ? sc.models.length+' modelos' : 'no disponible'));
    return;
  }
  const m = e.entry || models.find(x=>(x.engine||x.id)===e.id);
  if(!m){ toast('Motor sin configuración'); return; }
  await testConnection(m);
  renderEngineList(); renderEngineDetail();
}
function updateChip(){
  const m = getActive();
  const hint = $('#menuModelHint');
  if(hint) hint.textContent = m ? m.name : 'Elige motor y modelo';
  const chip = $('#modelChip');
  if(!chip) return;
  chip.textContent = m ? m.name : 'Elige motor';
  chip.classList.toggle('empty', !m);
  chip.title = m ? 'Activo: ' + m.name + ' · pulsa para cambiar' : 'Elegir motor y modelo';
}

loadModels();
mdvAutoActivar(); // Si no hay motor activo, seleccionar cascada gratis

/* Mesa Redonda mejorada */
let mesaModels = []; // ids seleccionados
let mesaRound = 0;
let mesaHistory = []; // {role, content, modelName, round}
const MESA_KEY = 'mdv_mesa_models';
function saveMesaSel(){ try{ localStorage.setItem(MESA_KEY, JSON.stringify(mesaModels)); }catch(_){} }
function loadMesaSel(){
  try{
    const a = JSON.parse(localStorage.getItem(MESA_KEY) || '[]');
    if(Array.isArray(a)) mesaModels = a.filter(x => models.some(m => m.id === x));
  }catch(_){}
}

function renderMesaSelect(){
  const cont = $('#mesaSelect');
  if(!cont) return;
  const groupOrder = {local:0, free:1, online:2};
  const groupNames = {local:'LOCAL · TU PC', free:'GRATIS · SIN CLAVE', online:'CON CLAVE'};
  const sorted = models.slice().sort((a,b)=>
    ((groupOrder[a.group] ?? 3) - (groupOrder[b.group] ?? 3)) || String(a.name).localeCompare(String(b.name)));
  let lastGroup = '', html = '';
  for(const m of sorted){
    if(m.group !== lastGroup){
      lastGroup = m.group;
      html += `<div class="group-label" style="margin:8px 0 2px">${groupNames[m.group]||esc(m.group||'')}</div>`;
    }
    const sel = mesaModels.includes(m.id);
    html += `<label style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;cursor:pointer;background:${sel?'var(--bg-hover)':'transparent'}">
      <input type="checkbox" data-mid="${escA(m.id)}" ${sel?'checked':''} style="accent-color:var(--accent)">
      <span class="dot ${dotFor(m)}" style="width:8px;height:8px"></span>
      <span style="font-size:13px">${esc(m.name)}</span>
    </label>`;
  }
  cont.innerHTML = html;
  cont.querySelectorAll('input[type=checkbox]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.mid;
      if(cb.checked){ if(!mesaModels.includes(id)) mesaModels.push(id); }
      else mesaModels = mesaModels.filter(x => x !== id);
      saveMesaSel();
    });
  });
}
function startMesa(){
  mesaModels = mesaModels.filter(id => models.some(m => m.id === id));
  if(mesaModels.length < 2){ toast('Selecciona al menos 2 modelos'); renderMesaSelect(); return; }
  saveMesaSel();
  mesaRound = 0;
  mesaHistory = [];
  $('#mesaBar').style.display = 'flex';
  const btnS = $('#btnSintesis');
  if(btnS) btnS.style.display = 'block';
  const chips = $('#mesaActiveChips');
  chips.innerHTML = mesaModels.map(id => {
    const m = models.find(x => x.id === id);
    return m ? `<span class="mesa-chip sel">${esc(m.name)}</span>` : '';
  }).join('') + ` <span class="mesa-round-chip" id="mesaRoundChip">Ronda 0 · ${mesaModels.length} modelos · charla y trabajo conectados</span>`;
  closePanel();
  toast('Mesa Redonda activa · las IA comparten el chat y sus resultados.');
}
function clearMesa(){
  abortActiveChat();
  mesaModels = [];
  saveMesaSel();
  mesaRound = 0;
  mesaHistory = [];
  $('#mesaBar').style.display = 'none';
  const btnS = $('#btnSintesis');
  if(btnS) btnS.style.display = 'none';
  toast('Mesa Redonda desactivada');
}
async function runSynthesis(){
  if(J.agentRun?.finishRequested){delete J.agentRun.finishRequested;saveJobs();}
  if(chatBusy){ toast('Espera o detén la respuesta actual'); return; }
  if(mesaHistory.length < 2){ toast('Primero haz al menos una ronda de debate'); return; }
  // Usa el primer modelo de la mesa (o el activo) para sintetizar
  let m = models.find(x => x.id === mesaModels[0]) || getActive();
  if(!m){ toast('No hay modelo para sintetizar'); return; }
  const resumen = mesaHistory.map(h => `[${h.modelName} · R${h.round}]\n${h.content}`).join('\n\n---\n\n');
  const prompt = `Eres el moderador de una Mesa Redonda. Aquí tienes el debate completo:\n\n${resumen}\n\nHaz una síntesis clara y profesional: puntos de acuerdo, desacuerdos importantes y una recomendación final concreta.`;
  const th = appendThinking(m.name + ' · Síntesis');
  const ctl = new AbortController();
  activeAbort = ctl;
  setChatBusy(true);
  const epoch = chatEpoch;
  try{
    const candidatos=mesaModels.map(id=>models.find(m=>m.id===id)).filter(Boolean);
    const res=await mesaSintesis(candidatos,prompt,ctl.signal);m=res.m;const reply=res.txt;
    th.remove();
    if(epoch !== chatEpoch) return;
    const el = appendMsg('assistant', reply, {modelName: 'SÍNTESIS FINAL · ' + m.name});
    attachFileBlocks(el, reply, true);
    mdvHistoryAdd({role:'assistant', content:reply, modelName: 'Síntesis · ' + m.name});
    saveCurrentChat();
    toast('Síntesis lista');
  }catch(e){
    th.remove();
    if(e && e.name === 'AbortError') return;
    if(epoch !== chatEpoch) return;
    appendMsg('assistant', '[Error en síntesis] ' + humanError(e, m), {modelName: 'Síntesis'});
  }finally{

    if(activeAbort === ctl) activeAbort = null;
    setChatBusy(false);
  }
}

/* ===== Trabajo por turnos: contexto continuo de inicio a fin ===== */
function jobContextChars(){
  try{
    const m=typeof getActive==='function'?getActive():null;
    const ctx=typeof contextTokensOf==='function'?Number(contextTokensOf(m)||0):0;
    if(ctx>0) return Math.max(8000,Math.floor(ctx*4*0.35));
  }catch(_){}
  try{
    const mem=performance&&performance.memory;
    if(mem&&mem.jsHeapSizeLimit) return Math.max(8000,Math.floor(Math.min(mem.jsHeapSizeLimit*0.01,4*1024*1024)));
  }catch(_){}
  return 32000; // fallback de ventana de contexto, no límite de almacenamiento
}
const JOBS_KEY = 'mdv_jobs_v1';
const CUR_JOB_KEY = 'mdv_current_job';
const ENGINE_PREFS_KEY = 'mdv_engine_prefs';
let jobs = [];
let currentJobId = '';
let enginePrefs = {};

function loadEnginePrefs(){
  try{ const o = JSON.parse(localStorage.getItem(ENGINE_PREFS_KEY) || '{}'); enginePrefs = (o && typeof o === 'object') ? o : {}; }catch(_){ enginePrefs = {}; }
}
function saveEnginePrefs(){ try{ localStorage.setItem(ENGINE_PREFS_KEY, JSON.stringify(enginePrefs)); }catch(_){} }
// Preferencias por modelo: un modelo no hereda topes de otro que use el mismo motor.
// Se conserva la preferencia antigua por motor solo como compatibilidad de lectura.
function mdvEnginePrefsKey(m){
  if(!m)return '';
  const engine=String(m.engine||m.id||'');
  const model=String(m.model||m.name||'').trim();
  return model?engine+'::'+model:engine;
}
function mdvEnginePrefsFor(m){
  if(!m)return {};
  const engine=String(m.engine||m.id||'');
  const model=String(m.model||m.name||'').trim();
  // Un ajuste antiguo del motor no se aplica a todos sus modelos: eso capaba modelos distintos.
  return model ? (enginePrefs[mdvEnginePrefsKey(m)]||{}) : (enginePrefs[engine]||{});
}
function maxTokensOf(m){
  if(!m) return 8192;
  const p = mdvEnginePrefsFor(m);
  if(Number(p.maxTokens) > 0) return Math.max(1, Math.round(Number(p.maxTokens)));
  if(Number(m.maxTokens) > 0) return Math.max(1, Math.round(Number(m.maxTokens)));
  const ctx=contextTokensOf(m);
  if(ctx>0) return ctx; // capacidad anunciada; requestMaxTokens reserva el espacio real de entrada/salida
  return 0; // 0 = Mar de Vidrio no impone tope; decide el modelo/proveedor
}
function numCtxOf(m){
  if(!m) return 0;
  const p = mdvEnginePrefsFor(m);
  const n=Number(p?.numCtx);
  return Number.isFinite(n)&&n>0 ? Math.max(512, Math.round(n)) : 0;
}
const mdvLocalExpandedContexts=new Map();
const mdvLocalLearnedBudgets=new Map();
function mdvLocalWorkActive(m,msgs){
  return m?.type==='ollama'&&contextTokensOf(m)>0&&Array.isArray(msgs)&&msgs.some(x=>x.role==='system'&&String(x.content).startsWith('MODO TRABAJO AUTÓNOMO · objetivo'));
}
function mdvLocalWorkBudget(m){
  const ctx=contextTokensOf(m),wanted=maxTokensOf(m),reserve=wanted>0?Math.min(wanted,Math.max(1,Math.floor(ctx*.30))):Math.max(1,Math.floor(ctx*.15));
  const margin=Math.max(128,Math.ceil(ctx*.09));
  const estimate=Math.max(0,Math.floor((ctx-reserve-margin)*3.2));
  return Math.min(estimate,mdvLocalLearnedBudgets.get(mdvLocalContextKey(m)+'\n'+ctx+'\n'+maxTokensOf(m))??estimate);
}
function mdvLocalMessageChars(messages){return (messages||[]).reduce((n,x)=>n+String(x?.content||'').length+32,0);}
function mdvLocalContextError(error){
  return String(error?.message||error||'').match(/request\s*\(\s*(\d+)\s+tokens\s*\)\s*exceeds the available context size\s*\(\s*(\d+)\s+tokens\s*\)/i);
}
function mdvLocalContextMismatch(m,error){
  const match=m?.type==='ollama'&&mdvLocalContextError(error);
  if(match&&numCtxOf(m)>0&&Number(match[2])<numCtxOf(m)){
    const out=requestMaxTokens(m,[]);
    return Object.assign(Error('Ollama informa de '+match[2]+' tokens de contexto aunque Mar de Vidrio solicitó num_ctx='+numCtxOf(m)+(out>0?' y num_predict='+out:'')+'. Comprueba el contexto real del motor; no se ha cambiado de modelo ni perdido el chat. ('+error.message+')'),{code:'MDV_CONTEXT_CAPACITY'});
  }
  return null;
}
function mdvLearnLocalWorkBudget(m,error,chars){
  if(m?.type!=='ollama'||!(chars>0))return false;
  const match=String(error?.message||error||'').match(/request\s*\(\s*(\d+)\s+tokens\s*\)\s*exceeds the available context size\s*\(\s*(\d+)\s+tokens\s*\)/i);
  if(!match)return false;
  const input=Number(match[1]),actual=Number(match[2]);
  if(!(actual>0&&input>actual))return false;
  // Primero recuperar la ventana real del motor cuando el exceso viene de contexto de la app.
  // No agrandar RAM para alojar catálogos repetidos. Si la petición ya era pequeña,
  // se conserva la recuperación histórica por expansión del motor cuando proceda.
  const known=contextTokensOf(m);let discovered=false;
  if(!known){
    const nominal=(actual-Math.max(128,Math.ceil(actual*.09)))*3.2;
    if(chars<nominal)return false;
    mdvLocalExpandedContexts.set(mdvLocalContextKey(m),actual);discovered=true;
  }else if(!numCtxOf(m)&&actual<known){mdvLocalExpandedContexts.set(mdvLocalContextKey(m),actual);discovered=true;}
  const key=mdvLocalContextKey(m)+'\n'+contextTokensOf(m)+'\n'+maxTokensOf(m),previous=mdvLocalWorkBudget(m);
  const wanted=maxTokensOf(m),reserve=wanted>0?Math.min(wanted,Math.floor(actual*.30)):Math.floor(actual*.15);
  const next=Math.floor(chars*Math.max(0,actual-reserve-Math.ceil(actual*.12))/input);
  if(next>=previous||next<=0)return discovered;
  mdvLocalLearnedBudgets.set(key,next);return true;
}
function mdvLocalContextKey(m){return String(m.url||'')+'\n'+String(m.model||m.id||'');}
function mdvExpandLocalContext(m,error){
  if(m?.type!=='ollama'||numCtxOf(m)>0)return false;
  const match=String(error?.message||error||'').match(/request\s*\(\s*(\d+)\s+tokens\s*\)\s*exceeds the available context size\s*\(\s*(\d+)\s+tokens\s*\)/i);
  if(!match)return false;
  const input=Number(match[1]),actual=Number(match[2]);
  if(!Number.isSafeInteger(input)||!Number.isSafeInteger(actual)||input<=actual||actual<=0)return false;
  const key=mdvLocalContextKey(m),previous=Math.max(numCtxOf(m),mdvLocalExpandedContexts.get(key)||0);
  const wanted=maxTokensOf(m),next=2**Math.ceil(Math.log2(input+(wanted>0?Math.min(1024,wanted):512)));
  // If the engine ignores an already larger num_ctx, report its real error rather than looping.
  if(!Number.isSafeInteger(next)||next<=previous||next<=actual)return false;
  mdvLocalExpandedContexts.set(key,next);return true;
}
function mdvEffectiveLocalContext(m){return numCtxOf(m)||mdvLocalExpandedContexts.get(mdvLocalContextKey(m))||0;}
function contextTokensOf(m){
  if(!m) return 0;
  const manual=m.type==='ollama'?mdvEffectiveLocalContext(m):numCtxOf(m); if(manual) return manual;
  const candidates=[m.contextWindow,m.context_window,m.contextLength,m.context_length,m.maxContext,m.max_context_tokens,m.numCtx,m.num_ctx];
  for(const v of candidates){ const n=Math.round(Number(v)); if(Number.isFinite(n)&&n>=512) return n; }
  const id=String(m.model||m.name||'').toLowerCase();
  if((m.engine==='minimax'||m.id==='minimax') && /m3/.test(id)) return 1000000;
  return 0;
}
function setEngineMax(eid, v){
  if(!eid) return;
  const n = Math.round(Number(v));
  if(!n || n < 1){ if(enginePrefs[eid]) delete enginePrefs[eid].maxTokens; }
  else enginePrefs[eid] = Object.assign({}, enginePrefs[eid], {maxTokens: n});
  saveEnginePrefs();
}
function setEngineCtx(eid, v){
  if(!eid) return;
  let n = Math.round(Number(v));
    if(!n || n < 512){ if(enginePrefs[eid]) delete enginePrefs[eid].numCtx; }
  else enginePrefs[eid] = Object.assign({}, enginePrefs[eid], {numCtx: Math.max(512, n)});
  mdvLocalLearnedBudgets.clear();mdvLocalExpandedContexts.clear();
  saveEnginePrefs();
  toast(n ? 'Contexto (num_ctx): ' + n + ' tokens' : 'num_ctx: dejar el del modelo');
}
function mdvFinishReason(m, obj){
  const r = obj?.candidates?.[0]?.finishReason ?? obj?.choices?.[0]?.finish_reason ?? obj?.done_reason ?? obj?.doneReason ?? '';
  if(m&&r) m.__mdvFinishReason = String(r).toUpperCase();
  return m?.__mdvFinishReason || '';
}
function mdvCortePorTokens(m){ return /(?:MAX[_ -]?TOKENS?|LENGTH|TOKEN[_ -]?LIMIT)/i.test(String(m?.__mdvFinishReason || '')); }
function requestMaxTokens(m, messages){
  const wanted=maxTokensOf(m), ctx=contextTokensOf(m);
  if(!ctx) return wanted; // 0 = no imponer max_tokens/num_predict
  const chars=mdvLocalMessageChars(messages),inputEst=Math.ceil(chars/(m?.type==='ollama'?3.2:3.5));
  const margin=Math.max(128,Math.ceil(ctx*.09)),available=ctx-inputEst-margin;
  if(available<1) throw new Error('El contexto está lleno ('+ctx+' tokens). Reduce historial/contexto o aumenta num_ctx; no se enviará una petición que lo desborde.');
  if(wanted<=0) return Math.max(1,available); // capacidad conocida, sin tope artificial adicional
  return Math.max(1,Math.min(wanted,available));
}


function loadJobs(){
  try{ const a = JSON.parse(localStorage.getItem(JOBS_KEY) || '[]'); jobs = Array.isArray(a) ? a : []; }catch(_){ jobs = []; }
  currentJobId = localStorage.getItem(CUR_JOB_KEY) || '';
  if(currentJobId && !jobs.some(j => j.id === currentJobId)) currentJobId = '';
  try{const J=currentJob();if(J&&typeof mdvLongJobRestoreInto==='function')mdvLongJobRestoreInto(J);}catch(_){}
}
function casaClave(k){return ['mdv_chats_v1','mdv_profiles_v1','mdv_memoria_v1','mdv_red_chat_v1'].includes(k)}
function casaTexto(raw){
 if(!raw?.startsWith('MDVZ1:'))return raw;
 const bytes=Uint8Array.from(atob(raw.slice(6)),c=>c.charCodeAt(0));
 return new TextDecoder().decode(pako.inflate(bytes));
}
function casaEmpacar(json){
 if(json.length<2048)return json;
 const bytes=pako.deflate(new TextEncoder().encode(json),{level:1});let bin='';
 for(let i=0;i<bytes.length;i+=16384)bin+=String.fromCharCode(...bytes.subarray(i,i+16384));
 const nuevo='MDVZ1:'+btoa(bin);return nuevo.length<json.length?nuevo:json;
}
function casaClaves(){return [CHATS_KEY,PROF_KEY,MDV_MEM_KEY,JOBS_KEY,AUTO_QUEUE_KEY,PROF_CUR_KEY,CUR_JOB_KEY]}
async function casaCopia(){
 const info=document.getElementById('casaAviso');
 try{
 const values=Object.fromEntries(casaClaves().map(k=>[k,localStorage.getItem(k)]));
 // El índice de chats vive en localStorage; la copia explícita incluye los cuerpos completos desde IndexedDB/memoria.
 try{ if(typeof chatStoreHydrate==='function') await chatStoreHydrate(); values[CHATS_KEY]=casaEmpacar(JSON.stringify(loadChats())); }catch(_){ }
 for(const k of [CHATS_KEY,PROF_KEY,MDV_MEM_KEY,JOBS_KEY,AUTO_QUEUE_KEY])if(values[k]!==null)JSON.parse(casaTexto(values[k]));
 const blob=new Blob([JSON.stringify({formato:'mdv-casa-1',values})],{type:'application/json'});
 const nombre='casa-'+new Date().toISOString().replace(/:/g,'-')+'.json';
 if(wsHandle&&wsMode!=='read'){
 if(wsMode==='ask'&&!confirm('¿Guardar la copia de chats, perfiles, memoria y trabajos en '+wsName+'?'))return;
 await wsRawWrite('mdv_memoria/copias/'+nombre,blob,{confirmed:wsMode==='ask'});info.textContent='Guardada en mdv_memoria/copias/'+nombre;
 }else{downloadBlob(blob,nombre);info.textContent='Descarga iniciada: '+nombre}
 }catch(e){info.textContent=e.message}
}
async function casaRecuperar(input){
 const file=input.files[0];if(!file)return;input.value='';const info=document.getElementById('casaAviso');
 try{
 const data=JSON.parse(await file.text()),keys=casaClaves();
 if(data.formato!=='mdv-casa-1'||!data.values)throw Error('Formato de copia desconocido.');
 for(const k of keys){const v=data.values[k];if(v===null)continue;if(typeof v!=='string')throw Error('Dato ausente o inválido: '+k);
 if([CHATS_KEY,PROF_KEY,JOBS_KEY,MDV_MEM_KEY,AUTO_QUEUE_KEY].includes(k)){const o=JSON.parse(casaTexto(v));
 if(!(k===MDV_MEM_KEY?Array.isArray(o?.items):k===AUTO_QUEUE_KEY?Array.isArray(o?.queue):Array.isArray(o)))throw Error('Colección inválida: '+k)}}
 const prev=keys.map(k=>localStorage.getItem(k));
 const write=(k,v)=>v===null?localStorage.removeItem(k):localStorage.setItem(k,v);
 try{keys.forEach((k,i)=>{if((data.values[k]?.length||0)<=(prev[i]?.length||0))write(k,data.values[k])});keys.forEach((k,i)=>{if((data.values[k]?.length||0)>(prev[i]?.length||0))write(k,data.values[k])})}
 catch(err){keys.forEach(k=>localStorage.removeItem(k));keys.forEach((k,i)=>write(k,prev[i]));throw err}
 window.mdvRestaurandoCasa=true;location.reload();
 }catch(e){info.textContent=e.message}
}
function guardarColeccionLocal(clave,datos,nombre){
  try{const raw=JSON.stringify(datos);if(casaClave(clave)){const anterior=localStorage.getItem(clave);if(anterior?.startsWith('MDVZ1:'))casaTexto(anterior);localStorage.setItem(clave,casaEmpacar(raw))}else localStorage.setItem(clave,raw)}
  catch(e){toast('No se pudo guardar '+nombre+'. '+e.message,'err');throw e}
}
function saveJobs(){
  guardarColeccionLocal(JOBS_KEY,jobs,'el trabajo');
  try{ if(currentJobId) localStorage.setItem(CUR_JOB_KEY, currentJobId); else localStorage.removeItem(CUR_JOB_KEY); }catch(_){}
  try{ const J=currentJob(); if(J&&typeof mdvLongJobSchedule==='function') mdvLongJobSchedule(J,'estado de trabajo actualizado'); }catch(_){}
}
function currentJob(){ return jobAutoOn ? jobs.find(j=>j.id===currentJobId)||null : null; }
function jobActive(){ const j = currentJob(); return !!(j && j.status === 'activo'); }
function jobModelIdentity(m){
  if(!m) return {id:'',name:'',engine:'',model:''};
  return {id:String(m.id||''),name:String(m.name||m.model||m.id||'modelo'),engine:String(m.engine||''),model:String(m.model||'')};
}
function jobLog(J, kind, text, who, meta){
  if(!J) return;
  if(!Array.isArray(J.log)) J.log = [];
  J.log.push({t: Date.now(), turn: J.turns || 0, kind: String(kind || 'nota'), text: String(text || ''), who: String(who || ''), ...(meta&&typeof meta==='object'?{meta}: {})});
  /* La traza pertenece al trabajo, no al modelo. Conservarla completa; la UI pagina solo una ventana. */
}
function jobRegisterModel(J,m,reason='turno'){
  if(!J||!m)return null;
  const now=Date.now(), info=jobModelIdentity(m);
  if(!Array.isArray(J.modelHistory))J.modelHistory=[];
  const prev=J.modelHistory[J.modelHistory.length-1];
  if(!prev || prev.id!==info.id || prev.model!==info.model){
    J.modelHistory.push({...info,fromTurn:J.turns||0,at:now,reason});
    if(J.modelHistory.length>100)J.modelHistory=J.modelHistory.slice(-100);
  }
  J.lastModel=info.name;
  J.lastModelIdentity=info;
  return info;
}
function jobHandoffPacket(J){
  if(!J)return null;
  const pending=(J.plan||[]).map((p,i)=>({n:i+1,text:p.text,st:p.st||'pendiente'})).filter(x=>x.st!=='hecho');
  return {version:1,jobId:J.id||'',goal:J.goal||'',originalGoal:J.originalGoal||J.goal||'',workingGoal:J.workingGoal||J.goal||'',turn:J.turns||0,summary:J.summary||'',pending:pending.slice(0,20),files:(J.files||[]).slice(-20),recent:(J.log||[]).slice(-12).map(x=>({kind:x.kind,text:x.text,who:x.who,turn:x.turn})),lastModel:J.lastModelIdentity||null,at:Date.now()};
}
function jobTouchFile(rel){
  const J = currentJob();
  if(!J || !rel) return;
  if(!Array.isArray(J.files)) J.files = [];
  const r = String(rel);
  J.files = J.files.filter(f => f !== r);
  J.files.push(r);
  jobLog(J, 'archivo', r, 'app');
  saveJobs();
}

function newJob(){
  const goal = prompt('¿Cuál es el objetivo del trabajo?\n\nEjemplo: «Crear una web de recetas con 5 páginas y su CSS»');
  if(goal === null) return;
  const g = goal.trim();
  if(!g){ toast('Escribe un objetivo para el trabajo'); return; }
  newChat();
  if(!currentChatId) currentChatId = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const J = {
    id: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    goal: g, originalGoal:g, workingGoal:g, plan: [], planApproved:false, planApprovedSignature:'', planApprovedAt:0, log: [], digest: [], summary: '', files: [],
    turns: 0, status: 'activo', chatId: currentChatId, digestedUpTo: 0,
    lastModel: '', lastModelIdentity:null, modelHistory:[], createdAt: Date.now(), updatedAt: Date.now()
  };
  jobs.unshift(J);

  currentJobId = J.id;
  jobLog(J, 'inicio', 'Trabajo creado: ' + J.goal, 'app');
  saveJobs();
  try{ localStorage.setItem(CUR_CHAT_KEY, currentChatId); }catch(_){}
  renderJobPanel(); renderWsPanel(); openPanel('trabajo');
  toast('Trabajo creado. Escribe el primer mensaje o pulsa «Continuar turno».');
}
function openJob(id, quiet){
  const J = jobs.find(j => j.id === id);
  if(!J) return;
  if(J.chatId && loadChats().some(x => x.id === J.chatId) && currentChatId !== J.chatId) openChat(J.chatId, true);
  // openChat puede seleccionar otro trabajo asociado: la selección explícita prevalece.
  currentJobId = id; saveJobs();
  renderJobPanel(); renderWsPanel();
  if(!quiet) toast('Trabajo abierto: ' + J.goal.slice(0, 50));
}
async function runJobTurn(kind){
  const J = currentJob();
  if(!J){ toast('No hay trabajo activo'); return {ok:false}; }
  if(J.status !== 'activo'){ toast('El trabajo no está activo. Reábrelo para continuar.'); return {ok:false}; }
  if(chatBusy){ toast('Espera o detén la respuesta actual'); return {ok:false, busy:true}; }
  const m=getActive();
  if(typeof mesaJobReviewers==='function' && mesaJobReviewers(m).length){ return await runJobMesaTurn(kind); }
  if(!m){ toast('No hay modelo activo. Elige uno en Motores y modelos.'); return {ok:false}; }
  const lecturaPendiente=mdvLeerLecturasTarea();
  const lecturas=(lecturaPendiente?.pendiente || lecturaPendiente?.pasos?.length) && wsHandle && wsName===lecturaPendiente.carpeta ? lecturaPendiente : null;
  ensureJobDigest(J);
  if(kind!=='retry'){
  J.turns = (J.turns || 0) + 1;
  const oldModel=J.lastModelIdentity||null;
  const activeInfo=jobRegisterModel(J,m,kind==='handoff'?'relevo':'turno');
  J.updatedAt = Date.now();
  const changed=!!(oldModel && (oldModel.id!==activeInfo.id || oldModel.model!==activeInfo.model));
  const label = (kind === 'handoff' || changed) ? '[Relevo a ' + activeInfo.name + ']' : '[Continuar trabajo]';
  mdvHistoryAdd({role:'user', content: label,interno:kind!=='handoff'&&!changed});
  if(kind==='handoff'||changed)appendMsg('user', (kind === 'handoff' || changed) ? '(Relevo al modelo activo: ' + activeInfo.name + ' · conserva el estado de la tarea)' : '(Continuar trabajo · turno ' + J.turns + ')');
  if(kind==='handoff' || changed) jobLog(J,'relevo',(oldModel?.name?oldModel.name+' → ':'')+activeInfo.name,activeInfo.name,{from:oldModel,to:activeInfo});
  else jobLog(J, 'turno', 'Continúa ' + activeInfo.name, activeInfo.name);
  saveJobs(); saveCurrentChat();
  }
  if(lecturas){
    // El mensaje interno de Auto no constituye una nueva tarea del usuario.
    lecturas.pregunta=mdvPreguntaLectura();
    guardarLecturasAgente(lecturas);
  }
  const ctl = new AbortController();
  activeAbort = ctl; setChatBusy(true);
  const epoch = chatEpoch;
  let ultimo = null;
  try{
    if(ctl.signal.aborted) return {ok:false, aborted:true};
    let res=null;
    try{ res = await runAssistant(m, epoch, {webPrefetched:false, sources:[], signal:ctl.signal, quietError:true, lecturas}); }
    catch(e){ ultimo=e; }
    if(res && res.ok) return res;
    if(res && res.aborted) return {ok:false, aborted:true};
    if(res && res.error) ultimo=res.error;
    if(epoch !== chatEpoch) return {ok:false, aborted:true};
  }finally{
    if(activeAbort === ctl) activeAbort = null;
    setChatBusy(false);
  }
  jobLog(J, 'fallo', 'Sin respuesta del modelo; trabajo intacto. ' + String(ultimo?.message || ultimo || '').slice(0,240), 'Auto');
  saveJobs(); renderJobPanel();
  if(!jobAutoOn)appendMsg('assistant', '**Trabajo en pausa** · el modelo no respondió. No se ha perdido nada: el supervisor conserva el estado y puedes reanudarlo o cambiar de estrategia.', {modelName:'Trabajo'});
  saveCurrentChat();
  writeJobCheckpoint(J);
  return {ok:false, error:ultimo};
}
function continueJob(){ runJobTurn('continue'); }
function handoffJob(){ runJobTurn('handoff'); }
let jobAutoOn = false, jobAutoTimer = null, jobAutoId = '';
let jobAutoQueue = [], jobAutoPos = 0, jobAutoPaused = false, jobAutoCopies = false;
const AUTO_QUEUE_KEY = 'mdv_auto_queue';
const AUTO_SESSION='mdv_auto_single_93';
let autoFailures=0, autoGeneration=0, autoExpected=null;
function rememberAuto(){
 try{if(jobAutoOn && autoExpected)sessionStorage.setItem(AUTO_SESSION,JSON.stringify({id:jobAutoId,...autoExpected}));
 else sessionStorage.removeItem(AUTO_SESSION)}catch(_){}
}
function soloModelKey(m){return m?JSON.stringify([m.id,m.model||'']):''}
function retryAuto(ms,message){
 const g=autoGeneration;
 if(message){const b=document.getElementById('jobAutoBtn');if(b)b.textContent='Pausar Auto · '+message}
 clearTimeout(jobAutoTimer);
 jobAutoTimer=setTimeout(()=>{if(jobAutoOn&&g===autoGeneration)jobAutoStep()},ms);
}
// Solo se recupera una ejecución que estaba activa en ESTA pestaña.
// Una pausa voluntaria elimina AUTO_SESSION y no puede disparar la recuperación.
let autoRestoreTimer=null;
function autoRestoreSingle(){
 clearTimeout(autoRestoreTimer);autoRestoreTimer=null;
 let saved;try{saved=JSON.parse(sessionStorage.getItem(AUTO_SESSION)||'null')}catch(_){}
 if(!saved||jobAutoOn||!jobAutoPaused||saved.id!==jobAutoId||!jobAutoResumePoint())return;
 const waitingModel=!getActive();
 // No trabajar por error en otra carpeta mientras se recupera el Workspace original.
 const waitingFolder=!!saved.folder&&(!wsHandle||wsHandle.name!==saved.folder);
 if(waitingModel||waitingFolder||chatBusy){
   const b=document.getElementById('jobAutoBtn');
   if(b)b.textContent='Auto · recuperando '+(waitingFolder?'carpeta original':waitingModel?'modelo':'turno anterior');
   autoRestoreTimer=setTimeout(autoRestoreSingle,2500);return;
 }
 if(jobAutoResumePoint()?.J.agentRun?.finishRequested){pauseJobAuto('Entrega conservada; reanudación manual disponible');return;}
 autoExpected=saved;resumeJobAuto();
}

function saveAutoQueue(){
  rememberAuto();
  try{
    if((jobAutoOn || jobAutoPaused) && jobAutoQueue.length){
      localStorage.setItem(AUTO_QUEUE_KEY, JSON.stringify({queue:jobAutoQueue, pos:jobAutoPos, paused:jobAutoPaused, id:jobAutoId}));
    }else{
      localStorage.removeItem(AUTO_QUEUE_KEY);
    }
  }catch(_){}
}
function loadAutoQueue(){
  try{
    const o = JSON.parse(localStorage.getItem(AUTO_QUEUE_KEY) || 'null');
    if(!o || !Array.isArray(o.queue) || !o.queue.length) return;
    const valid = o.queue.filter(id => jobs.some(j => j.id === id));
    if(!valid.length){ localStorage.removeItem(AUTO_QUEUE_KEY); return; }
    jobAutoQueue = valid;
    jobAutoPos = Math.min(Math.max(+o.pos || 0, 0), valid.length - 1);
    jobAutoId = o.id || '';
    if(!jobAutoResumePoint()){
      jobAutoQueue = []; jobAutoPos = 0; jobAutoId = '';
      localStorage.removeItem(AUTO_QUEUE_KEY);
      return;
    }
    jobAutoPaused = true;
  }catch(_){}
}
function jobProjectDir(J){
  if(J.dir) return J.dir;
  const base = String(J.goal || 'trabajo').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 32).toLowerCase() || 'trabajo';
  J.dir = 'proyectos/' + base + '_' + String(J.id).slice(-6) + '/';
  return J.dir;
}
function jobStateSnapshot(J){
  return {
    app:'mar-de-vidrio', kind:'trabajo-estado', version:1,
    exportedAt:new Date().toISOString(),
    job:J.juegoForja ? {...J,juegoPortatil:vgLeerJuegos().find(g=>g.id===J.juegoForja.id)||J.juegoPortatil} : J,
    auto:{queue:jobAutoQueue.slice(), pos:jobAutoPos, on:jobAutoOn, paused:jobAutoPaused}
  };
}
async function writeJobCheckpoint(J){
  if(!J || !wsHandle || wsMode === 'read' || !jobAutoCopies) return false;
  try{
    await wsRawWrite(jobProjectDir(J) + 'estado.json', JSON.stringify(jobStateSnapshot(J), null, 2),{confirmed:wsMode==='ask'&&jobAutoCopies});
    return true;
  }catch(_){ return false; }
}
async function writeJobSummary(J){
  if(!J || !wsHandle || wsMode === 'read' || !jobAutoCopies) return false;
  try{
    const L = ['# ' + J.goal, '', 'Estado: ' + J.status + ' · turnos: ' + (J.turns || 0) + ' · actualizado: ' + new Date().toLocaleString('es-ES'), '', '## Plan'];
    (J.plan || []).forEach((p, i) => L.push((i + 1) + '. [' + (p.st === 'hecho' ? 'x' : p.st === 'curso' ? '…' : ' ') + '] ' + p.text));
    if(J.summary) L.push('', '## Resumen acumulado', J.summary);
    await wsRawWrite(jobProjectDir(J) + 'resumen.md', L.join('\n'),{confirmed:wsMode==='ask'&&jobAutoCopies});
    return true;
  }catch(_){ return false; }
}
function jobCanCopyFiles(){ return !!wsHandle && wsMode !== 'read'; }
function jobAutoPrepareCopies(){
  jobAutoCopies = false;
  if(!jobCanCopyFiles()) return;
  let pedido = null;
  try{ pedido = wsHandle.requestPermission({mode:'readwrite'}); }catch(_){ return; }
  Promise.resolve(pedido).then(async perm => {
    if(perm !== 'granted') return;
    if(wsMode === 'ask' && !confirm('Auto creará una carpeta de proyecto y una copia de estado por cada trabajo de la tanda en «' + wsName + '».\n\n¿Continuar?')){
      toast('Auto seguirá sin copias en disco');
      return;
    }
    jobAutoCopies = true;
    let ok = 0;
    for(const id of jobAutoQueue){
      const J = jobs.find(j => j.id === id);
      if(J && await writeJobCheckpoint(J)) ok++;
    }
    if(!ok){
      jobAutoCopies = false;
      toast('No se pudieron crear las copias en disco; el estado sigue guardado en el navegador');
    }
  }).catch(()=>{});
}
function jobAutoDone(J){
  if(!J || J.status !== 'activo') return true;
  if(J.chatId===currentChatId && mdvLeerLecturasTarea()?.pendiente) return false;
  if(J.agentRun && (J.agentRun.testNeeded || !J.agentRun.verified || Object.keys(J.agentRun.unresolved||{}).length || J.agentRun.pendingExecutable?.length)) return false;
  return !!(J.plan && J.plan.length && J.plan.every(p => p.st === 'hecho'));
}
function stopJobAuto(msg){
  clearTimeout(autoRestoreTimer);autoRestoreTimer=null;
  autoGeneration++;
  jobAutoOn = false; jobAutoId = '';
  jobAutoPaused = false;
  jobAutoQueue = []; jobAutoPos = 0;
  if(jobAutoTimer){ clearTimeout(jobAutoTimer); jobAutoTimer = null; }
  saveAutoQueue();
  renderJobPanel();
  if(msg) toast(msg);
}
/* Un trabajo no se para porque la entrega aún no esté verificada: se le devuelve al modelo qué falta y sigue.
   Solo tras 5 intentos seguidos sin lograr verificarla se deja en pausa, con todo conservado. */
function mdvAutoSeguirVerificando(J){
  if(!J||!J.agentRun)return false;
  J._verifTries=(J._verifTries||0)+1;
  if(J._verifTries>5)return false;
  J.agentRun.finishRequested=false;J.agentRun.verified=false;
  J._autoStrategyHint='Tu entrega aún no está verificada: ejecuta las pruebas que faltan o corrige lo que falle y vuelve a cerrar con TERMINADO. No repitas lo ya comprobado.';
  jobLog(J,'estrategia','Entrega sin verificar: Auto sigue en lugar de parar (intento '+J._verifTries+' de 5).','Auto');
  saveJobs();return true;
}
function pauseJobAuto(msg){
  clearTimeout(autoRestoreTimer);autoRestoreTimer=null;
  autoGeneration++;
  jobAutoOn = false;
  jobAutoPaused = jobAutoQueue.length > 0;
  if(jobAutoTimer){ clearTimeout(jobAutoTimer); jobAutoTimer = null; }
  saveAutoQueue();
  renderJobPanel();
  if(msg) toast(msg);
}
function jobAutoResumePoint(){
  for(let i = jobAutoPos; i < jobAutoQueue.length; i++){
    const J = jobs.find(j => j.id === jobAutoQueue[i]);
    if(J && J.status === 'activo') return {i, J};
  }
  return null;
}
function resumeJobAuto(){
  const r = jobAutoResumePoint();
  if(!r){
    jobAutoPaused = false; jobAutoQueue = []; jobAutoPos = 0;
    renderJobPanel(); toast('La tanda en pausa ya no tiene trabajos activos');
    return;
  }
  if(r.J.agentRun?.finishRequested){delete r.J.agentRun.finishRequested;saveJobs();}
  jobAutoPos = r.i;
  if(currentJobId !== r.J.id){ openJob(r.J.id, true); currentJobId = r.J.id; saveJobs(); }
  jobAutoId = r.J.id;
  jobAutoOn = true; jobAutoPaused = false;
  saveAutoQueue();
  jobAutoPrepareCopies();
  renderJobPanel();
  toast('Auto reanudado · trabajo ' + (jobAutoPos + 1) + ' de ' + jobAutoQueue.length);
  jobAutoStep();
}
function autoCompleteJob(J){
  if(!J || J.status !== 'activo') return false;
  if(!jobAutoDone(J)) return false;
  J.status = 'completado'; J.updatedAt = Date.now();
  if(typeof wsControlGrantExpireForJob==='function')wsControlGrantExpireForJob(J.id);
  jobLog(J, 'estado', 'Trabajo completado por Auto (plan al 100 %)', 'app');
  saveJobs(); renderJobPanel();
  writeJobCheckpoint(J); writeJobSummary(J);
  return true;
}
function jobAutoNext(){
  for(let i = jobAutoPos + 1; i < jobAutoQueue.length; i++){
    const J = jobs.find(j => j.id === jobAutoQueue[i]);
    if(!J || J.status !== 'activo') continue;
    jobAutoPos = i; J._autoTurns = 0;
    openJob(J.id, true);
    currentJobId = J.id; saveJobs();
    jobAutoId = J.id;
    saveAutoQueue();
    renderJobPanel();
    writeJobCheckpoint(J);
    toast('Auto: sigo con «' + J.goal.slice(0, 50) + '»');
    return true;
  }
  return false;
}
function jobAutoStopMessage(){
  const activos = jobs.filter(j => j.status === 'activo');
  const fuera = activos.filter(j => jobAutoQueue.indexOf(j.id) < 0).length;
  if(fuera) return 'Auto: tanda terminada; quedan ' + fuera + ' trabajos activos fuera de la tanda. Ábrelos y pulsa Auto para retomarlos';
  if(activos.length) return 'Auto: tanda terminada; ' + activos.length + ' trabajo(s) siguen activos sin completar. Ábrelos y pulsa Auto para retomarlos';
  return 'Auto: todos los trabajos activos completados';
}
function mdvStartAutonomousJob(goal){
  if(jobAutoOn){pauseJobAuto('Trabajo anterior conservado en pausa');}
  const J={id:'j'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),goal,originalGoal:goal,workingGoal:goal,plan:[{text:goal,st:'pendiente'}],log:[],digest:[],summary:'',files:[],turns:0,status:'activo',chatId:currentChatId,digestedUpTo:0,modelHistory:[],createdAt:Date.now(),updatedAt:Date.now(),agentRun:{receipts:[],unresolved:{},reviewPending:false,verified:false}};
  if(typeof mdvPlanNumerado==='function')J.plan=mdvPlanNumerado(goal)||J.plan;
  if(typeof mdvResumenProyecto==='function')J.contextoAnterior=mdvResumenProyecto();
  jobs.unshift(J);currentJobId=J.id;
  jobLog(J,'inicio','Trabajo autónomo iniciado desde el chat','app');saveJobs();
  jobAutoPaused=false;autoGeneration++;autoFailures=0;autoExpected={mode:'adaptive',lastModel:'',folder:wsHandle?.name||''};
  jobAutoOn=true;jobAutoId=J.id;jobAutoQueue=[J.id];jobAutoPos=0;
  saveAutoQueue();renderJobPanel();renderWsPanel();
  toast('Trabajo autónomo activo · puedes detenerlo desde el chat');
  retryAuto(0);
}
// Reanudar desde el chat conserva el objetivo, el plan, los recibos y el turno.
// No crea una tarea nueva ni incorpora a la cola otros trabajos sin pedirlo.
function mdvResumeChatJob(J){
  if(!J||J.status!=='activo'||J.id!==currentJobId)return false;
  if(jobAutoOn&&jobAutoId===J.id)return true;
  if(J.agentRun?.finishRequested){delete J.agentRun.finishRequested;saveJobs();}
  const same=jobAutoId===J.id;
  const expected=same&&autoExpected?autoExpected:{mode:'adaptive',lastModel:'',folder:wsHandle?.name||''};
  if(jobAutoOn)pauseJobAuto('Trabajo anterior conservado en pausa');
  if(!same||jobAutoQueue[jobAutoPos]!==J.id){jobAutoQueue=[J.id];jobAutoPos=0;}
  autoGeneration++;autoFailures=0;autoExpected=expected;
  jobAutoOn=true;jobAutoPaused=false;jobAutoId=J.id;
  saveAutoQueue();renderJobPanel();renderWsPanel();retryAuto(0);
  return true;
}
function toggleJobAuto(){
  if(jobAutoOn){ pauseJobAuto('Auto en pausa. Pulsa «Reanudar Auto» para continuar donde lo dejó'); return; }
  if(jobAutoPaused && jobAutoResumePoint() && (currentJobId === jobAutoId || jobAutoQueue.indexOf(currentJobId) >= jobAutoPos)){
    if(!getActive()){ toast('Elige un modelo activo para reanudar Auto'); return; }
    autoFailures=0;autoExpected={mode:'adaptive',lastModel:'',folder:wsHandle?.name||''};resumeJobAuto();
    return;
  }
  const J = currentJob();
  if(!J || J.status !== 'activo'){ toast('Abre un trabajo activo para usar Auto'); return; }
  if(!getActive()){ toast('Elige un modelo activo para usar Auto'); return; }
  jobAutoPaused = false;
  autoGeneration++;autoFailures=0;autoExpected={mode:'adaptive',lastModel:'',folder:wsHandle?.name||''};
  jobAutoOn = true; jobAutoId = J.id; J._autoTurns = 0;
  jobAutoQueue = [J.id].concat(jobs.filter(j => j.id !== J.id && j.status === 'activo')
    .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)).map(j => j.id));
  jobAutoPos = 0;
  saveAutoQueue();
  jobAutoPrepareCopies();
  renderJobPanel();
  toast('Auto activo: ' + (jobAutoQueue.length > 1 ? 'este trabajo y ' + (jobAutoQueue.length - 1) + ' más, en orden' : 'turnos del trabajo actual'));
  jobAutoStep();
}
function autoRepeat(J,reply){
  if(typeof mdvSupervisorObserve!=='function') return false;
  const p=mdvSupervisorObserve(J); J._autoProgress=p; return !p.advanced;
}
function autoErrorPolicy(error){
  const message=String(error?.message||error||'');
  const status=Number(error?.status)||Number(message.match(/HTTP (\d{3})/i)?.[1]);
  if(['MDV_PERMISSION','MDV_CONTEXT_CAPACITY'].includes(error?.code))return 'atención';
  if([400,401,402,403,404].includes(status)||/insufficient[_ ]quota|insufficient (credits|balance)|billing_hard_limit|credit balance is too low/i.test(message))return 'atención';
  return 'reintentar';
}
async function jobAutoStep(){
  if(!jobAutoOn) return;
  if(currentJobId !== jobAutoId){ retryAuto(1200,'trabajo Auto sigue conservado mientras revisas otro'); return; }
  const generation=autoGeneration;
  let modelLabel='';
  const active=getActive();
  if(!active){retryAuto(5000,'esperando cualquier modelo disponible');return;}
  modelLabel=active.name||active.model||active.id||soloModelKey(active);
  autoExpected=autoExpected||{mode:'adaptive',lastModel:'',folder:''};
  if(autoExpected.lastModel&&autoExpected.lastModel!==modelLabel){jobLog(currentJob(),'relevo','Auto continúa con '+modelLabel+' (antes '+autoExpected.lastModel+').','Auto');}
  autoExpected.lastModel=modelLabel;autoExpected.mode='adaptive';
  const actualFolder=wsHandle?.name||'';
  if(autoExpected.folder&&actualFolder!==autoExpected.folder){
    if(autoExpected.waitingFolder!==actualFolder){autoExpected.waitingFolder=actualFolder;jobLog(currentJob(),'entorno','Carpeta temporalmente distinta; Auto conserva el encargo en '+autoExpected.folder+'.','Auto');saveAutoQueue();}
    retryAuto(2500,'esperando carpeta original: '+autoExpected.folder);return;
  }
  if(autoExpected.waitingFolder!==undefined){delete autoExpected.waitingFolder;saveAutoQueue();}
  if(!autoExpected.folder&&actualFolder){autoExpected.folder=actualFolder;saveAutoQueue();}
  // Durante la sesión, comprobar también la identidad de la carpeta, no solo su nombre.
  if(wsHandle&&autoExpected.folder){
    const root=wsHandle, expected=autoExpected;
    if(!expected._root)Object.defineProperty(expected,'_root',{value:root,writable:true,configurable:true,enumerable:false});
    else if(root!==expected._root){
      let same=false;try{same=typeof expected._root.isSameEntry==='function'&&await expected._root.isSameEntry(root);}catch(_){}
      if(!jobAutoOn||generation!==autoGeneration)return;
      if(!same||wsHandle!==root){retryAuto(2500,'esperando identidad de carpeta original');return;}
      expected._root=root;
    }
  }
  let J = currentJob();
  if(!J){ stopJobAuto(); return; }
  if(J.agentRun?.finishRequested){
    if(jobAutoDone(J)){
      autoCompleteJob(J);
      if(jobAutoNext()){retryAuto(0);return;}
      stopJobAuto('Trabajo completado');
      if(typeof mdvDespacharCola==='function'&&J.chatId===currentChatId)await mdvDespacharCola();
    }
    else if(mdvAutoSeguirVerificando(J))retryAuto(800,'verificando la entrega');
    else pauseJobAuto('Entrega pendiente de verificación; trabajo conservado');
    return;
  }
  if(J.status==='activo'&&!J.agentRun){
    J.agentRun={receipts:[],unresolved:{},reviewPending:false,verified:false};saveJobs();
  }
  if(jobAutoDone(J)){
    autoCompleteJob(J);
    if(!jobAutoNext()){
      stopJobAuto(jobAutoStopMessage());
      if(J.status==='completado'&&typeof mdvDespacharCola==='function'&&J.chatId===currentChatId)await mdvDespacharCola();
      return;
    }
    // Volver a validar el modelo, la carpeta y el chat del siguiente proyecto.
    if(jobAutoOn&&generation===autoGeneration)retryAuto(0);
    return;
  }
  if(!J) return;
  if(chatBusy){ jobAutoTimer = setTimeout(jobAutoStep, 1500); return; }
  J._autoTurns = (J._autoTurns || 0) + 1;
  renderJobPanel();
  let res;
  try{res=await runJobTurn(autoFailures?'retry':'continue')}catch(error){res={ok:false,error}}
  if(!jobAutoOn||generation!==autoGeneration)return;
  if(J.agentRun?.finishRequested){
    if(jobAutoDone(J)){
      autoCompleteJob(J);
      if(jobAutoNext()){retryAuto(0);return;}
      stopJobAuto('Trabajo completado');
      if(typeof mdvDespacharCola==='function'&&J.chatId===currentChatId)await mdvDespacharCola();
    }
    else if(mdvAutoSeguirVerificando(J))retryAuto(800,'verificando la entrega');
    else pauseJobAuto('Entrega pendiente de verificación; trabajo conservado');
    return;
  }
  if(res?.busy){retryAuto(1500);return}
  if(!res?.ok){
    if(res?.aborted){pauseJobAuto('Auto detenido');return}
    const error=res?.error,reason=String(error?.message||error||'');
    if(error?.code==='MDV_STALLED'){
      const run=J.agentRun||{};
      const pending=(J.plan||[]).filter(p=>p.st!=='hecho');
      const progressData=JSON.stringify([J.workingGoal||J.goal,pending.map(p=>p.text),run.pendingExecutable,
        Object.keys(run.unresolved||{}),Object.entries(run.fileProofs||{}),
        [...new Set((run.receipts||[]).filter(r=>r.ok&&!r.skipped&&r.path!=='catalogo').map(r=>r.kind+':'+r.path))]]);
      const progress=typeof mdvHashText==="function"?mdvHashText(progressData):progressData;
      const old=J._mdvRecovery;
      const state=old?.progress===progress?old:{progress,operations:[],revisited:[]};
      const id=error.operation||error.kind||'sin-identificar';
      const repeated=state.operations.includes(id);
      const exhausted=repeated&&state.revisited.includes(id);
      if(!repeated)state.operations.push(id);
      else if(!exhausted)state.revisited.push(id);
      J._mdvRecovery=state;
      const next=pending[0]?.text||J.workingGoal||J.goal||'verificar la entrega';
      const strategy=repeated?'Divide el paso. Comprueba primero una dependencia o una prueba pendiente.':'Usa directamente los archivos y recibos del proyecto, sin repetir la operación fallida.';
      J._autoStrategyHint=strategy+' Pendiente: '+String(next).slice(0,320);
      jobLog(J,'estrategia',J._autoStrategyHint,'Auto');
      saveJobs();await writeJobCheckpoint(J);
      if(!jobAutoOn||generation!==autoGeneration)return;
      if(currentJobId!==J.id){retryAuto(1200,'esperando el proyecto original');return;}
      if(exhausted){
        delete J._mdvRecovery;
        saveJobs();
        // No se para: se cambia de enfoque de raíz y se sigue, con espera creciente (hasta 2 min) para no gastar en vano.
        J._stallRounds=(J._stallRounds||0)+1;
        J._autoStrategyHint='Llevas varios ciclos sin avanzar en la misma operación. Cambia de enfoque de raíz: divide el objetivo, usa otra herramienta o comprueba otra dependencia; si algo te bloquea de verdad, dilo y termina con lo conseguido. Pendiente: '+String(next).slice(0,200);
        jobLog(J,'estrategia','Misma operación sin avances: Auto cambia de enfoque y sigue (ronda '+J._stallRounds+').','Auto');
        saveJobs();
        retryAuto(Math.min(120000,8000*J._stallRounds),'cambiando de enfoque');
      }else retryAuto(800,'continuando el paso pendiente');
      return;
    }
    if(!['MDV_PERMISSION','MDV_WORKSPACE_WAIT'].includes(error?.code)&&globalThis.MDVSERTime){globalThis.MDVSERTime.observeJob(J,{kind:'proveedor',ok:false,code:error?.code});saveJobs();}
    if(error?.code==='MDV_WORKSPACE_WAIT'){retryAuto(2500,'esperando carpeta original');return;}
    if(autoErrorPolicy(error)==='atención'){jobLog(J,'pausa','El proveedor requiere atención: '+reason,'Auto');saveJobs();pauseJobAuto('Auto en pausa: '+reason);return}
    autoFailures++; // El siguiente ciclo es un reintento, no otro turno ficticio del usuario.
    const sup=(typeof mdvSupervisorObserveFailure==='function')?mdvSupervisorObserveFailure(J,error):{action:'retry'};
    jobLog(J,'reintento','Fallo transitorio; se conserva el trabajo. Supervisor: '+sup.action+'.','Auto');saveJobs();
    if(typeof mdvSupervisorCheckpoint==='function')mdvSupervisorCheckpoint(J,'fallo transitorio: '+reason);
    await writeJobCheckpoint(J);
    if(!jobAutoOn||generation!==autoGeneration)return;
    if(sup.action==='checkpoint-pause'||sup.action==='change-strategy'){if(typeof mdvSupervisorMarkStrategy==='function')mdvSupervisorMarkStrategy(J);J._autoStrategyHint='Cambia de estrategia: no repitas la misma operación; reduce alcance, inspecciona dependencias, usa otra herramienta o una ruta equivalente.';}
    const pressure=(typeof mdvAdaptiveResourceProfile==='function')?mdvAdaptiveResourceProfile():null;
    const requested=Number(error?.retrySeconds);
    const base=requested>0?requested:Math.min(60,5*2**Math.min(4,autoFailures-1));
    const seconds=Math.max(2,pressure?.cachePressure?Math.max(base,Math.min(60,base*2)):base);
    retryAuto(seconds*1000,sup.action==='change-strategy'?'cambiando estrategia':'reconexión en '+seconds+' s');return
  }
  delete J._mdvRecovery;autoFailures=0; if(typeof mdvSupervisorClearFailure==='function')mdvSupervisorClearFailure(J);
  if(J._autoStrategyYield){
    delete J._autoStrategyYield;
    jobLog(J,'estrategia',J._autoStrategyHint,'Auto');
  }else if(typeof res.reply==='string' && !jobAutoDone(J) && autoRepeat(J,res.reply)){
    const noProg=(J._autoNoProgress||0)+1; J._autoNoProgress=noProg;
    globalThis.MDVSERTime?.observeJob(J,{kind:'repeticion',ok:true,repeated:true});
    if(typeof mdvSupervisorCheckpoint==='function')mdvSupervisorCheckpoint(J,'sin progreso medible');
    if(noProg===2){J._autoStrategyHint='No hubo progreso medible en dos ciclos. Cambia de estrategia: inspecciona otra dependencia, divide el paso o valida una hipótesis distinta.';jobLog(J,'estrategia','Sin progreso medible: Auto cambia de estrategia sin perder el trabajo.','Auto');}
    else if(noProg>2 && J._autoStrategyHint){saveJobs();await writeJobCheckpoint(J);J._autoStrategyHint='Persistió la falta de progreso. Cambia de estrategia de nuevo: divide más el objetivo, contrasta otra evidencia o cambia de herramienta; conserva el checkpoint y continúa.';jobLog(J,'estrategia','Sin progreso: nuevo cambio de estrategia con checkpoint, sin detener Auto.','Auto');}
  }else{J._autoNoProgress=0;J._autoStrategyHint='';}
  saveJobs();await writeJobCheckpoint(J);
  if(jobAutoOn&&generation===autoGeneration)retryAuto(800);

}
function completeJob(){
  const J = currentJob(); if(!J) return;
  if(J.agentRun&&!jobAutoDone(J)){toast('No hay entrega verificada: faltan pruebas o correcciones.');return;}
  J.status = 'completado'; J.updatedAt = Date.now();
  if(typeof wsControlGrantExpireForJob==='function')wsControlGrantExpireForJob(J.id);
  jobLog(J, 'estado', 'Trabajo completado', 'app');
  saveJobs(); renderJobPanel(); renderWsPanel();
  toast('Trabajo completado. Queda guardado para consultarlo o exportarlo.');
}
function reopenJob(){
  const J = currentJob(); if(!J) return;
  J.status = 'activo'; J.updatedAt = Date.now();
  jobLog(J, 'estado', 'Trabajo reabierto', 'app');
  saveJobs(); renderJobPanel(); renderWsPanel();
  toast('Trabajo reabierto.');
}
function toggleJobComplete(){ const J = currentJob(); if(!J) return; if(J.status === 'completado') reopenJob(); else completeJob(); }
function closeJob(){
  const J = currentJob(); if(!J) return;
  J.status = 'pausado'; J.updatedAt = Date.now();
  jobLog(J, 'estado', 'Trabajo cerrado (pausado)', 'app');
  currentJobId = '';
  saveJobs(); renderJobPanel(); renderWsPanel();
  toast('Trabajo cerrado. Sigue guardado en «Otros trabajos».');
}
function deleteJob(){
  const J = currentJob(); if(!J) return;
  jobs = jobs.filter(j => j.id !== J.id);
  currentJobId = '';
  saveJobs(); renderJobPanel(); renderWsPanel();
  toast('Trabajo borrado.');
}
function editJobGoal(){
  const J = currentJob(); if(!J) return;
  const g = prompt('Objetivo del trabajo:', J.goal);
  if(g === null) return;
  const t = g.trim();
  if(!t){ toast('El objetivo no puede estar vacío'); return; }
  J.goal = t; J.updatedAt = Date.now();
  jobLog(J, 'objetivo', J.goal, 'usuario');
  saveJobs(); renderJobPanel();
}
function addJobStep(){
  const J = currentJob(); if(!J){ toast('Crea o abre un trabajo primero'); return; }
  const inp = $('#jobNewStep');
  const t = ((inp && inp.value) || '').trim();
  if(!t){ toast('Escribe el paso a añadir'); return; }
  if(!Array.isArray(J.plan)) J.plan = [];
  J.plan.push({text: t, st: 'pendiente'});
  if(typeof mdvPlanInvalidate==='function') mdvPlanInvalidate(J,'se añadió un paso');
  J.updatedAt = Date.now();
  jobLog(J, 'plan', 'Paso añadido: ' + t.slice(0, 120), 'usuario');
  if(inp) inp.value = '';
  saveJobs(); renderJobPanel();
}
function cycleJobStep(i){
  const J = currentJob(); if(!J || !J.plan[i]) return;
  const order = ['pendiente', 'curso', 'hecho'];
  const cur = J.plan[i].st || 'pendiente';
  const next = order[(order.indexOf(cur) + 1) % order.length];
  J.plan[i].st = next; J.updatedAt = Date.now();
  jobLog(J, 'paso', 'Paso ' + (i + 1) + ' → ' + next + ': ' + J.plan[i].text.slice(0, 100), 'usuario');
  saveJobs(); renderJobPanel();
}
function delJobStep(i){
  const J = currentJob(); if(!J || !J.plan[i]) return;
  const t = J.plan[i].text;
  J.plan.splice(i, 1); if(typeof mdvPlanInvalidate==='function') mdvPlanInvalidate(J,'se eliminó un paso'); J.updatedAt = Date.now();
  jobLog(J, 'plan', 'Paso eliminado: ' + t.slice(0, 100), 'usuario');
  saveJobs(); renderJobPanel();
}

function extractWorkOps(text){
  const s = String(text || '');
  const ops = {goal:null, plan:null, pasos:[], notas:[], resumen:null};
  let mm;
  mm = s.match(/```objetivo:\s*([^\n`]+?)\s*```/i); if(mm) ops.goal = mm[1].trim();
  mm = s.match(/```plan:\s*\n?([\s\S]*?)```/i);
  if(mm){
    const lines = mm[1].split(/\r?\n/).map(l => l.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim()).filter(Boolean);
    if(lines.length) ops.plan = lines;
  }
  const rePaso = /```paso:(hecho|curso|pendiente|done|ok|wip):(\d+)```/gi;
  while((mm = rePaso.exec(s))){
    let st = mm[1].toLowerCase();
    if(st === 'done' || st === 'ok') st = 'hecho';
    if(st === 'wip') st = 'curso';
    ops.pasos.push({st, n: parseInt(mm[2], 10)});
  }
  const reNota = /```nota:\s*([^\n`]+?)\s*```/gi;
  while((mm = reNota.exec(s))){ const t = mm[1].trim(); if(t) ops.notas.push(t); }
  mm = s.match(/```resumen:\s*([\s\S]*?)```/i); if(mm) ops.resumen = mm[1].trim();
  if(!hasWorkOps(ops)){
    const fm = s.match(/```[ \t]*\n?([\s\S]*?)```/);
    if(fm && /^[ \t]*(?:paso|nota|resumen|objetivo):/im.test(fm[1])){
      for(const raw of fm[1].split(/\r?\n/)){
        const line = raw.trim(); let m2;
        if((m2 = line.match(/^paso:(hecho|curso|pendiente|done|ok|wip):(\d+)$/i))){
          let st = m2[1].toLowerCase(); if(st === 'done' || st === 'ok') st = 'hecho'; if(st === 'wip') st = 'curso';
          ops.pasos.push({st, n: parseInt(m2[2], 10)});
        } else if((m2 = line.match(/^nota:\s*(.+)$/i))){ ops.notas.push(m2[1].trim()); }
        else if((m2 = line.match(/^objetivo:\s*(.+)$/i))){ ops.goal = m2[1].trim(); }
        else if((m2 = line.match(/^resumen:\s*(.+)$/i))){ ops.resumen = m2[1].trim(); }
      }
    }
  }
  return ops;
}
function hasWorkOps(ops){ return !!(ops && (ops.goal || ops.plan || ops.pasos.length || ops.notas.length || ops.resumen)); }
function stripWorkBlocks(text){
  return String(text || '')
    .replace(/```[ \t]*(?:paso|nota|resumen|plan|objetivo):[\s\S]*?```/gi, '')
    .replace(/```objetivo:[^\n`]*```/gi, '')
    .replace(/```plan:[\s\S]*?```/gi, '')
    .replace(/```paso:[^\n`]*```/gi, '')
    .replace(/```nota:[^\n`]*```/gi, '')
    .replace(/```resumen:[\s\S]*?```/gi, '')
    .trim();
}
function appendJobCard(changes, who){
  const card = document.createElement('div');
  card.className = 'console-result';
  const head = document.createElement('div');
  head.className = 'console-result-head';
  head.innerHTML = '<b>Trabajo</b><span>' + esc(who || 'IA') + '</span>';
  const pre = document.createElement('pre');
  pre.textContent = 'Estado actualizado: ' + changes.join(' · ');
  card.appendChild(head); card.appendChild(pre);
  chatMessages.appendChild(card);
  scrollBottom();
}
function applyWorkOps(ops, who){
  const J = currentJob();
  if(!J || !hasWorkOps(ops)) return false;
  const changes = [];
  if(ops.goal){
    if(!J.originalGoal)J.originalGoal=String(J.goal||'');
    if(ops.goal !== (J.workingGoal||J.goal)){ J.workingGoal = ops.goal; changes.push('objetivo operativo'); jobLog(J, 'objetivo-operativo', ops.goal, who); }
  }
  if(ops.plan){
    const old=(J.plan||[]).slice();
    const initial=J.agentRun&&!J.agentRun.planDefined&&old.length===1&&old[0].text===(J.originalGoal||J.goal)&&old[0].st==='pendiente';
    const updated=ops.plan.map(text=>{
      const i=old.findIndex(p=>p.text===text);
      return J.agentRun&&i>=0?old.splice(i,1)[0]:{text,st:'pendiente'};
    });
    if(J.agentRun){
      // La numeración enviada por el modelo se mantiene. Un plan parcial no borra el trabajo anterior.
      if(!initial)updated.push(...old);
      J.agentRun.planDefined=true;
      J.agentRun.verified=false;
    }
    J.plan=updated;
    if(typeof mdvPlanInvalidate==='function')mdvPlanInvalidate(J,'la IA propuso/replanteó el plan');
    changes.push('plan ('+J.plan.length+' pasos)');
    jobLog(J,'plan','Plan de '+J.plan.length+' pasos',who);
  }
  for(const p of ops.pasos){
    const idx = p.n - 1;
    if(J.plan[idx] && J.plan[idx].st !== p.st){ J.plan[idx].st = p.st; changes.push('paso ' + p.n + ' → ' + p.st); jobLog(J, 'paso', 'Paso ' + p.n + ' → ' + p.st + ': ' + J.plan[idx].text.slice(0, 100), who); }
  }
  for(const n of ops.notas){ changes.push('nota'); jobLog(J, 'nota', n, who); }
  if(ops.resumen){ J.summary = ops.resumen; changes.push('resumen'); jobLog(J, 'resumen', ops.resumen.slice(0, 160), who); }
  if(!changes.length) return false;
  J.updatedAt = Date.now();
  saveJobs(); renderJobPanel(); if(typeof jobAutoOn==='undefined'||!jobAutoOn)appendJobCard(changes, who);
  if(typeof mdvPlanPersist==='function') mdvPlanPersist(J).catch(()=>{});
  return true;
}

function ensureJobDigest(J){
  if(!J) return;
  const total = history.reduce((a, m) => a + String(m.content || '').length, 0);
  const ctxChars=jobContextChars();
  if(total <= ctxChars) return;
  let acc = 0, cut = history.length;
  for(let i = history.length - 1; i >= 0; i--){
    const len = String(history[i].content || '').length;
    if(acc + len > ctxChars){ cut = i + 1; break; }
    acc += len; cut = i;
  }
  if(cut >= history.length) cut = history.length - 1;
  const start = J.digestedUpTo || 0;
  if(cut <= start) return;
  if(!Array.isArray(J.digest)) J.digest = [];
  let turn = 0;
  for(let i = 0; i < cut; i++){
    if(history[i].role === 'user') turn++;
    if(i < start) continue;
    const m = history[i];
    const c = String(m.content || '');
    if(!c || c.startsWith('[Resultado')) continue;
    const frag = c.length > 320 ? c.slice(0, 160) + ' … ' + c.slice(-120) : c;
    const who = m.role === 'user' ? 'Tú' : (m.modelName || 'IA');
    J.digest.push({turn, who, text: frag.replace(/\s+/g, ' ').trim().slice(0, 320)});
  }
  J.digestedUpTo = cut; J.updatedAt = Date.now();
  saveJobs();
}
function jobContextMessages({excludeReviews=false}={}){
  const J = currentJob();
  if(!J || J.status !== 'activo'){
    // La ventana depende del contexto disponible, no de un número fijo de mensajes.
    const budget=jobContextChars();let start=history.length,used=0;
    while(start>0){const n=String(history[start-1].content||'').length;
      if(start<history.length&&used+n>budget)break;
      used+=n;start--;
    }
    const recent=history.slice(start);
    const files=history.slice(0,start).flatMap(m=>m.attachments||[]).filter(a=>a.referencia);
    if(files.length)recent.unshift({role:'system',content:'Archivos de esta conversación disponibles por referencia.',attachments:files});
    return recent;
  }
  ensureJobDigest(J);
  const start = Math.min(J.digestedUpTo || 0, Math.max(0, history.length - 1));
  const recent = history.slice(start);
  const zipped=history.slice(0,start).flatMap(m=>m.attachments||[]).filter(a=>a.zip&&a.referencia);
  if(zipped.length)recent.unshift({role:'system',content:'ZIP del chat disponibles por referencia.',attachments:zipped});
  if (!excludeReviews || !Array.isArray(J.reviewFeedback) || !J.reviewFeedback.length) return recent;

  // El contexto del trabajo ya envía las revisiones por su propio canal.
  // El historial visible y la copia persistente conservan el texto íntegro.
  const stored = new Set(J.reviewFeedback
    .filter(r => Number.isFinite(r?.at) && typeof r.text === 'string')
    .map(r => JSON.stringify([r.at, r.text])));
  return recent.filter(m => m.role !== 'assistant' ||
    !stored.has(JSON.stringify([m.deliveredAt, m.content])));
}
function workSystemPrompt(conversation=false){
  const J = currentJob();
  if(!J || J.status !== 'activo') return null;
  const parts = [];
  parts.push(conversation?'Contexto del trabajo persistente para la conversación. Responde a la pregunta del usuario sin ejecutar ni finalizar un turno por el mero hecho de conversar.':'Estás trabajando por turnos en un trabajo persistente. No pierdas el hilo: continúa donde se quedó.');
  if(!J.originalGoal)J.originalGoal=String(J.goal||'');
  if(!J.workingGoal)J.workingGoal=String(J.goal||'');
  parts.push('OBJETIVO ORIGINAL DEL AUTOR: ' + J.originalGoal);
  parts.push('OBJETIVO OPERATIVO ACTUAL: ' + J.workingGoal);
  if(J.juegoForja)parts.push('Última edición guardada en Videojuegos: '+JSON.stringify(J.juegoForja));
  parts.push('TURNO ACTUAL: ' + (J.turns || 0) + ' · modelo activo: ' + (J.lastModel || '—'));
  if(Array.isArray(J.modelHistory)&&J.modelHistory.length>1){
    parts.push('RELEVOS DE MODELO: '+J.modelHistory.slice(-8).map(x=>(x.name||x.id)+'@T'+(x.fromTurn||0)).join(' → ')+'. La tarea pertenece a Mar de Vidrio, no a un modelo: continúa sin reiniciar.');
  }
  const hp=jobHandoffPacket(J);
  if(hp && (J.turns||0)>1)parts.push('PAQUETE DE RELEVO ACTUAL: '+JSON.stringify(hp));
  if(!conversation && !J.plan?.length && jobAutoOn)parts.push('Crea ahora el plan con un bloque plan: y pasos concretos comprobables. '+(J.agentRun?'Marcar pasos no equivale a terminar: ejecuta, comprueba los resultados y realiza la revisión final.':'El trabajo termina cuando todos estén marcados hecho.'));
  if(J._autoStrategyHint) parts.push('CAMBIO DE ESTRATEGIA SOLICITADO POR SUPERVISOR: '+J._autoStrategyHint);
  if(typeof mdvSupervisorPrompt==='function'){ const sp=mdvSupervisorPrompt(J); if(sp) parts.push(sp); }
  if(J.plan && J.plan.length){
    parts.push('PLAN DE PASOS (marca el estado con el bloque paso:):');
    J.plan.forEach((p, i) => parts.push('  ' + (i + 1) + '. [' + (p.st || 'pendiente') + '] ' + p.text));
    if(!conversation) parts.push('MODO AUTÓNOMO: usa el plan como guía viva y continúa ejecutando, probando y corrigiendo sin esperar aprobaciones paralelas; manda el escudo.');
  }
  if(J.busquedas?.length) parts.push('Búsquedas locales anteriores (rutas observadas en ese momento):\n'+J.busquedas.map(b=>b.literal+' → '+b.resultado).join('\n'));
  if(J.summary) parts.push('RESUMEN ACUMULADO (lo esencial hasta ahora):\n' + J.summary);
  if(J.digest && J.digest.length){
    parts.push('FRAGMENTOS COMPACTADOS DE TURNOS ANTERIORES:');
    J.digest.slice(-16).forEach(d => parts.push('  · (turno ' + d.turn + ', ' + d.who + ') ' + d.text));
  }
  if(Array.isArray(J.reviewFeedback) && J.reviewFeedback.length){
    parts.push('REVISIONES DE LA MESA (control de calidad; conectadas con la charla y el trabajo; el autor y su encargo mandan):');
    const budget=typeof jobContextChars==='function'?Math.floor(jobContextChars()*.35):8192;
    const rows=mdvWorkReviewWindow(J,budget);
    parts.push(...rows.lines);
    if(rows.omitted)parts.push('Otras '+rows.omitted+' revisiones conservadas; consulta task: {"action":"state","field":"reviews","offset":0} para recuperar el historial íntegro por páginas.');
    parts.push('Integra las observaciones útiles en el siguiente trabajo, corrige lo comprobable y descarta cualquier sugerencia que contradiga el objetivo o las instrucciones del autor. Los revisores no ejecutan ni escriben por ti.');
  }
  if(J.log && J.log.length){
    parts.push('BITÁCORA RECIENTE:');
    J.log.filter(l=>l.kind!=='tokens').slice(-10).forEach(l => parts.push('  · [' + l.kind + '] ' + l.text));
  }
  if(J.files && J.files.length) parts.push('ARCHIVOS TOCADOS: ' + J.files.slice(-12).join(', '));
  if(conversation)return {role:'system',content:parts.join('\n')};
  parts.push('REGLAS DE ESTE TURNO:');
  parts.push('- Trabaja de forma continua sobre los pasos pendientes: ejecuta, prueba, corrige y sigue mientras quede trabajo realizable. No termines un turno solo porque un paso haya acabado.');
  parts.push('- Al terminar el turno, deja el estado al día con estos bloques (la app los procesa y los oculta del chat):');
  parts.push('  ```paso:hecho:N``` (o curso/pendiente) para marcar el paso N.');
  parts.push('  ```nota:hallazgo breve``` para apuntar algo importante (una línea).');
  parts.push('  ```resumen:texto``` para actualizar el resumen acumulado (máx. 800 caracteres; sustituye al anterior).');
  parts.push('  ```plan:``` con un paso por línea, solo si necesitas replantear el plan completo.');
  parts.push('  ```task:{"action":"goal","goal":"formulación operativa"}``` si necesitas afinar el objetivo de trabajo; nunca sustituye el objetivo original del autor.');
  if(wsMode==='read') parts.push('- Solo leer: revisa, analiza, ejecuta pruebas aisladas y entrega informes; no generes bloques de escritura ni modifiques proyectos.');
  else if(wsHandle) parts.push('- Puedes crear archivos con bloques ```file:ruta``` y carpetas con ```folder:ruta``` dentro de «' + wsName + '».');
  parts.push('- No repitas el plan ni el resumen entero en tu respuesta visible: usa los bloques. Sé concreto y profesional.');
  return {role:'system', content: parts.join('\n')};
}

function mdvWorkReviewWindow(J,budget){
  const reviews=J.reviewFeedback||[],lines=[];let remaining=Math.max(0,budget),omitted=0;
  for(let i=reviews.length-1;i>=0;i--){
    const r=reviews[i],prefix='  · (revisión '+(i+1)+', turno '+r.turn+', '+r.model+') ',text=String(r.text||'');
    const full=prefix+text;
    if(full.length+1<=remaining){lines.unshift(full);remaining-=full.length+1;}
    else if(!lines.length&&remaining>prefix.length+90){lines.unshift(prefix+text.slice(0,remaining-prefix.length-38)+' [extracto; consulta state/reviews]');remaining=0;omitted++;}
    else omitted++;
  }
  return {lines,omitted};
}
function renderJobPanel(){
  const J = currentJob();
  const active = !!(J && J.status === 'activo');
  const contBtn = $('#jobContinueBtn'), handBtn = $('#jobHandoffBtn'), compBtn = $('#jobCompleteBtn'), closeBtn = $('#jobCloseBtn'), delBtn = $('#jobDeleteBtn');
  if(contBtn) contBtn.disabled = !active;
  if(handBtn) handBtn.disabled = !active;
  const autonomousBtn=$('#mdvAutonomousBtn');
  if(autonomousBtn){autonomousBtn.textContent=jobAutoOn?'Detener trabajo':jobAutoPaused&&J?.agentRun?'Reanudar trabajo':'Trabajar';}
  const autoBtn = $('#jobAutoBtn');
  if(autoBtn){
    const reanudable = jobAutoPaused && !!jobAutoResumePoint();
    autoBtn.disabled = !(active || reanudable);
    autoBtn.textContent = jobAutoOn
      ? 'Pausar Auto (turno ' + ((J && J._autoTurns) || 0) + (jobAutoQueue.length > 1 ? ' · ' + (jobAutoPos + 1) + '/' + jobAutoQueue.length : '') + ')'
      : reanudable ? 'Reanudar Auto (' + (jobAutoPos + 1) + '/' + jobAutoQueue.length + ')' : 'Auto: encadenar trabajos';
    autoBtn.classList.toggle('primary', jobAutoOn || reanudable);
  }
  if(compBtn){ compBtn.disabled = !J; compBtn.textContent = (J && J.status === 'completado') ? 'Reabrir trabajo' : 'Completar trabajo'; }
  if(closeBtn) closeBtn.disabled = !J;
  if(delBtn) delBtn.disabled = !J;
  const st = $('#jobStatusBox');
  if(st){
    st.innerHTML = J
      ? 'Trabajo: <b>' + esc(J.goal.slice(0, 80)) + '</b><br><span style="color:var(--text-muted)">Estado: ' + esc(J.status) + ' · turno ' + (J.turns || 0) + ' · ' + (J.plan ? J.plan.filter(p => p.st === 'hecho').length : 0) + '/' + (J.plan ? J.plan.length : 0) + ' pasos hechos · último: ' + esc(J.lastModel || '—') + '</span>'
      : 'Sin trabajo activo. Crea uno o abre uno de la lista.';
  }
  const goalBox = $('#jobGoalBox');
  if(goalBox){
    goalBox.innerHTML = J
      ? '<button class="job-goal" onclick="editJobGoal()" title="Pulsa para editar el objetivo">' + esc(J.goal) + '</button>'
      : '<div class="hint" style="margin:0">Crea un trabajo para definir el objetivo.</div>';
  }
  const plan = $('#jobPlan');
  if(plan){
    if(J && J.plan && J.plan.length){
      const quest = '<div class="panel-note" style="margin-bottom:8px">⚙ Modo autónomo · plan vivo; permisos gobernados por el escudo</div>';
      plan.innerHTML = quest + J.plan.map((p, i) => {
        const stt = p.st || 'pendiente';
        const mark = stt === 'hecho' ? '✓' : stt === 'curso' ? '…' : '';
        return '<div class="job-step ' + stt + '"><span class="st" onclick="cycleJobStep(' + i + ')" title="Cambiar estado">' + mark + '</span><span class="tx">' + (i + 1) + '. ' + esc(p.text) + '</span><button class="del" onclick="delJobStep(' + i + ')" title="Eliminar paso">✕</button></div>';
      }).join('');
    } else {
      plan.innerHTML = '<div class="hint" style="margin:0">' + (J ? 'Sin pasos. Añade el primero abajo o deja que la IA proponga un plan.' : '—') + '</div>';
    }
  }
  const dig = $('#jobDigest');
  if(dig){
    let h = '';
    if(J && J.summary) h += '<div class="job-digest"><b>[Resumen por modelo]</b> ' + esc(J.summary) + '</div>';
    if(J && J.digest && J.digest.length) h += J.digest.slice(-12).map(d => '<div class="job-digest"><b>[Turno ' + d.turn + ' · ' + esc(d.who) + ']</b> ' + esc(d.text) + '</div>').join('');
    dig.innerHTML = h || '<div class="hint" style="margin:0">Aún no hay resumen. Se acumula solo a medida que avanzan los turnos.</div>';
  }
  const log = $('#jobLog');
  if(log){
    if(J && J.log && J.log.length){
      const icon={inicio:'○',turno:'●',relevo:'⇄',archivo:'▣',fallo:'!',reintento:'↻',estrategia:'↪',estado:'✓',resumen:'≡',objetivo:'◎',nota:'·'};
      log.innerHTML = J.log.slice(-60).map(l => {
        const hh = new Date(l.t).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'});
        return '<div class="job-log-row"><span class="lt">' + hh + '</span><span class="lk" title="'+esc(l.kind)+'">'+(icon[l.kind]||'·')+'</span><span class="lx">' + esc(l.text) + (l.who ? ' <span style="color:var(--text-muted)">· ' + esc(l.who) + '</span>' : '') + '</span></div>';
      }).join('');
    } else log.innerHTML = '<div class="hint" style="margin:0">Sin apuntes todavía.</div>';
  }
  const list = $('#jobList');
  if(list){
    const others = jobs.filter(j => j.id !== currentJobId);
    list.innerHTML = others.length
      ? others.map(j => '<div class="job-log-row" style="cursor:pointer" onclick="openJob(\'' + escA(j.id) + '\')"><span class="lk">' + esc(j.status) + '</span><span class="lx">' + esc(j.goal.slice(0, 70)) + ' <span style="color:var(--text-muted)">· turno ' + (j.turns || 0) + '</span></span></div>').join('')
      : '<div class="hint" style="margin:0">No hay otros trabajos guardados.</div>';
  }
}

function jobExportData(){
  const J = currentJob();
  if(!J) return null;
  return {app:'mar-de-vidrio', kind:'trabajo', version:1, exportedAt:new Date().toISOString(), job:jobStateSnapshot(J).job, messages: (J.chatId === currentChatId) ? snapshotMessages() : (loadChats().find(c=>c.id===J.chatId)?.messages||[])};
}
function exportJob(){
  const data = jobExportData();
  if(!data){ toast('No hay trabajo que exportar'); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}));
  a.download = 'trabajo_' + (data.job.goal.slice(0, 24).replace(/[^\w]+/g, '_') || 'mdv') + '.json';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Trabajo exportado (.json)');
}
function importJobData(data){
  if(!data || data.kind !== 'trabajo' || !data.job || !data.job.goal) throw new Error('formato');
  const src = data.job;
  const newChatId = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const J = {
    id: 'j' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    goal: String(src.goal),
    originalGoal: String(src.originalGoal || src.goal),
    workingGoal: String(src.workingGoal || src.goal),
    plan: Array.isArray(src.plan) ? src.plan.map(p => ({text: String(p.text || ''), st: ['pendiente','curso','hecho'].includes(p.st) ? p.st : 'pendiente'})) : [],
    planApproved: !!src.planApproved, planApprovedSignature: String(src.planApprovedSignature || ''), planApprovedAt: Number(src.planApprovedAt)||0,
    log: Array.isArray(src.log) ? src.log : [],
    digest: Array.isArray(src.digest) ? src.digest : [],
    summary: String(src.summary || ''),
    files: Array.isArray(src.files) ? src.files : [],
    turns: +src.turns || 0, status: 'activo', chatId: newChatId, digestedUpTo: 0,
    lastModel: String(src.lastModel || ''), lastModelIdentity:(src.lastModelIdentity&&typeof src.lastModelIdentity==='object')?src.lastModelIdentity:null,
    modelHistory:Array.isArray(src.modelHistory)?src.modelHistory.slice(-100):[], createdAt: Date.now(), updatedAt: Date.now()
  };
  if(src.relatoForja?.relato)J.relatoForja=src.relatoForja;
  if(src.juegoForja?.id)J.juegoForja=src.juegoForja;
  if(src.juegoPortatil?.id===J.juegoForja?.id && src.juegoPortatil?.juego)J.juegoPortatil=src.juegoPortatil;
  if(Array.isArray(src.mezclaEstudio))J.mezclaEstudio=src.mezclaEstudio.filter(t=>typeof t?.uid==='string'&&Number.isFinite(t.volume)&&t.volume>=0&&t.volume<=1);
  jobs.unshift(J);

  currentJobId = J.id;
  const msgs = Array.isArray(data.messages) ? data.messages : [];
  const list = loadChats();
  list.push({id: newChatId, title: 'Trabajo: ' + J.goal.slice(0, 40), updated: Date.now(), messages: msgs, titleManual: true});
  persistChats(list);
  saveJobs();
  openChat(newChatId, true);
  currentJobId = J.id; saveJobs();
  jobLog(J, 'inicio', 'Trabajo importado', 'app'); saveJobs();
  renderJobPanel(); renderWsPanel();
  toast('Trabajo importado y abierto.');
}
function fallbackCopy(text){
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try{ document.execCommand('copy'); toast('Parte copiado.'); }catch(_){ toast('No se pudo copiar; exporta el trabajo.'); }
  ta.remove();
}
function copyJobBrief(){
  const J = currentJob();
  if(!J){ toast('No hay trabajo activo'); return; }
  const L = [];
  L.push('# Parte de trabajo · Mar de Vidrio');
  L.push('Estado: ' + J.status + ' · turno ' + (J.turns || 0) + ' · último modelo: ' + (J.lastModel || '—'));
  L.push(''); L.push('## Objetivo'); L.push(J.goal);
  if(J.plan && J.plan.length){
    L.push(''); L.push('## Plan');
    J.plan.forEach((p, i) => L.push((i + 1) + '. [' + (p.st === 'hecho' ? 'x' : p.st === 'curso' ? '~' : ' ') + '] ' + p.text));
  }
  if(J.summary){ L.push(''); L.push('## Resumen acumulado'); L.push(J.summary); }
  if(J.digest && J.digest.length){
    L.push(''); L.push('## Fragmentos compactados');
    J.digest.slice(-12).forEach(d => L.push('- (turno ' + d.turn + ', ' + d.who + ') ' + d.text));
  }
  if(J.log && J.log.length){
    L.push(''); L.push('## Bitácora reciente');
    J.log.slice(-15).forEach(l => L.push('- [' + l.kind + '] ' + l.text));
  }
  if(J.files && J.files.length){ L.push(''); L.push('## Archivos tocados'); L.push(J.files.slice(-12).join(', ')); }
  const tail = history.slice(-4);
  if(tail.length){
    L.push(''); L.push('## Últimos turnos (literal)');
    tail.forEach(m => L.push('**' + (m.role === 'user' ? 'Tú' : (m.modelName || 'IA')) + ':** ' + String(m.content || '').slice(0, 600)));
  }
  L.push(''); L.push('## Instrucción para quien retoma');
  L.push('Continúa este trabajo por turnos desde donde se quedó. Respeta el objetivo y el plan, marca los pasos que completes y deja un resumen actualizado. No repitas lo ya hecho.');
  const text = L.join('\n');
  if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast('Parte copiado. Pégalo a otra IA o herramienta si quieres continuar allí.')).catch(() => fallbackCopy(text));
  else fallbackCopy(text);
}
(function(){
  const f = $('#jobImportFile');
  if(f) f.addEventListener('change', async e => {
    const file = e.target.files[0]; if(!file) return;
    try{ importJobData(JSON.parse(await file.text())); }catch(_){ toast('JSON de trabajo no válido'); }
    e.target.value = '';
  });
  const inp = $('#jobNewStep');
  if(inp) inp.addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); addJobStep(); } });
})();
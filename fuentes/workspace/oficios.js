/* ===== BLOQUE 6 · OFICIOS VIVOS · CADENAS DE HABILIDADES REUTILIZABLES ===== */
const MDV_TRADES_KEY='mdv_trades_v1';
const MDV_TRADE_ACTIVE_KEY='mdv_trade_active_v1';
const MDV_TRADE_DECAY_KEY='mdv_trade_decay_days_v1';
let mdvTradeCache=null;
function mdvTradeDecayDays(){const n=Number(localStorage.getItem(MDV_TRADE_DECAY_KEY));return Number.isFinite(n)&&n>0?n:30}
function mdvTradeDecayFactor(lastAt,now=Date.now()){if(!lastAt)return 1;const days=Math.max(0,(now-Number(lastAt||0))/86400000),half=mdvTradeDecayDays();return Math.pow(.5,days/half)}

function mdvTradeLoad(){
  if(mdvTradeCache)return mdvTradeCache;
  const a=mdvCapLoadJson(MDV_TRADES_KEY,[]);
  mdvTradeCache=Array.isArray(a)?a.filter(x=>x&&x.id):[];
  return mdvTradeCache;
}
function mdvTradeSave(list){
  mdvTradeCache=Array.isArray(list)?list:[];
  mdvCapSaveJson(MDV_TRADES_KEY,mdvTradeCache);
  return mdvTradeCache;
}
function mdvTradeGoalTags(goal){return mdvStrategyTags(goal)}
function mdvTradeStageName(phase){
  return ({entender:'diagnosticar',investigar:'investigar',explorar:'explorar',construir:'construir',verificar:'verificar',aprender:'aprender'})[phase]||phase||'trabajar';
}
function mdvTradeCompose(goal,opts={}){
  const s=opts.strategy||mdvStrategyRecommend(goal,null);
  const stages=[];
  for(const p of s.phases||[]){
    const capabilities=mdvCapUnique(p.capabilities||[]);
    if(!capabilities.length)continue;
    stages.push({id:'stage_'+stages.length,name:mdvTradeStageName(p.name),phase:p.name,capabilities,strategyId:s.id,status:'pending',runs:0,ok:0,fail:0,evidence:[],updatedAt:Date.now()});
  }
  if(!stages.some(x=>x.phase==='verificar'))stages.push({id:'stage_'+stages.length,name:'verificar',phase:'verificar',capabilities:['supervisor.verify'],strategyId:s.id,status:'pending',runs:0,ok:0,fail:0,evidence:[],updatedAt:Date.now()});
  if(!stages.some(x=>x.phase==='aprender'))stages.push({id:'stage_'+stages.length,name:'aprender',phase:'aprender',capabilities:['memory.persist'],strategyId:s.id,status:'pending',runs:0,ok:0,fail:0,evidence:[],updatedAt:Date.now()});
  const signature=stages.map(x=>x.phase+':'+x.capabilities.join('>')).join('|');
  const id='trade_'+mdvHashText(mdvTradeGoalTags(goal).sort().join('|')+'::'+signature).slice(0,16);
  return {version:1,id,name:'Oficio · '+String(goal||'trabajo').trim().slice(0,90),goal:String(goal||''),tags:mdvTradeGoalTags(goal),source:opts.source||'composed',parent:opts.parent||'',createdAt:Date.now(),updatedAt:Date.now(),stages,stats:{runs:0,ok:0,fail:0,totalMs:0,quality:0,progress:0,lastEvidence:''}};
}
function mdvTradeSimilarity(a,b){return mdvStrategySimilarity(a,b)}
function mdvTradeLearned(goal){
  const tags=mdvTradeGoalTags(goal),now=Date.now();
  return mdvTradeLoad().map(t=>{
    const st=t.stats||{},sim=mdvTradeSimilarity(tags,t.tags||[]),decay=mdvTradeDecayFactor(st.lastAt||t.lastAt||t.updatedAt,now);
    const rate=Number.isFinite(Number(st.successRate))?Number(st.successRate):(st.runs?st.ok/st.runs:.5);
    const quality=Math.max(0,Math.min(1,Number(st.quality)||0)),progress=Math.max(0,Math.min(1,Number(st.progress)||0));
    const avgMs=Math.max(0,Number(st.avgMs)||(st.runs&&st.totalMs?st.totalMs/st.runs:0));
    const speed=avgMs?1/(1+Math.log10(1+avgMs)):0;
    const confidence=Math.min(1,Math.log2(1+Math.max(0,Number(st.evidenceCount)||Number(st.runs)||0))/4);
    return {...t,_score:sim*10+(rate*4+quality*3+progress*2+speed)*decay*(.6+.4*confidence),_decay:decay};
  }).filter(x=>x._score>0).sort((a,b)=>b._score-a._score||Number(b.updatedAt||0)-Number(a.updatedAt||0));
}
function mdvTradeAvailableCapability(id){const c=mdvCapabilityLoad().find(x=>x.id===id);return c&&mdvCapabilityAvailable(c)?c:null}
function mdvTradeStageCandidates(stage,goal){
  const phase=stage?.phase||'explorar',fresh=mdvStrategyCompose(goal),ids=[];
  const p=(fresh.phases||[]).find(x=>x.name===phase);for(const id of p?.capabilities||[])ids.push(id);
  for(const c of mdvCapabilityLoad())if(mdvCapabilityAvailable(c)&&mdvStrategyPhaseFor(c)===phase)ids.push(c.id);
  return mdvCapUnique(ids).map(id=>mdvTradeAvailableCapability(id)).filter(Boolean).sort((a,b)=>mdvStrategyCapScore(b)-mdvStrategyCapScore(a));
}
function mdvTradeAdaptCapabilities(trade,goal){
  if(!trade)return trade;const out=JSON.parse(JSON.stringify(trade));out.adaptations=[];
  for(const stage of out.stages||[]){
    const before=mdvCapUnique(stage.capabilities||[]),ok=before.filter(id=>!!mdvTradeAvailableCapability(id));
    if(ok.length){stage.capabilities=ok;continue}
    const candidates=mdvTradeStageCandidates(stage,goal);
    if(candidates.length){stage.capabilities=[candidates[0].id];out.adaptations.push({at:Date.now(),phase:stage.phase,from:before,to:stage.capabilities,reason:'capacidad no disponible; sustitución adaptativa'});}
    else{stage.capabilities=before;out.adaptations.push({at:Date.now(),phase:stage.phase,from:before,to:before,reason:'sin sustituto disponible; conservar requisito y proponer capacidad'});try{mdvCapabilityProposeMissing(goal,before)}catch(_){}}
  }
  return out;
}
function mdvTradeUpsert(trade){
  if(!trade?.id)return null;
  const list=mdvTradeLoad().slice(),i=list.findIndex(x=>x.id===trade.id),next={...trade,updatedAt:Date.now()};
  if(i>=0)list[i]=next;else list.push(next);
  mdvTradeSave(list);return next;
}
function mdvTradeRecommend(goal,J=null){
  const learned=mdvTradeLearned(goal)[0];
  const fresh=mdvTradeCompose(goal);
  let chosen=learned&&mdvTradeSimilarity(learned.tags,mdvTradeGoalTags(goal))>=.5?JSON.parse(JSON.stringify({...learned,source:'learned'})):fresh;
  chosen=mdvTradeAdaptCapabilities(chosen,goal);
  // El estado de ejecución pertenece al trabajo, no al oficio aprendido.
  chosen.stages=(chosen.stages||[]).map(x=>({...x,status:'pending',evidence:[],runs:0,ok:0,fail:0,updatedAt:Date.now()}));
  if(J){J._mdvTradeActive=chosen.id;J._mdvTradeGoal=String(goal||'');J._mdvTradeStage=0;J._mdvTradeRun=chosen;}
  mdvCapSaveJson(MDV_TRADE_ACTIVE_KEY,{jobId:J?.id||'',tradeId:chosen.id,goal:String(goal||''),at:Date.now()});
  return chosen;
}
function mdvTradeActive(J,goal=''){
  if(J?._mdvTradeRun)return J._mdvTradeRun;
  const id=J?._mdvTradeActive;let base=id?mdvTradeLoad().find(x=>x.id===id):null;
  if(base){base=JSON.parse(JSON.stringify(base));base.stages=(base.stages||[]).map(x=>({...x,status:'pending',evidence:[],runs:0,ok:0,fail:0}));if(J){J._mdvTradeRun=base;J._mdvTradeStage=Number(J._mdvTradeStage)||0;}return base;}
  return mdvTradeRecommend(goal||J?.goal||'',J);
}
function mdvTradeStage(J,goal=''){
  const t=mdvTradeActive(J,goal),i=Math.max(0,Math.min((t.stages||[]).length-1,Number(J?._mdvTradeStage)||0));
  return t.stages?.[i]||null;
}
function mdvTradeStageMatches(stage,capId){return !!stage&&(!capId||(stage.capabilities||[]).includes(capId)||stage.phase==='explorar')}
function mdvTradeEvidence(J,result={}){
  if(!J)return null;const t=mdvTradeActive(J,J.goal||''),stage=mdvTradeStage(J,J.goal||'');if(!stage)return t;
  const ok=result.ok!==false,ev=String(result.evidence||result.message||'').trim();stage.runs=(stage.runs||0)+1;ok?stage.ok=(stage.ok||0)+1:stage.fail=(stage.fail||0)+1;stage.updatedAt=Date.now();
  if(ev){stage.evidence=Array.isArray(stage.evidence)?stage.evidence:[];stage.evidence.push({at:Date.now(),ok,capability:String(result.capability||''),text:ev.slice(0,1800)});}
  if(!ok&&result.capability){const failed=String(result.capability),cands=mdvTradeStageCandidates(stage,J.goal||'').filter(c=>c.id!==failed);if(cands.length){const prior=mdvCapUnique(stage.capabilities||[]);stage.capabilities=mdvCapUnique([cands[0].id,...prior.filter(x=>x!==failed)]);t.adaptations=t.adaptations||[];t.adaptations.push({at:Date.now(),phase:stage.phase,from:prior,to:stage.capabilities,reason:'fallo con '+failed+'; sustitución por evidencia'});}}
  if(ok&&Number(result.progress||0)>0)stage.status='active';
  if(result.complete===true||Number(result.progress||0)>=1){stage.status='done';const next=(Number(J._mdvTradeStage)||0)+1;if(next<(t.stages||[]).length)J._mdvTradeStage=next;else J._mdvTradeStage=(t.stages||[]).length;}
  J._mdvTradeRun=t;mdvLongJobSchedule?.(J,'progreso del oficio');return t;
}
function mdvTradeCanAdvance(J){
  const stage=mdvTradeStage(J,J?.goal||'');if(!stage)return false;
  if(stage.status==='done')return true;
  const positive=(stage.evidence||[]).some(x=>x.ok);return positive&&stage.phase!=='verificar';
}
function mdvTradeAdvance(J,reason=''){
  if(!J)return null;const t=mdvTradeActive(J,J.goal||''),i=Number(J._mdvTradeStage)||0;if(i>=(t.stages||[]).length)return null;
  const stage=t.stages[i];stage.status='done';if(reason){stage.evidence=stage.evidence||[];stage.evidence.push({at:Date.now(),ok:true,capability:'supervisor',text:String(reason).slice(0,1200)});}J._mdvTradeStage=i+1;return mdvTradeStage(J,J.goal||'');
}
function mdvTradeAlternative(J,error){
  if(!J)return null;const active=mdvTradeActive(J,J.goal||''),stage=mdvTradeStage(J,J.goal||'');
  const altStrategy=mdvStrategyAlternative(J,error),alt=mdvTradeCompose(J.goal||'',{strategy:altStrategy,source:'alternative',parent:active.id});
  // Conserva fases ya superadas y sustituye solo desde la fase problemática.
  const done=new Set((active.stages||[]).filter(x=>x.status==='done').map(x=>x.phase));for(const s of alt.stages||[])if(done.has(s.phase))s.status='done';
  J._mdvTradeRun=alt;J._mdvTradeActive=alt.id;const first=alt.stages.findIndex(x=>x.status!=='done');J._mdvTradeStage=first<0?alt.stages.length:first;return alt;
}
async function mdvTradeRecord(J,result={}){
  if(!J)return null;const run=mdvTradeActive(J,J.goal||''),started=Number(run._startedAt)||Date.now();run._startedAt=started;const allDone=(run.stages||[]).length>0&&(run.stages||[]).every(x=>x.status==='done');
  const stored=mdvTradeLoad().find(x=>x.id===run.id)||{...run,stages:(run.stages||[]).map(x=>({...x,evidence:[]})),stats:{runs:0,ok:0,fail:0,totalMs:0,quality:0,progress:0,lastEvidence:''}};
  stored.stats={...(stored.stats||{})};const st=stored.stats,now=Date.now(),decay=mdvTradeDecayFactor(st.lastAt||stored.lastAt||stored.updatedAt,now);
  const priorWeight=Math.max(0,Number(st.evidenceWeight)||Number(st.runs)||0)*decay,ok=result.ok===false?false:(result.ok===true||allDone),ms=Math.max(0,Number(result.ms)||0),q=Math.max(0,Math.min(1,Number(result.quality)||0));
  const prevRate=Number.isFinite(Number(st.successRate))?Number(st.successRate):(st.runs?Number(st.ok||0)/Math.max(1,Number(st.runs)):0.5),prevAvg=Math.max(0,Number(st.avgMs)||(st.runs&&st.totalMs?Number(st.totalMs)/Math.max(1,Number(st.runs)):0)),prevQ=Math.max(0,Math.min(1,Number(st.quality)||0));
  const w=priorWeight+1;st.successRate=(prevRate*priorWeight+(ok?1:0))/w;st.avgMs=(prevAvg*priorWeight+ms)/w;st.quality=(prevQ*priorWeight+q)/w;st.evidenceWeight=w;st.evidenceCount=(st.evidenceCount||0)+1;st.runs=(st.runs||0)+1;ok?st.ok=(st.ok||0)+1:st.fail=(st.fail||0)+1;st.totalMs=(st.totalMs||0)+ms;
  const completed=(run.stages||[]).filter(x=>x.status==='done').length,total=Math.max(1,(run.stages||[]).length);st.progress=Math.max(0,Math.min(1,(Number(st.progress)||0)*decay*.85+Math.max(completed/total,Number(result.progress)||0)*.15));st.lastEvidence=String(result.evidence||result.message||'').slice(0,1600);st.lastAt=now;st.decayFactor=decay;stored.lastAt=now;stored.status=st.successRate>=.5?'learned':'candidate';
  // Aprende la secuencia efectiva de capacidades por fase, no el estado efímero de una ejecución.
  stored.stages=(run.stages||[]).map(x=>({id:x.id,name:x.name,phase:x.phase,capabilities:mdvCapUnique(x.capabilities||[]),strategyId:x.strategyId,status:'template',runs:(x.runs||0),ok:(x.ok||0),fail:(x.fail||0),evidence:[]}));mdvTradeUpsert(stored);
  if(typeof wsHandle!=='undefined'&&wsHandle&&typeof wsWrite==='function')try{const payload=JSON.stringify({version:2,updated:new Date().toISOString(),decayHalfLifeDays:mdvTradeDecayDays(),trades:mdvTradeLoad()},null,2);await wsWrite('mdv_memoria/oficios.json',payload,{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true,noSupervisor:true});await wsWrite('workspace/oficios/oficios.json',payload,{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true,noSupervisor:true});await wsWrite('workspace/oficios/'+stored.id+'.json',JSON.stringify(stored,null,2),{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true,noSupervisor:true});}catch(_){ }
  return stored;
}

function mdvTradePortable(t){
  if(!t||!t.id)throw Error('Oficio no encontrado');
  return {schema:'mdv-oficio-vivo-v1',version:1,id:t.id,name:t.name||'Oficio',goal:t.goal||'',tags:[...(t.tags||[])],source:t.source||'',parent:t.parent||'',createdAt:t.createdAt||0,updatedAt:Date.now(),stages:(t.stages||[]).map(x=>({id:x.id,name:x.name,phase:x.phase,capabilities:[...(x.capabilities||[])],strategyId:x.strategyId||'',status:x.status||'template',runs:x.runs||0,ok:x.ok||0,fail:x.fail||0})),stats:{...(t.stats||{})},sourceRef:{kind:'oficio-vivo',id:t.id}};
}
function mdvTradeBlob(t){return new Blob([JSON.stringify(mdvTradePortable(t),null,2)],{type:'application/json'});}

function mdvTradeImportar(data){
  const d=typeof data==='string'?JSON.parse(data):data;
  if(!d||d.schema!=='mdv-oficio-vivo-v1'||!d.id||!Array.isArray(d.stages))throw Error('Oficio vivo portable no válido');
  const t={id:String(d.id),name:String(d.name||'Oficio'),goal:String(d.goal||''),tags:[...(d.tags||[])],source:d.source||'imported',parent:d.parent||'',createdAt:d.createdAt||Date.now(),updatedAt:Date.now(),stages:(d.stages||[]).map(x=>({id:x.id||('stage_'+Date.now().toString(36)),name:x.name||'Fase',phase:x.phase||'',capabilities:[...(x.capabilities||[])],strategyId:x.strategyId||'',status:x.status||'template',runs:Number(x.runs)||0,ok:Number(x.ok)||0,fail:Number(x.fail)||0,evidence:[]})),stats:{...(d.stats||{})}};
  mdvTradeUpsert(t);
  try{if(typeof renderWsPanel==='function')renderWsPanel()}catch(_){ }
  return t;
}
globalThis.mdvTradeImportar=mdvTradeImportar;
async function mdvTradeGaleria(id){const t=mdvTradeLoad().find(x=>x.id===id);if(!t)throw Error('Oficio no encontrado');if(typeof galGuardar!=='function')throw Error('Galería no disponible');const d=mdvTradePortable(t);return galGuardar({kind:'text',blob:mdvTradeBlob(t),nombre:d.id+'.mdvoficio.json',prov:'Workspace · Oficio vivo',schema:d.schema,sourceRef:d.sourceRef,oficioVivoRef:d.id});}
async function mdvTradeRedes(id){const t=mdvTradeLoad().find(x=>x.id===id);if(!t)throw Error('Oficio no encontrado');const pieza=await mdvTradeGaleria(id),st=t.stats||{},txt='🧰 '+(t.name||'Oficio')+'\n'+String(t.goal||'').slice(0,1200)+'\nÉxito aprendido: '+Math.round((Number(st.successRate)||0)*100)+'%';if(typeof redAbrirConPieza==='function'){redAbrirConPieza(pieza.uid);return true;}if(typeof redPublicarCreacion==='function')return redPublicarCreacion(txt,pieza,'Oficio vivo',(typeof redSocialSala!=='undefined'&&redSocialSala?.id)||'',true,'',(typeof redSocialSala!=='undefined'&&redSocialSala?.canal)||'');throw Error('Redes no disponibles');}
async function mdvTradeP2P(id){const t=mdvTradeLoad().find(x=>x.id===id);if(!t)throw Error('Oficio no encontrado');if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible');const d=mdvTradePortable(t);return mdvRedEnviarArchivoP2P(mdvTradeBlob(t),d.id+'.mdvoficio.json','application/json',{sourceRef:d.sourceRef});}

async function mdvTradeProposeRule(id){
  const t=mdvTradeLoad().find(x=>x.id===id);if(!t)throw Error('Oficio no encontrado');const st=t.stats||{};
  const text='Cuando el objetivo coincida con el oficio «'+t.name+'», considerar su secuencia probada '+(t.stages||[]).map(s=>s.name+': '+(s.capabilities||[]).join(' → ')).join(' | ')+'; seguir adaptando capacidades según disponibilidad y evidencia.';
  if(typeof mdvLoadRuleProposals==='function'&&typeof mdvSaveRuleProposals==='function'){const list=mdvLoadRuleProposals();const p={id:'rule_trade_'+Date.now().toString(36),status:'pending',createdAt:Date.now(),path:'workspace/oficios/'+t.id+'.json',text,diff:'Promoción manual de oficio; éxito '+Math.round((Number(st.successRate)||0)*100)+'% · evidencia '+Number(st.evidenceCount||0)};list.push(p);mdvSaveRuleProposals(list);try{await mdvMirrorRuleProposals?.()}catch(_){ }return p;}
  throw Error('El sistema de propuestas de reglas no está disponible');
}
function mdvTradePrompt(goal,J=null){
  if(!goal)return '';const t=mdvTradeActive(J,goal),stage=mdvTradeStage(J,goal),i=Number(J?._mdvTradeStage)||0,total=(t.stages||[]).length;
  const chain=(t.stages||[]).map((s,n)=>(n===i?'▶ ':'')+s.name+'['+(s.capabilities||[]).join(',')+']').join(' → ');
  return 'OFICIO VIVO '+(t.source==='learned'?'REUTILIZADO':'COMPUESTO')+': '+chain+'. Fase actual '+Math.min(i+1,total)+'/'+total+': '+(stage?.name||'completado')+'. Encadena habilidades con evidencia; no saltes la verificación. Si una fase se atasca, conserva las ya completadas y cambia solo la estrategia necesaria. El oficio aprende de resultados, no se convierte en un límite rígido.';
}
function mdvTradeHtml(){
  const J=typeof currentJob==='function'?currentJob():null;if(!J)return '';const t=mdvTradeActive(J,J.goal||''),i=Number(J._mdvTradeStage)||0,e=typeof esc==='function'?esc:(x=>String(x));const learned=mdvTradeLearned(J.goal||'');
  const stages=(t.stages||[]).map((s,n)=>(n===i?'▶ ':'')+s.name+(s.status==='done'?' ✓':'')).join(' → ');
  const canPropose=t.source==='learned'||learned.some(x=>x.id===t.id);
  return '<div class="panel-note" style="margin-top:8px"><b>Oficio vivo · '+e(t.source==='learned'?'reutilizado':'compuesto')+'</b><div style="font-size:11px;color:var(--text-muted);margin-top:4px">'+e(stages)+'</div>'+(learned.length?'<div style="font-size:11px;margin-top:4px">Oficios aprendidos compatibles: '+e(learned.slice(0,3).map(x=>x.name).join(' · '))+'</div>':'')+'<div style="margin-top:6px;display:flex;gap:5px;flex-wrap:wrap"><button class="mini-btn" onclick="mdvTradeGaleria(\''+t.id+'\').then(()=>toast(\'Oficio → Galería\')).catch(e=>toast(e.message,\'err\'))">Galería</button><button class="mini-btn" onclick="mdvTradeRedes(\''+t.id+'\').then(()=>toast(\'Oficio → Redes\')).catch(e=>toast(e.message,\'err\'))">Redes</button><button class="mini-btn" onclick="mdvTradeP2P(\''+t.id+'\').then(()=>toast(\'Oficio → P2P\')).catch(e=>toast(e.message,\'err\'))">P2P</button>'+(canPropose?'<button class="mini-btn" onclick="mdvTradeProposeRule(\''+t.id+'\').then(()=>{toast(\'Regla propuesta; requiere aprobación\');renderWsPanel()}).catch(e=>toast(e.message,\'err\'))">Proponer como regla</button>':'')+'</div></div>';
}

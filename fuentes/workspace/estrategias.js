/* ===== BLOQUE 5 · ESTRATEGIAS VIVAS + HABILIDADES APRENDIDAS ===== */
const MDV_STRATEGIES_KEY='mdv_strategies_v1';
const MDV_STRATEGY_ACTIVE_KEY='mdv_strategy_active_v1';
let mdvStrategyCache=null;

function mdvStrategyLoad(){
  if(mdvStrategyCache)return mdvStrategyCache;
  const a=mdvCapLoadJson(MDV_STRATEGIES_KEY,[]);
  mdvStrategyCache=Array.isArray(a)?a.filter(x=>x&&x.id):[];
  return mdvStrategyCache;
}
function mdvStrategySave(list){
  mdvStrategyCache=Array.isArray(list)?list:[];
  mdvCapSaveJson(MDV_STRATEGIES_KEY,mdvStrategyCache);
  return mdvStrategyCache;
}
function mdvStrategyTags(goal){return mdvCapabilityRequirements(goal).map(mdvCapNorm)}
function mdvStrategyKey(goal,caps){
  const tags=mdvStrategyTags(goal).sort().join('|');
  const ids=(caps||[]).map(x=>typeof x==='string'?x:x.id).filter(Boolean).join('>');
  return mdvHashText(tags+'::'+ids);
}
function mdvStrategyPhaseFor(cap){
  if(!cap)return 'explorar';
  if(cap.id==='plan.live'||cap.id==='repowiki.graph'||cap.id==='workspace.read')return 'entender';
  if(cap.kind==='network'||cap.kind==='model'||cap.kind==='forja'||cap.kind==='studio'||cap.id==='nexo.exchange')return 'investigar';
  if(cap.id==='workspace.write'||cap.id==='workspace.patch'||cap.id==='integrator.write')return 'construir';
  if(cap.kind==='sandbox'||cap.id==='supervisor.verify')return 'verificar';
  if(cap.kind==='memory')return 'aprender';
  return 'explorar';
}
function mdvStrategyResourceScore(cap){
  const p=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile():{freeRatio:null};
  if(p.freeRatio===null)return 0;
  if(cap.cost==='high')return p.freeRatio>.35?1:(p.freeRatio<.15?-1:0);
  if(cap.cost==='low')return p.freeRatio<.2?1:0;
  return 0;
}
function mdvStrategyCapScore(cap){
  const st=mdvCapabilityStats()[cap.id]||{};
  const rate=st.runs?st.ok/st.runs:.5;
  const speed=st.runs&&st.totalMs?1/(1+Math.log10(1+st.totalMs/st.runs)):0;
  return (Number(cap.score)||0)+(rate*4)+(speed*2)+mdvStrategyResourceScore(cap);
}
function mdvStrategyCompose(goal,opts={}){
  const plan=mdvCapabilityPlan(goal), all=new Map();
  const baseline=['plan.live','repowiki.graph','workspace.read','supervisor.verify','integrator.write','memory.persist'];
  for(const c of mdvCapabilityLoad())if(mdvCapabilityAvailable(c)&&(baseline.includes(c.id)||plan.selected.some(x=>x.id===c.id)))all.set(c.id,{...c});
  let caps=[...all.values()].sort((a,b)=>mdvStrategyCapScore(b)-mdvStrategyCapScore(a)||a.id.localeCompare(b.id));
  if(opts.avoid){
    const avoid=String(opts.avoid);caps.sort((a,b)=>(a.id===avoid)-(b.id===avoid)||mdvStrategyCapScore(b)-mdvStrategyCapScore(a));
  }
  const phaseOrder=['entender','investigar','explorar','construir','verificar','aprender'];
  const phases=phaseOrder.map(name=>({name,capabilities:caps.filter(c=>mdvStrategyPhaseFor(c)===name).map(c=>c.id)})).filter(p=>p.capabilities.length);
  const id='strat_'+mdvStrategyKey(goal,caps).slice(0,16);
  return {version:1,id,goal:String(goal||''),tags:mdvStrategyTags(goal),required:plan.required,missing:plan.missing,capabilities:caps.map(c=>c.id),phases,source:opts.source||'composed',createdAt:Date.now(),updatedAt:Date.now(),stats:{runs:0,ok:0,fail:0,totalMs:0,progress:0,lastEvidence:''}};
}
function mdvStrategySimilarity(a,b){
  const A=new Set((a||[]).map(mdvCapNorm)),B=new Set((b||[]).map(mdvCapNorm));if(!A.size||!B.size)return 0;
  let inter=0;for(const x of A)if(B.has(x))inter++;const uni=new Set([...A,...B]).size;return uni?inter/uni:0;
}
function mdvStrategyLearned(goal){
  const tags=mdvStrategyTags(goal), list=mdvStrategyLoad();
  return list.map(s=>{
    const st=s.stats||{},rate=st.runs?st.ok/st.runs:.5,sim=mdvStrategySimilarity(tags,s.tags||[]);
    const evidence=Math.min(1,Math.max(0,Number(st.progress)||0));
    return {...s,_score:sim*10+rate*4+evidence*2};
  }).filter(s=>s._score>0).sort((a,b)=>b._score-a._score||Number(b.updatedAt||0)-Number(a.updatedAt||0));
}
function mdvStrategyRecommend(goal,J=null){
  const learned=mdvStrategyLearned(goal)[0];
  const fresh=mdvStrategyCompose(goal);
  const chosen=learned&&mdvStrategySimilarity(learned.tags,mdvStrategyTags(goal))>=.5?{...learned,source:'learned'}:fresh;
  if(J){J._mdvStrategyActive=chosen.id;J._mdvStrategyGoal=String(goal||'');}
  try{mdvCapSaveJson(MDV_STRATEGY_ACTIVE_KEY,{jobId:J?.id||'',strategyId:chosen.id,goal:String(goal||''),at:Date.now()})}catch(_){ }
  return chosen;
}
function mdvStrategyUpsert(strategy){
  if(!strategy?.id)return null;const list=mdvStrategyLoad().slice();const i=list.findIndex(x=>x.id===strategy.id);
  if(i>=0)list[i]={...list[i],...strategy,updatedAt:Date.now()};else list.push({...strategy,updatedAt:Date.now()});mdvStrategySave(list);return strategy;
}
async function mdvStrategyRecord(strategy,result={}){
  if(!strategy)return null;let s=typeof strategy==='string'?mdvStrategyLoad().find(x=>x.id===strategy):strategy;
  if(!s)return null;s={...s,stats:{...(s.stats||{})}};const st=s.stats;st.runs=(st.runs||0)+1;result.ok===false?st.fail=(st.fail||0)+1:st.ok=(st.ok||0)+1;st.totalMs=(st.totalMs||0)+Math.max(0,Number(result.ms)||0);st.progress=Math.max(Number(st.progress)||0,Math.max(0,Math.min(1,Number(result.progress)||0)));st.lastEvidence=String(result.evidence||result.message||'').slice(0,1200);s.lastAt=Date.now();s.status=st.ok>0?'learned':'candidate';mdvStrategyUpsert(s);
  if(typeof wsHandle!=='undefined'&&wsHandle&&typeof wsWrite==='function')try{await wsWrite('mdv_memoria/estrategias.json',JSON.stringify({version:1,updated:new Date().toISOString(),strategies:mdvStrategyLoad()},null,2),{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true,noSupervisor:true})}catch(_){ }
  return s;
}
function mdvStrategyActive(J,goal=''){
  const id=J?._mdvStrategyActive;let s=id?mdvStrategyLoad().find(x=>x.id===id):null;
  if(!s)s=mdvStrategyRecommend(goal||J?.goal||'',J);return s;
}
function mdvStrategyAlternative(J,error){
  const goal=J?.goal||'';const active=mdvStrategyActive(J,goal);const msg=mdvCapNorm(error?.message||error||'');
  let avoid='';
  for(const id of active.capabilities||[])if(msg.includes(mdvCapNorm(id.split('.').pop()))) {avoid=id;break}
  if(!avoid){const stats=mdvCapabilityStats();avoid=(active.capabilities||[]).slice().sort((a,b)=>((stats[a]?.ok||0)/(stats[a]?.runs||1))-((stats[b]?.ok||0)/(stats[b]?.runs||1)))[0]||'';}
  const alt=mdvStrategyCompose(goal,{avoid,source:'alternative'});alt.parent=active.id;alt.reason='Cambio de estrategia por falta de progreso'+(avoid?' evitando priorizar '+avoid:'');mdvStrategyUpsert(alt);if(J){J._mdvStrategyActive=alt.id;J._mdvStrategyGoal=goal;}return alt;
}
function mdvStrategyPrompt(goal,J=null){
  if(!goal)return '';
  const s=mdvStrategyActive(J,goal);const phases=(s.phases||[]).map(p=>p.name+': '+p.capabilities.join(' → ')).join(' | ');
  return 'ESTRATEGIA VIVA '+(s.source==='learned'?'REUTILIZADA':'COMPUESTA')+': '+phases+'. No es una regla rígida: adapta el orden si la evidencia o los recursos lo justifican. Registra evidencia, conserva checkpoint y reutiliza estrategias que hayan funcionado sin convertirlas en límites.';
}
function mdvStrategyHtml(){
  const J=typeof currentJob==='function'?currentJob():null;if(!J)return '';
  const s=mdvStrategyActive(J,J.goal||'');const learned=mdvStrategyLearned(J.goal||'');const e=typeof esc==='function'?esc:(x=>String(x));
  return '<div class="panel-note" style="margin-top:8px"><b>Estrategia viva · '+e(s.source==='learned'?'habilidad aprendida':'compuesta')+'</b><div style="font-size:11px;color:var(--text-muted);margin-top:4px">'+e((s.phases||[]).map(p=>p.name+' ('+p.capabilities.length+')').join(' → '))+'</div>'+(learned.length?'<div style="font-size:11px;margin-top:4px">Reutilizables: '+e(learned.slice(0,3).map(x=>x.id).join(' · '))+'</div>':'')+'</div>';
}

/* ===== BLOQUE 3 · INTEGRADOR ÚNICO + APRENDIZAJE DE REGLAS ===== */
const MDV_RULE_PROPOSALS_KEY='mdv_rule_proposals_v1';
const MDV_AGENT_SNAPSHOTS_KEY='mdv_agent_snapshots_v1';
let mdvIntegratorDepth=0;

function mdvLoadRuleProposals(){try{return JSON.parse(localStorage.getItem(MDV_RULE_PROPOSALS_KEY)||'[]')||[]}catch(_){return[]}}
function mdvSaveRuleProposals(list){localStorage.setItem(MDV_RULE_PROPOSALS_KEY,JSON.stringify(list||[]));try{mdvMirrorRuleProposals().catch(()=>{})}catch(_){}return list}
function mdvLoadAgentSnapshots(){try{return JSON.parse(localStorage.getItem(MDV_AGENT_SNAPSHOTS_KEY)||'{}')||{}}catch(_){return{}}}
function mdvSaveAgentSnapshots(v){localStorage.setItem(MDV_AGENT_SNAPSHOTS_KEY,JSON.stringify(v||{}));return v}
function mdvTextHash(s){let h=2166136261;for(let i=0,t=String(s||'');i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)}

function mdvIntegratorIsActive(){return mdvIntegratorDepth>0}
async function mdvIntegratorRun(fn){mdvIntegratorDepth++;try{return await fn()}finally{mdvIntegratorDepth=Math.max(0,mdvIntegratorDepth-1)}}
function mdvIntegratorGuard(opts={}){
  if(opts.system||opts.noIntegrator) return;
  if(opts.agent===true && !mdvIntegratorIsActive()) throw Error('Integrador: los agentes especialistas pueden investigar y proponer, pero solo el Integrador puede escribir.');
}
function mdvRecordAgentSnapshot(path,before,after,meta={}){
  const all=mdvLoadAgentSnapshots(); all[path]={path,at:Date.now(),beforeHash:mdvTextHash(before),afterHash:mdvTextHash(after),after:String(after||''),jobId:meta.jobId||'',planSig:meta.planSig||''};
  mdvSaveAgentSnapshots(all); return all[path];
}
function mdvRuleFromCorrection(path,agentText,userText){
  const d=typeof mdvLineDiff==='function'?mdvLineDiff(agentText,userText):{start:1,removed:[],added:[]};
  const removed=(d.removed||[]).slice(0,8).join(' ').trim(); const added=(d.added||[]).slice(0,8).join(' ').trim();
  let rule='En '+path+', conservar las correcciones manuales del usuario y no reintroducir el patrón anterior.';
  if(removed&&added) rule+=' Cuando aparezca «'+removed.slice(0,180)+'», preferir «'+added.slice(0,180)+'».';
  else if(added) rule+=' Mantener el comportamiento añadido por el usuario: «'+added.slice(0,220)+'».';
  return {rule,diff:d};
}
function mdvObserveManualCorrection(path,newText){
  const snaps=mdvLoadAgentSnapshots(),s=snaps[path]; if(!s||!s.after) return null;
  if(mdvTextHash(newText)===s.afterHash) return null;
  const x=mdvRuleFromCorrection(path,s.after,newText), list=mdvLoadRuleProposals();
  if(list.some(p=>p.path===path&&p.baseHash===s.afterHash&&p.userHash===mdvTextHash(newText)&&p.status==='pending')) return null;
  const p={id:'rule_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7),status:'pending',createdAt:Date.now(),path,baseHash:s.afterHash,userHash:mdvTextHash(newText),text:x.rule,diff:x.diff};
  list.push(p); mdvSaveRuleProposals(list); try{toast('Mar de Vidrio detectó una corrección manual: hay una regla propuesta pendiente de aprobación.')}catch(_){} return p;
}
async function mdvMirrorRuleProposals(){if(!wsHandle)return;const list=mdvLoadRuleProposals();await wsWrite('workspace/tareas/reglas-propuestas.json',JSON.stringify({version:1,updated:new Date().toISOString(),proposals:list},null,2),{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true})}
async function mdvApproveRuleProposal(id){
  const list=mdvLoadRuleProposals(),p=list.find(x=>x.id===id); if(!p) throw Error('Propuesta no encontrada'); if(p.status!=='pending') return false;
  await mdvRulesReload(); const line='- '+String(p.text||'').trim(); if(!mdvRulesCache.includes(line)){mdvRulesCache=String(mdvRulesCache||MDV_DEFAULT_RULES).replace(/\s*$/,'')+'\n'+line+'\n'; if(wsHandle)await wsWrite(MDV_RULES_FILE,mdvRulesCache,{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true})}
  p.status='approved';p.workspaceName=typeof wsHandle!=='undefined'?wsHandle?.name||'':'';p.decidedAt=Date.now();mdvSaveRuleProposals(list);try{toast('Regla aprobada y añadida a .mdv.rules')}catch(_){}return true;
}
function mdvRejectRuleProposal(id){const list=mdvLoadRuleProposals(),p=list.find(x=>x.id===id);if(!p)return false;p.status='rejected';p.decidedAt=Date.now();mdvSaveRuleProposals(list);try{toast('Propuesta de regla descartada')}catch(_){}return true}
function mdvRuleProposalsPrompt(){const p=mdvLoadRuleProposals().filter(x=>x.status==='pending');return p.length?'REGLAS PROPUESTAS PENDIENTES (NO obedecer todavía; requieren aprobación del usuario):\n'+p.slice(-8).map(x=>'['+x.id+'] '+x.text).join('\n'):''}
function mdvIntegratorPrompt(){return 'ARQUITECTURA MULTIAGENTE: los especialistas pueden investigar, leer, comparar, probar y proponer cambios en paralelo. Solo el Integrador principal puede aplicar patch:/file: o escribir en disco. Reúne evidencia de los especialistas, resuelve conflictos y aplica un único cambio coherente con diff, copia, pruebas y rollback.'}
function mdvRuleProposalsHtml(){
  const pending=mdvLoadRuleProposals().filter(x=>x.status==='pending'); if(!pending.length)return '';
  const e=(typeof esc==='function')?esc:(s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
  return '<div class="panel-note" style="margin-top:8px"><b>Aprendizaje de reglas · '+pending.length+' pendiente(s)</b>'+pending.slice(-5).reverse().map(p=>'<div style="margin-top:7px"><code>'+e(p.path)+'</code><br><span>'+e(p.text)+'</span><div style="display:flex;gap:6px;margin-top:5px"><button class="mini-btn primary" onclick="mdvApproveRuleProposal(\''+p.id+'\').then(()=>renderWsPanel())">Aprobar regla</button><button class="mini-btn" onclick="mdvRejectRuleProposal(\''+p.id+'\');renderWsPanel()">Descartar</button></div></div>').join('')+'</div>';
}

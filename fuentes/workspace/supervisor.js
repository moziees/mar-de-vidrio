/* ===== SUPERVISOR DETERMINISTA · PROGRESO / RECURSOS / REGRESIONES ===== */
const MDV_SUPERVISOR_KEY='mdv_supervisor_v1';
const MDV_SUPERVISOR_CHECKPOINT='mdv_supervisor_checkpoint_v1';
function mdvStable(v){
  if(Array.isArray(v)) return v.map(mdvStable);
  if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v).sort())if(!/^_auto/.test(k))o[k]=mdvStable(v[k]);return o;}
  return v;
}
function mdvHashText(s){s=String(s||'');let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h.toString(16).padStart(8,'0');}
function mdvSupervisorSnapshot(J){
  if(!J)return null;
  const state={goal:J.goal||'',status:J.status||'',plan:(J.plan||[]).map(p=>[p.text||'',p.st||'']),summary:J.summary||'',files:J.files||[],busquedas:J.busquedas||[]};
  const raw=JSON.stringify(mdvStable(state));
  return {hash:mdvHashText(raw),done:(J.plan||[]).filter(p=>p.st==='hecho').length,total:(J.plan||[]).length,files:(J.files||[]).length,summary:String(J.summary||'').length,at:Date.now()};
}
function mdvSupervisorProgress(before,after){
  if(!before||!after)return {advanced:true,score:1,reasons:['estado inicial']};
  let score=0,reasons=[];
  if(after.done>before.done){score+=4;reasons.push('pasos completados');}
  if(after.files>before.files){score+=3;reasons.push('archivos nuevos/tocados');}
  if(after.summary>before.summary){score+=1;reasons.push('resumen ampliado');}
  if(after.hash!==before.hash){score+=1;reasons.push('estado cambiado');}
  return {advanced:score>0,score,reasons};
}
function mdvSupervisorObserve(J){const now=mdvSupervisorSnapshot(J),prev=J?J._supervisorSnapshot:null,p=mdvSupervisorProgress(prev,now);if(J)J._supervisorSnapshot=now;return p;}
function mdvSupervisorObserveFailure(J,error){
  if(!J)return {action:'retry',changed:true};
  const sig=mdvHashText(String(error?.status||'')+'|'+String(error?.message||error||'').replace(/\s+/g,' ').trim());
  const old=J._supervisorFailure||null,same=!!old&&old.sig===sig;
  J._supervisorFailure={sig,count:same?(old.count||1)+1:1,at:Date.now()};
  if(!same)return {action:'retry',changed:true,count:1};
  if(J._supervisorFailure.count===2){try{if(typeof mdvTradeAlternative==='function')mdvTradeAlternative(J,error);else if(typeof mdvStrategyAlternative==='function')mdvStrategyAlternative(J,error);}catch(_){}return {action:'change-strategy',changed:false,count:2};}
  if(J._supervisorFailure.count>2&&J._supervisorStrategyTried===sig)return {action:'change-strategy',changed:false,count:J._supervisorFailure.count,escalated:true};
  try{if(typeof mdvTradeAlternative==='function')mdvTradeAlternative(J,error);else if(typeof mdvStrategyAlternative==='function')mdvStrategyAlternative(J,error);}catch(_){}return {action:'change-strategy',changed:false,count:J._supervisorFailure.count};
}
function mdvSupervisorMarkStrategy(J){if(J&&J._supervisorFailure)J._supervisorStrategyTried=J._supervisorFailure.sig;}
function mdvSupervisorClearFailure(J){if(J){J._supervisorFailure=null;J._supervisorStrategyTried='';}}
function mdvAdaptiveResourceProfile(){
  let used=0,limit=0,freeRatio=null;
  try{const m=performance?.memory;if(m){used=Number(m.usedJSHeapSize)||0;limit=Number(m.jsHeapSizeLimit)||0;if(limit>0)freeRatio=Math.max(0,Math.min(1,(limit-used)/limit));}}catch(_){ }
  let block=1024*1024;
  if(freeRatio!==null){if(freeRatio>0.60)block=8*1024*1024;else if(freeRatio>0.40)block=4*1024*1024;else if(freeRatio>0.25)block=2*1024*1024;else if(freeRatio>0.12)block=1024*1024;else block=256*1024;}
  return {used,limit,freeRatio,blockBytes:block,cachePressure:freeRatio!==null&&freeRatio<0.18};
}
function mdvAdaptiveBlockSize(min=256*1024,max=8*1024*1024){const n=mdvAdaptiveResourceProfile().blockBytes;return Math.max(min,Math.min(max,n));}
function mdvSupervisorRelievePressure(){
  const p=mdvAdaptiveResourceProfile(); if(!p.cachePressure)return p;
  try{if(typeof mdvRepoWikiCache!=='undefined'&&mdvRepoWikiCache?.files){for(const f of Object.values(mdvRepoWikiCache.files))delete f._text;}}catch(_){ }
  try{if(typeof agentReadCache!=='undefined'&&agentReadCache?.clear)agentReadCache.clear();}catch(_){ }
  return mdvAdaptiveResourceProfile();
}
function mdvSupervisorRegressionScan(path,text){
  const p=String(path||''),s=String(text||''),errors=[];
  if(/64\s*\*\s*1024\s*\*\s*1024/.test(s)&&/(adjunt|python|pdf|sandbox|proyecto)/i.test(s))errors.push('reaparece límite fijo de 64 MiB');
  if(/AGENT_READ_CHARS\s*=\s*32000\b/.test(s))errors.push('reaparece el límite fijo de 32 000 caracteres de lectura');
  if(/function\s+cerrarFrase\s*\(/.test(s))errors.push('reaparece cerrarFrase que podía amputar respuestas');
  if(/Tres\s+respuestas\s+iguales\s+con\s+el\s+mismo\s+estado/i.test(s))errors.push('reaparece pausa por contador fijo de respuestas');
  if(p.endsWith('Mar_de_Vidrio.html')){if(/Chats\s*\d*\s*▸\s*▾|▸\s*▾/.test(s))errors.push('flechas dobles visibles');}
  return {ok:errors.length===0,errors};
}
async function mdvSupervisorInvariantCheck(rel,text,opts={}){
  const out=mdvSupervisorRegressionScan(rel,text);if(!out.ok)return out;
  return {ok:true,errors:[]};
}
async function mdvSupervisorAfterWrite(rel,text,opts={}){
  if(opts.noSupervisor||opts.system)return {ok:true,skipped:true};
  const inv=await mdvSupervisorInvariantCheck(rel,text,opts);
  if(!inv.ok){const reverted=typeof mdvRollbackLastWriteNoPrompt==='function'&&await mdvRollbackLastWriteNoPrompt();throw Error('Supervisor: '+(reverted?'rollback':'sin rollback')+' por regresión/invariante: '+inv.errors.join('; '));}
  if(!opts.noTest&&typeof mdvRunProjectTests==='function'){const t=await mdvRunProjectTests();if(t&&t.ok===false){const reverted=typeof mdvRollbackLastWriteNoPrompt==='function'&&await mdvRollbackLastWriteNoPrompt();throw Error('Supervisor: '+(reverted?'rollback':'sin rollback')+' porque fallaron pruebas: '+(t.results||[]).join(' | '));}}
  try{const J=(typeof currentJob==='function')?currentJob():null;if(J&&typeof mdvStrategyActive==='function'&&typeof mdvStrategyRecord==='function')await mdvStrategyRecord(mdvStrategyActive(J,J.goal||''),{ok:true,evidence:'Escritura validada por supervisor: '+rel,progress:.6});if(J&&typeof mdvTradeEvidence==='function')mdvTradeEvidence(J,{ok:true,capability:'supervisor.verify',evidence:'Escritura validada por supervisor: '+rel,progress:.5});}catch(_){}
  return {ok:true};
}
function mdvSupervisorCheckpoint(J,reason=''){
  if(!J)return null;const cp={version:1,at:Date.now(),reason,jobId:J.id||'',state:mdvSupervisorSnapshot(J),goal:J.goal||'',plan:J.plan||[],summary:J.summary||'',files:J.files||[],auto:{failure:J._supervisorFailure||null,strategy:J._supervisorStrategyTried||''}};
  try{localStorage.setItem(MDV_SUPERVISOR_CHECKPOINT,JSON.stringify(cp));}catch(_){ }
  try{if(typeof mdvLongJobCheckpoint==='function')mdvLongJobCheckpoint(J,reason||'checkpoint del supervisor').catch(()=>{});}catch(_){} return cp;
}
function mdvSupervisorPrompt(J){
  if(!J)return '';const r=mdvAdaptiveResourceProfile(),f=J._supervisorFailure;
  return 'SUPERVISOR DETERMINISTA: conserva capacidades; no uses límites fijos. '+(r.freeRatio===null?'Memoria del navegador no expuesta.':'Memoria libre estimada '+Math.round(r.freeRatio*100)+'%; bloque recomendado '+Math.round(r.blockBytes/1024)+' KiB.')+(f?' Último fallo '+f.count+'x; si se repite cambia estrategia y conserva checkpoint.':'');
}

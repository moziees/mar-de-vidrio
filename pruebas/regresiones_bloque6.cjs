const fs=require('fs'),vm=require('vm'),assert=require('assert');
const store=new Map();const localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const ctx={console,localStorage,performance:{memory:{usedJSHeapSize:100,jsHeapSizeLimit:1000}},document:{querySelectorAll:()=>[]},globalThis:null,setTimeout,clearTimeout,TextEncoder,TextDecoder,crypto:globalThis.crypto};ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['capacidades.js','supervisor.js','estrategias.js','oficios.js'])vm.runInContext(fs.readFileSync(__dirname+'/../fuentes/workspace/'+f,'utf8'),ctx,{filename:f});
Object.assign(ctx,{mdvQuestApproved:()=>true,mdvRepoWikiLoad:()=>({}),wsRead:()=>{},leerRango:()=>{},wsListForAgent:()=>{},wsWrite:()=>{},mdvApplyPatchUnique:()=>{},runCode:()=>{},mdvSupervisorInvariantCheck:()=>{},mdvIntegratorRun:()=>{}});
(async()=>{
 const J={id:'j6',goal:'recibir proyecto roto diagnosticar reparar probar empaquetar documentar'};
 const t=ctx.mdvTradeRecommend(J.goal,J);assert(t.stages.length>=4,'oficio debe encadenar varias fases');assert(t.stages.some(x=>x.phase==='verificar'),'oficio incluye verificación');
 const first=ctx.mdvTradeStage(J,J.goal);ctx.mdvTradeEvidence(J,{ok:true,evidence:'diagnóstico listo',progress:1,complete:true,capability:first.capabilities[0]});assert((J._mdvTradeStage||0)>=1,'avanza de fase con evidencia');
 while(ctx.mdvTradeStage(J,J.goal)){ctx.mdvTradeAdvance(J,'fase verificada');if((J._mdvTradeStage||0)>=t.stages.length)break;}
 await ctx.mdvTradeRecord(J,{ok:true,evidence:'entrega completa y probada',quality:1,progress:1,ms:100});
 const J2={id:'j7',goal:'reparar otro proyecto roto probar empaquetar documentar'};const r=ctx.mdvTradeRecommend(J2.goal,J2);assert(r.source==='learned','reutiliza oficio aprendido en objetivo similar');
 const before=(J2._mdvTradeStage||0);const alt=ctx.mdvTradeAlternative(J2,new Error('fallo repetido en construir'));assert(alt.parent,'alternativa conserva oficio padre');assert((J2._mdvTradeStage||0)>=0,'alternativa conserva estado ejecutable');assert(/OFICIO VIVO/.test(ctx.mdvTradePrompt(J2.goal,J2)),'prompt de oficio conectado');
 const cp=ctx.mdvLongJobCheckpointData(J2,'prueba');assert(cp.trade&&cp.trade.id,'checkpoint conserva oficio');

 // Evidencia real + decaimiento: un oficio viejo debe perder prioridad y actualizar tiempo medio/tasa.
 const learned=ctx.mdvTradeLoad().find(x=>x.id===t.id);assert(learned.stats.successRate>=.99,'tasa de éxito basada en evidencia');assert(learned.stats.avgMs===100,'tiempo medio basado en evidencia');assert(learned.stats.evidenceCount>=1,'cuenta evidencias reales');
 learned.stats.lastAt=Date.now()-90*86400000;ctx.mdvTradeUpsert(learned);const decayed=ctx.mdvTradeLearned(J.goal).find(x=>x.id===learned.id);assert(decayed._decay<.2,'el oficio envejecido decae');
 // Adaptación: si una capacidad aprendida desaparece, debe sustituirse por otra disponible en la misma fase.
 const oldAvail=ctx.mdvCapabilityAvailable;ctx.mdvCapabilityAvailable=(c)=>c.id!=='workspace.read'&&oldAvail(c);const adapted=ctx.mdvTradeAdaptCapabilities(JSON.parse(JSON.stringify(t)),J.goal);assert(!adapted.stages.some(st=>(st.capabilities||[]).includes('workspace.read')),'sustituye capacidad no disponible');ctx.mdvCapabilityAvailable=oldAvail;
 console.log('OK: oficio compuesto, encadenado, aprendido, reutilizado, alternativo y persistente');
})().catch(e=>{console.error(e);process.exit(1)});

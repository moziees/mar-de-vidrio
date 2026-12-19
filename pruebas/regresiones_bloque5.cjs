const fs=require('fs'),vm=require('vm'),assert=require('assert');
const store=new Map();
const localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
const ctx={console,localStorage,performance:{memory:{usedJSHeapSize:100,jsHeapSizeLimit:1000}},document:{querySelectorAll:()=>[]},globalThis:null,setTimeout,clearTimeout,TextEncoder,TextDecoder,crypto:globalThis.crypto};ctx.globalThis=ctx;
vm.createContext(ctx);
for(const f of ['capacidades.js','supervisor.js','estrategias.js'])vm.runInContext(fs.readFileSync(__dirname+'/../fuentes/workspace/'+f,'utf8'),ctx,{filename:f});
// Make probes available for core capabilities.
Object.assign(ctx,{mdvQuestApproved:()=>true,mdvRepoWikiLoad:()=>({}),wsRead:()=>{},leerRango:()=>{},wsListForAgent:()=>{},wsWrite:()=>{},mdvApplyPatchUnique:()=>{},runCode:()=>{},mdvSupervisorInvariantCheck:()=>{},mdvIntegratorRun:()=>{}});
let s=ctx.mdvStrategyCompose('arreglar bug javascript y validar codigo');
assert(s.phases.length>=3,'debe componer varias fases');
assert(s.capabilities.includes('supervisor.verify'),'incluye verificación');
assert(s.capabilities.includes('integrator.write'),'incluye integrador');
(async()=>{
  await ctx.mdvStrategyRecord(s,{ok:true,evidence:'pruebas pasan',progress:1,ms:100});
  const r=ctx.mdvStrategyRecommend('arreglar otro bug javascript y validar codigo');
  assert(r.source==='learned','debe reutilizar estrategia aprendida para objetivo similar');
  const J={id:'j1',goal:'arreglar bug javascript y validar codigo'};J._mdvStrategyActive=r.id;
  const alt=ctx.mdvStrategyAlternative(J,new Error('javascript fallo repetido'));
  assert(alt.parent===r.id,'alternativa conserva procedencia');
  assert.notEqual(alt.id,r.id,'alternativa debe ser distinta');
  assert(/ESTRATEGIA VIVA/.test(ctx.mdvStrategyPrompt(J.goal,J)),'prompt conectado');
  console.log('OK: composición, evidencia, aprendizaje, reutilización y alternativa de estrategia');
})().catch(e=>{console.error(e);process.exit(1)});

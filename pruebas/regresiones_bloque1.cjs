const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const psrc=fs.readFileSync(path.join(root,'fuentes/workspace/proyecto.js'),'utf8');
const asrc=fs.readFileSync(path.join(root,'fuentes/workspace/agente.js'),'utf8');
const msrc=fs.readFileSync(path.join(root,'fuentes/modelos/descarga.js'),'utf8');

// RepoWiki 2.0: grafo directo + impacto inverso.
const store=new Map();
const localStorage={getItem:k=>store.has(k)?store.get(k):null,setItem:(k,v)=>store.set(k,String(v))};
const pctx=vm.createContext({Blob,Date,JSON,String,Number,Object,Array,RegExp,Error,Map,Set,setTimeout,clearTimeout,localStorage,console});
vm.runInContext(psrc+'\nthis.__api={mdvRepoWikiUpdate,mdvRepoWikiLoad,mdvRepoWikiImpact,mdvRepoWikiRebuildGraph,mdvRepoWikiSymbols};',pctx);
pctx.__api.mdvRepoWikiUpdate('a.js','export function alfa(){ return beta(); }');
pctx.__api.mdvRepoWikiUpdate('b.js','export function beta(){ return 1; }');
const rw=pctx.__api.mdvRepoWikiLoad();
assert.equal(rw.v,2);
assert.ok(rw.files['a.js'].dependsOn.includes('b.js'),'a.js debe depender de b.js por llamada beta()');
assert.ok(rw.files['b.js'].calledBy.includes('a.js'),'b.js debe conocer el impacto inverso desde a.js');
assert.ok(pctx.__api.mdvRepoWikiImpact('b.js').affected.includes('a.js'),'impacto debe incluir a.js');

// Contexto elástico: líneas concretas sin leer el archivo completo al prompt.
const actx=vm.createContext({
  Blob,Map,TextDecoder,Uint8Array,Number,String,Math,RegExp,Error,console,
  localStorage:{getItem:()=>null,setItem:()=>{}},
  contextTokensOf:m=>m.ctx||0,
  numCtxOf:m=>m.ctx||0,
  maxTokensOf:m=>m.out||8192,
  restoreWorkspace:()=>{}
});
vm.runInContext(asrc+'\nthis.__api={leerRango,agentBudgetFor};',actx);
const adj=new Map([['adjunto:x',new Blob(['uno\ndos\ntres\ncuatro\ncinco\n'])]]);
(async()=>{
  const r=await actx.__api.leerRango('adjunto:x',2,4,null,adj);
  assert.match(r.text,/2 \| dos/); assert.match(r.text,/4 \| cuatro/); assert.doesNotMatch(r.text,/1 \| uno/);
  const small=actx.__api.agentBudgetFor({ctx:8192,out:2048},[{content:'x'.repeat(2000)}]);
  const large=actx.__api.agentBudgetFor({ctx:1000000,out:32768},[{content:'x'.repeat(2000)}]);
  assert.ok(large>small*20,'el presupuesto debe escalar con el contexto real del modelo');
  assert.ok(!/AGENT_READ_CHARS\s*=/.test(asrc),'no debe quedar el recorte fijo AGENT_READ_CHARS');
  assert.ok(!/Math\.min\(32768/.test(msrc),'no debe quedar un clamp fijo de 32768 en preferencias de tokens/contexto');
  assert.ok(/contextTokensOf\(m\)/.test(msrc),'requestMaxTokens debe usar el contexto real/detectado');
  console.log('OK: RepoWiki 2.0 + grafo de impacto + lectura por líneas + presupuesto dinámico');
})().catch(e=>{console.error(e);process.exit(1)});

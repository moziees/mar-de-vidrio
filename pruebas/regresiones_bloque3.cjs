const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../fuentes/workspace/integrador.js','utf8');
const store={};
const ctx={console,Date,Math,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v)},toast:()=>{},wsHandle:null,mdvLineDiff:(a,b)=>({start:1,removed:String(a).split('\n'),added:String(b).split('\n')}),mdvRulesCache:'BASE\n',MDV_DEFAULT_RULES:'BASE\n',MDV_RULES_FILE:'.mdv.rules',mdvRulesReload:async()=>{},wsWrite:async()=>true};
vm.createContext(ctx);vm.runInContext(src,ctx);
assert.throws(()=>ctx.mdvIntegratorGuard({agent:true}),/solo el Integrador/i);
let wrote=false;ctx.mdvIntegratorRun(async()=>{ctx.mdvIntegratorGuard({agent:true});wrote=true});
setTimeout(async()=>{
 assert.equal(wrote,true);
 ctx.mdvRecordAgentSnapshot('a.js','uno','dos',{jobId:'j1'});
 const p=ctx.mdvObserveManualCorrection('a.js','tres');
 assert(p&&p.status==='pending');
 assert.equal(ctx.mdvLoadRuleProposals().filter(x=>x.status==='pending').length,1);
 await ctx.mdvApproveRuleProposal(p.id);
 assert.equal(ctx.mdvLoadRuleProposals()[0].status,'approved');
 assert(/correcciones manuales/.test(ctx.mdvRulesCache));
 console.log('BLOQUE3 OK');
},0);

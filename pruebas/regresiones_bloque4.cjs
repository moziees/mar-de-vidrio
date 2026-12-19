const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/../fuentes/workspace/capacidades.js','utf8');
const store={};
const scripts=['forjas/videojuegos.js','forjas/musica.js','forjas/pixel.js','forjas/ocr.js','forjas/escuela.js','forjas/narra-y-comunes.js','estudios/ultra-integracion.js','estudios/pixel-integracion.js','redes/nexo.js','galeria/estudio.js'];
const ctx={console,Date,Math,setTimeout,clearTimeout,performance:{memory:{usedJSHeapSize:10,jsHeapSizeLimit:100}},navigator:{hardwareConcurrency:4},
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v)},
 document:{querySelectorAll:()=>scripts.map(src=>({getAttribute:()=>src}))},
 wsHandle:null,models:[{id:'m1',name:'Modelo'}],agentCards:[{id:'a1',nombre:'Programador',keywords:['codigo'],instruccion:'revisa',activo:true}],
 mdvQuestApproved:()=>true,approveJobPlan:()=>{},mdvRepoWikiLoad:()=>({updated:1}),mdvRepoWikiImpact:()=>{},wsRead:async()=>'',leerRango:()=>{},wsListForAgent:()=>{},wsWrite:async()=>{},mdvApplyPatchUnique:()=>{},mdvLineDiff:()=>{},mdvSupervisorInvariantCheck:()=>{},mdvIntegratorRun:async f=>f(),mdvIntegratorGuard:()=>{},webMode:'auto',
 pickAgents:()=>[{a:{id:'a1',nombre:'Programador',instruccion:'revisa',modelo:''}}],getActive:()=>({id:'m1',name:'Modelo'}),chatStreamOrCall:async()=> 'evidencia concreta',mdvAdaptiveResourceProfile:()=>({freeRatio:.5}),
 Worker:function(){},globalThis:null};
ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);
(async()=>{
 let p=ctx.mdvCapabilityPlan('crear un videojuego jugable con codigo');
 assert(p.selected.some(x=>x.id==='forja.videojuegos'),'debe detectar Forja Videojuegos');
 let miss=ctx.mdvCapabilityPlan('cap:teletransporte construir portal');
 assert(miss.missing.includes('teletransporte'),'debe detectar hueco explícito');
 ctx.mdvCapabilityRegister({id:'custom.tele',name:'Tele',tags:['teletransporte']});
 miss=ctx.mdvCapabilityPlan('cap:teletransporte construir portal');
 assert(!miss.missing.includes('teletransporte'),'una capacidad registrada debe cerrar el hueco');
 ctx.mdvCapabilityRecordSync('custom.tele',{ok:true,evidence:'ok',ms:10});
 assert.equal(ctx.mdvCapabilityStats()['custom.tele'].ok,1);
 const J={id:'j1',goal:'crear videojuego',status:'activo',turns:3,plan:[{text:'x',st:'curso'}],summary:'s',files:['a.js']};
 const cp=ctx.mdvLongJobCheckpointData(J,'test');assert.equal(cp.jobId,'j1');assert(cp.capabilities.selected.length>0);
 const run={receipts:[{kind:'file',path:'x.js',ok:true,detail:'releído'}],unresolved:{'prueba:x.js':'fallo'},reviewPending:true,verified:true};
 J.agentRun=run;J.originalGoal='crear videojuego';J.workingGoal='probar jugador';J.reviewFeedback=Array.from({length:12},(_,i)=>({turn:i,model:'Mesa',text:'revisión '+i,at:i}));J.digest=[{turn:1,who:'Tú',text:'continuidad'}];J.digestedUpTo=2;const portable=ctx.mdvLongJobCheckpointData(J,'recibo');assert.equal(portable.agentRun.receipts[0].path,'x.js');assert.notEqual(portable.agentRun,run);
 const recovered={id:J.id,goal:J.goal};assert(ctx.mdvLongJobRestoreInto(recovered,portable));assert.equal(recovered.agentRun.receipts[0].detail,'releído');assert.equal(recovered.agentRun.unresolved['prueba:x.js'],'fallo');assert.equal(recovered.agentRun.verified,false);assert.equal(recovered.agentRun.reviewPending,false);assert.equal(recovered.reviewFeedback.length,12);assert.equal(recovered.digest[0].text,'continuidad');assert.equal(recovered.workingGoal,'probar jugador');assert.equal(recovered.digestedUpTo,2);
 const newer={id:J.id,goal:J.goal,updatedAt:portable.at+1,agentRun:{receipts:[{path:'nuevo.js'}]}};ctx.mdvLongJobRestoreInto(newer,portable);assert.equal(newer.agentRun.receipts[0].path,'nuevo.js');console.log('OK checkpoint portable conserva recibos y fallos, exige nueva revisión y no pisa estado más reciente');
 const out=await ctx.mdvCapabilityDelegate({tag:'codigo',task:'revisa a.js'});assert(/evidencia concreta/.test(out));
 console.log('BLOQUE4 OK');
})().catch(e=>{console.error(e);process.exit(1)});

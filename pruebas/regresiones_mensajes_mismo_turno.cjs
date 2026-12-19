const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../fuentes/memoria/chats.js'),'utf8');
const snip=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j)};
(async()=>{
 let release,started,stops=0,saves=0,calls=0,turns=0;
 const waiting=new Promise(r=>release=r),ready=new Promise(r=>started=r);
 const history=[{role:'user',content:'Trabajo original'}],visible=[],inputs=[],flags={};
 const ctl=new AbortController();
 const ctx=vm.createContext({console,AbortController,chatEpoch:1,currentChatId:'chat1',chatInput:{value:'Trabajo original',style:{}},attachments:[],sendBtn:{classList:{toggle:(k,v)=>flags[k]=v},setAttribute(){}},
   appendMsg:(role,content)=>visible.push({role,content}),mdvHistoryAdd:m=>history.push(m),saveCurrentChat:()=>saves++,clearAttachments(){ctx.attachments.length=0},attachBlockForModel:()=>'',attachImagesForOllama:()=>[],jobAutoOn:false,cancelWebWaits(){},cancelConsoleWaits(){},toast(){stops++},
   wsMode:'auto',wsHandle:null,wsName:'',AGENT_MAX_HOPS:Infinity,appendThinking:()=>({remove(){}}),mdvContextoArchivos:async msgs=>({archivos:new Map(),limpios:msgs.map(x=>({...x}))}),agentBudgetFor:()=>1e5,
   streamInto:async(_th,_m,msgs)=>{inputs.push(msgs.map(x=>({...x})));calls++;if(calls===1){started();await waiting;return {text:'Primera respuesta.',aborted:false}}return {text:'También he recibido tus dos mensajes.',aborted:false}},mdvCortePorTokens:()=>false,extractAgentRequest:()=>null,extractWebRequest:()=>null,extractConsoleRequest:()=>null,extractWorkOps:()=>[],jobActive:()=>false,stripWorkBlocks:s=>s,stripThinking:s=>s,
   sendMessageCore:async()=>{turns++;ctx.chatInput.value='';vm.runInContext('activeAbort=controller;mdvRefreshChatSend()',ctx);ctx.result=await vm.runInContext('modelRespond({name:"Phi",id:"phi"},initial,{epoch:1,agent:true,signal:controller.signal})',ctx);},initial:history.slice(),controller:ctl});
 vm.runInContext(snip('let activeAbort = null;','async function esperarRespuestaChat(')+snip('function mdvVisibleWorkText(','async function streamInto(')+snip('async function modelRespond(','async function runAssistant(')+snip('async function sendMessage(){','/* CONFIG */'),ctx);
 const active=ctx.sendMessage();await ready;assert.equal(flags.stop,true);
 ctx.chatInput.value='Segunda instrucción';vm.runInContext('mdvRefreshChatSend()',ctx);assert.equal(flags.stop,false);assert.equal(flags.ready,true);assert.equal(ctx.sendBtn.title,'Enviar');await ctx.sendMessage();
 ctx.chatInput.value='Tercera instrucción';await ctx.sendMessage();assert.equal(ctl.signal.aborted,false);assert.equal(stops,0);assert.equal(saves,2);assert.equal(turns,1);assert.equal(history.length,3);assert.equal(visible.length,2);
 release();await active;assert.ifError(ctx.result.error);assert.equal(calls,2);assert.equal(ctx.result.reply,'Primera respuesta.\n\nTambién he recibido tus dos mensajes.');assert.equal(inputs[1].filter(m=>m.role==='user').map(m=>m.content).join('|'),'Trabajo original|Segunda instrucción|Tercera instrucción');assert.equal(vm.runInContext('chatBusy',ctx),false);
 // The current inbox must not leak into another chat or duplicate a message already in context.
 assert.equal(vm.runInContext('mdvTurnUnread(2,new Set()).length',ctx),0);assert.equal(vm.runInContext('mdvTurnUnread(1,new Set(mdvTurnInbox.map(x=>x.message))).length',ctx),0);
 vm.runInContext('setChatBusy(true);activeAbort=controller;',ctx);assert.equal(vm.runInContext('mdvTurnInbox.length',ctx),0);await ctx.sendMessage();assert.equal(ctl.signal.aborted,true);assert.equal(stops,1);vm.runInContext('setChatBusy(false)',ctx);
 console.log('PASS dos mensajes adicionales durante una respuesta, persistencia, orden, mismo turno, sin abortar; continuidad posterior; aislamiento de chats y detención explícita.');
})().catch(e=>{console.error(e);process.exit(1)});

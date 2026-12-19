const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const chats=read('fuentes/memoria/chats.js'),models=read('fuentes/modelos/descarga.js'),req=read('fuentes/galeria/estudio.js'),agent=read('fuentes/workspace/agente.js');
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j);};
(async()=>{
 const payloads=[];let replies=[],firstOverflow=false;
 const rules=read('.mdv.rules');
 const J={goal:'Crear una página',originalGoal:'Crear una página',workingGoal:'Crear una página',status:'activo',turns:1,plan:[{text:'Crear una página',st:'pendiente'}],agentRun:{receipts:[],unresolved:{}}};
 const C=vm.createContext({console,URL,Blob,TextDecoder,TextEncoder,AbortController,DOMException,setTimeout,clearTimeout,localNet:{firstMs:0,idleMs:0},mesaSignals:new Set(),isLocalModel:m=>m.type==='ollama',withLocalRetry:async(m,f)=>f(),mdvRulesReload:async()=>{},mdvRulesPrompt:()=>rules,currentJob:()=>J,jobHandoffPacket:()=>null,jobAutoOn:true,wsMode:'auto',wsName:'proyecto',wsHandle:{getDirectoryHandle:()=>{}},webMode:'off',getActive:()=>null,agentReadBudget:()=>1800,
 fetch:async(url,init)=>{
  const body=JSON.parse(init.body);payloads.push(body);
  if(firstOverflow){firstOverflow=false;return new Response(JSON.stringify({error:'request (18000 tokens) exceeds the available context size (8192 tokens), try increasing it'}),{status:400});}
  const t=replies.shift()||'Respuesta de prueba';return new Response(body.stream?JSON.stringify({message:{content:t},done:false})+'\n'+JSON.stringify({done:true,done_reason:'stop'})+'\n':JSON.stringify({message:{content:t},done:true,done_reason:'stop'}),{status:200});
 }});
 for(const name of ['profileHandshakePrompt','bibliotecaPrompt','agentSystemPrompt','agentMemoryPrompt','webSystemPrompt','consoleSystemPrompt','hfCatalogRelevant','wsSystemPrompt'])C[name]=()=>null;
 for(const name of ['wsListForAgent','wsGlobAgent','wsGrepAgent','buscarEnProyecto','agentReadFile','wsBuscarTextoAgente','wsRangoTextoAgente','wsLineasTextoAgente','wsWrite','mdvApplyPatch','aiConsoleExec'])C[name]=()=>{};
 vm.runInContext(part(models,'let enginePrefs = {}','function loadJobs(')+part(models,'function workSystemPrompt(','function renderJobPanel(')+part(agent,'function extractAgentRequest(','function wsIsHiddenPath(')+part(agent,'function mdvAutonomyCatalog(','/* Las lecturas y consultas también dejan evidencia persistente.')+part(req,'function buildRequest(','async function chromeChat(')+part(chats,'function withSystemPrompts(','let activeAbort = null;')+part(chats,'function mdvVisibleWorkText(','async function streamInto('),C);
 C.m={id:'local:ollama:mdv-test',engine:'ollama',type:'ollama',model:'mdv-test',url:'http://127.0.0.1:11434/api/chat',contextWindow:8192};
 const huge='FORJAS INTEGRADAS REALES DE MAR DE VIDRIO\n'+'catálogo y sintaxis extensa '.repeat(4000);
 const original=[{role:'system',content:huge},{role:'user',content:'HOLA QUE QUIERES ACER?'},{role:'assistant',content:'HOLA QUE QUIERES ACER?'},{role:'user',content:'QUE PUEDES ACER?'},{role:'assistant',content:'HOLA QUE QUIERES ACER?'},{role:'user',content:'TRABAJA'},{role:'user',content:'[Continuar trabajo]'},{role:'user',content:'QUE',mdvTurnInput:true}];
 C.messages=original;const snapshot=JSON.stringify(original);
 assert.equal(vm.runInContext('numCtxOf(m)',C),0);
 assert.equal(await vm.runInContext('chatStreamOrCall(m,messages,false,true,()=>{},undefined,true,()=>{},true)',C),'Respuesta de prueba');
 assert.equal(payloads.length,1);assert(payloads[0].messages.at(-1).content==='QUE');assert(payloads[0].messages.reduce((n,x)=>n+x.content.length+32,0)<8192*3.2);assert.equal(JSON.stringify(C.messages),snapshot);
 assert(payloads[0].options.num_predict>0);
 // El contexto conocido por el motor se usa también en una tarea, aunque no haya num_ctx manual.
 C.work=[{role:'system',content:vm.runInContext('mdvAutonomyPrompt(currentJob(),{agent:true,allowConsole:true})',C)},...original,{role:'user',content:'No toques las Forjas y conserva el diseño.',mdvAuthorInput:true,mdvTurnInput:true}];
 const originalWork=JSON.stringify(C.work);
 assert.equal(await vm.runInContext('chatStreamOrCall(m,work,false,true,()=>{},undefined,true,()=>{},false)',C),'Respuesta de prueba');
 const workText=payloads.at(-1).messages.map(x=>x.content).join('\n');assert(workText.includes(rules));assert(workText.includes(J.originalGoal));assert(workText.includes('No toques las Forjas y conserva el diseño.'));assert(workText.includes('Herramientas disponibles:'));assert.equal(JSON.stringify(C.work),originalWork);
 // Motor sin capacidad publicada: aprende la real por un HTTP 400, reduce contexto redundante y no pide más RAM.
 C.unknown={...C.m,model:'nuevo',contextWindow:undefined};C.agentSystemPrompt=()=>({role:'system',content:'Instrucciones repetidas '+('catálogo '.repeat(8000))});firstOverflow=true;
 C.long=[{role:'user',content:'Analiza el contexto anterior y responde a la pregunta.'}];
 assert.equal(await vm.runInContext('chatStreamOrCall(unknown,long,false,true,()=>{},undefined,true,()=>{},true)',C),'Respuesta de prueba');
 assert.equal(payloads.at(-1).options.num_ctx,8192);assert(payloads.at(-1).messages.reduce((n,x)=>n+x.content.length+32,0)<payloads.at(-2).messages.reduce((n,x)=>n+x.content.length+32,0));assert.equal(vm.runInContext('numCtxOf(unknown)',C),0);
 // El saludo y la consulta de capacidades no llevan el catálogo gigantesco por delante.
 C.agentSystemPrompt=()=>null;C.messages=[{role:'system',content:huge},{role:'user',content:'QUE PUEDES ACER?'}];replies=['QUE PUEDES ACER?','Puedo ayudarte a programar.'];let visible='';C.delta=x=>{visible+=x};C.restart=()=>{visible=''};
 assert.equal(await vm.runInContext('chatStreamOrCall(m,messages,false,true,delta,undefined,true,restart,true)',C),'Puedo ayudarte a programar.');assert.equal(visible,'Puedo ayudarte a programar.');assert(payloads.at(-1).messages.reduce((n,x)=>n+x.content.length,0)<2000);
 replies=['QUE PUEDES ACER?','QUE PUEDES ACER?'];await assert.rejects(vm.runInContext('chatStreamOrCall(m,messages,false,true,delta,undefined,true,restart,true)',C),e=>e.code==='MDV_MODEL_ECHO');assert.equal(visible,'');
 // Reproducción del registro del autor: HOLI, respuesta con eco + instrucciones,
 // y aclaración escrita sin espacio. Ningún libro, perfil o catálogo se borra.
 const greeting='HOLI';
 const dump='HOLI\n\n---\n**CONTEXTO DE ARCHIVOS DE MAR DE VIDRIO**\n**Sandbox de ejecución del navegador/Pyodide**\nPython puede mostrar /home/pyodide.\n**Carpeta PC/USB concedida por el usuario**';
 const dump2='HOLI\nSOLOTE DIJE HOLA\n**Continuidad del conocimiento**\n**CONTEXTO DE ARCHIVOS DE MAR DE VIDRIO**\n**Sandbox de ejecución del navegador/Pyodide**';
 C.profileHandshakePrompt=()=>({role:'system',content:'CONTEXTO DEL PERFIL «Usuario»'});
 C.bibliotecaPrompt=()=>({role:'system',content:'Documento de biblioteca no pertinente al saludo'});
 C.mdvMemPrompt=()=>({role:'system',content:'Memoria interna extensa no pertinente al saludo'});
 C.messages=[{role:'system',content:huge},{role:'user',content:greeting}];
 let start=payloads.length;replies=[dump,'¡Hola! ¿Cómo estás?'];visible='';
 assert.equal(await vm.runInContext('chatStreamOrCall(m,messages,false,true,delta,undefined,true,restart,true)',C),'¡Hola! ¿Cómo estás?');
 assert.equal(payloads.length,start+2);assert.equal(visible,'¡Hola! ¿Cómo estás?');
 assert.deepEqual(payloads[start].messages,[{role:'system',content:'OBJETIVO ORIGINAL DEL AUTOR: Crear una página\nResponde en español al saludo informal del usuario.'},{role:'user',content:'HOLI'}]);
 for(const body of payloads.slice(start)){assert(body.messages.map(x=>x.content).join(' ').length<350);assert(!body.messages.some(x=>/CONTEXTO DE ARCHIVOS|CONTEXTO DEL PERFIL|biblioteca no pertinente|Memoria interna extensa/.test(x.content)));}
 C.messages=[{role:'system',content:huge},{role:'user',content:greeting},{role:'assistant',content:dump},{role:'user',content:'SOLK'},{role:'user',content:'SOLOTE DIJE HOLA'}];
 const greetingHistory=JSON.stringify(C.messages);start=payloads.length;replies=[dump2,'Perdona, ¡hola!'];visible='';
 assert.equal(await vm.runInContext('chatStreamOrCall(m,messages,false,true,delta,undefined,true,restart,true)',C),'Perdona, ¡hola!');
 assert.equal(visible,'Perdona, ¡hola!');assert.equal(JSON.stringify(C.messages),greetingHistory);
 for(const body of payloads.slice(start))assert(!body.messages.some(x=>x.content.includes('CONTEXTO DE ARCHIVOS DE MAR DE VIDRIO')));
 const realJob=C.currentJob;C.currentJob=()=>({status:'activo',goal:'Proyecto del navegador',originalGoal:'Proyecto del navegador',turns:0,plan:[]});
 C.messages=[{role:'user',content:'HOLI'}];replies=['Hola! ¿Cómo estás?'];start=payloads.length;
 assert.equal(await vm.runInContext('chatStreamOrCall(m,messages,false,true,()=>{},undefined,true,()=>{},true)',C),'Hola! ¿Cómo estás?');
 assert.deepEqual(payloads[start].messages,[{role:'system',content:'Responde en español al saludo informal del usuario.'},{role:'user',content:'HOLI'}]);
 C.messages=[{role:'user',content:'HOLI'},{role:'assistant',content:dump},{role:'user',content:'SOLK'},{role:'user',content:'SOLOTE DIJE HOLA'}];replies=['¡Hola! ¿Cómo estás?'];start=payloads.length;
 assert.equal(await vm.runInContext('chatStreamOrCall(m,messages,false,true,()=>{},undefined,true,()=>{},true)',C),'¡Hola! ¿Cómo estás?');
 assert.deepEqual(payloads[start].messages,[{role:'system',content:'Responde en español al saludo informal del usuario.'},{role:'user',content:'Solo te dije hola.'}]);
 assert.equal(C.messages.at(-1).content,'SOLOTE DIJE HOLA');C.currentJob=realJob;
 assert.equal(vm.runInContext('mdvLocalEcho("Hola",[{role:"user",content:"HOLA"}])',C),false);
 assert.equal(vm.runInContext('mdvLocalEcho("Solo te dije hola. ¿Cómo estás?",[{role:"user",content:"SOLOTE DIJE HOLA"}])',C),true);
 C.dump=dump;C.greeting=greeting;assert.equal(vm.runInContext('mdvLocalEcho(dump,[{role:"user",content:greeting}])',C),true);
 C.messages=[{role:'user',content:'HOLI'},{role:'assistant',content:dump},{role:'user',content:'¿Qué es una función?'}];
 assert.equal(vm.runInContext('mdvLocalDialogueHistory(messages).length',C),2);
 C.messages=[{role:'user',content:'HOLI'}];replies=[dump,dump];visible='';
 await assert.rejects(vm.runInContext('chatStreamOrCall(m,messages,false,true,delta,undefined,true,restart,true)',C),e=>e.code==='MDV_MODEL_ECHO');assert.equal(visible,'');
 // No se oculta una respuesta legítima a una consulta explícita sobre las instrucciones.
 C.messages=[{role:'user',content:'Explica el contexto de archivos de Mar de Vidrio y el sandbox de ejecución del navegador/Pyodide.'}];
 assert.equal(vm.runInContext('mdvLocalEcho("Contexto de archivos de Mar de Vidrio: el sandbox de ejecución del navegador/Pyodide es distinto del disco.",messages)',C),false);
 C.messages=[{role:'user',content:'HOLI',attachments:[{name:'datos.txt'}]}];assert.equal(vm.runInContext('mdvLocalLeanDialogue(m,messages,true)',C),null);
 C.messages=[{role:'system',content:'MODO TRABAJO AUTÓNOMO · objetivo: programar una web'},{role:'user',content:'HOLI'}];assert.equal(vm.runInContext('mdvLocalLeanDialogue(m,messages,false)',C),null);
 // El mismo turno y su objetivo se conservan; no arranca una segunda tarea por «TRABAJA».
 assert(models.includes('function mdvResumeChatJob('));assert(!chats.includes('if(resumeOnly)'));assert(!chats.includes('resumeOnly')); 
 const job={id:'a',status:'activo',goal:'Crear página',turns:4,plan:[{text:'prueba',st:'pendiente'}],agentRun:{receipts:[{ok:true}]}};
 const oldState=JSON.stringify(job),queue=['a','b'];let kicks=0;
 const state=vm.createContext({currentJobId:'a',jobAutoOn:false,jobAutoId:'a',jobAutoPaused:true,jobAutoQueue:queue,jobAutoPos:0,autoGeneration:0,autoFailures:3,autoExpected:{folder:'original'},wsHandle:{name:'otra carpeta'},saveAutoQueue(){},renderJobPanel(){},renderWsPanel(){},retryAuto(){kicks++}});
 vm.runInContext(part(models,'function mdvResumeChatJob(','function toggleJobAuto('),state);
 assert.equal(state.mdvResumeChatJob(job),true);assert.equal(state.mdvResumeChatJob(job),true);assert.equal(kicks,1);assert.equal(JSON.stringify(job),oldState);assert.equal(state.autoExpected.folder,'original');assert.equal(state.jobAutoQueue,queue);
 console.log('PASS contexto efectivo automático 8192, recuperación de exceso con el contexto real, reglas/objetivo intactos, eco no aceptado como éxito, reintento sin mensajes ficticios. HTTP simulado.');
})().catch(e=>{console.error(e);process.exitCode=1;});

const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const chats=read('fuentes/memoria/chats.js'),models=read('fuentes/modelos/descarga.js'),agent=read('fuentes/workspace/agente.js'),req=read('fuentes/galeria/estudio.js');
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j);};
(async()=>{
 const rules=read('.mdv.rules'),payloads=[];
 const J={id:'phi-test',goal:'Crear y probar una página HTML con JavaScript',originalGoal:'Crear y probar una página HTML con JavaScript',workingGoal:'Crear y probar una página HTML con JavaScript',status:'activo',turns:4,plan:[{text:'Crear estructura',st:'hecho'},{text:'Probar y corregir',st:'curso'}],summary:'La estructura está guardada. Falta prueba.',reviewFeedback:Array.from({length:18},(_,i)=>({turn:i+1,model:'Gemini',text:'Revisión '+i+' · '+(i===0?'instrucción antigua conservada':'resultado')+'\n'+('"evidencia"\\\n'.repeat(i===0?250:8)),at:i+1})),agentRun:{receipts:[{kind:'file',path:'index.html',ok:true,detail:'Escritura comprobada'}],unresolved:{'prueba:index.html':'Falta prueba'},pendingExecutable:['index.html']}};
 const C=vm.createContext({console,URL,Blob,TextDecoder,TextEncoder,AbortController,DOMException,setTimeout,clearTimeout,localNet:{firstMs:0,idleMs:0},mesaSignals:new Set(),isLocalModel:()=>true,withLocalRetry:async(m,f)=>f(),mdvRulesReload:async()=>{},mdvRulesPrompt:()=>rules,currentJob:()=>J,jobHandoffPacket:()=>null,jobAutoOn:true,wsMode:'auto',wsName:'proyecto',wsHandle:{getDirectoryHandle:()=>{}},webMode:'off',getActive:()=>null,agentReadBudget:()=>1800,
 fetch:async(url,init)=>{
  const body=JSON.parse(init.body);payloads.push(body);assert.equal(body.model,'phi4-mini:q4_k_m');assert.equal(body.options.num_ctx,4096);assert.equal(body.options.num_predict,512);
  if(payloads.length===1)return new Response(JSON.stringify({error:'request (4200 tokens) exceeds the available context size (4096 tokens), try increasing it'}),{status:400});
  return new Response(body.stream?'{"message":{"content":"Respuesta de prueba"},"done":false}\n{"done":true,"done_reason":"stop"}\n':JSON.stringify({message:{content:'Respuesta de prueba'},done:true,done_reason:'stop'}),{status:200});
 }});
 for(const name of ['profileHandshakePrompt','bibliotecaPrompt','agentSystemPrompt','agentMemoryPrompt','webSystemPrompt','consoleSystemPrompt','hfCatalogRelevant','wsSystemPrompt'])C[name]=()=>null;
 for(const name of ['wsListForAgent','wsGlobAgent','wsGrepAgent','buscarEnProyecto','agentReadFile','wsBuscarTextoAgente','wsRangoTextoAgente','wsLineasTextoAgente','wsWrite','mdvApplyPatch','aiConsoleExec'])C[name]=()=>{};
 vm.runInContext(part(models,'let enginePrefs = {}','function loadJobs(')+part(models,'function workSystemPrompt(','function renderJobPanel(')+part(agent,'function extractAgentRequest(','function wsIsHiddenPath(')+part(agent,'function mdvAutonomyCatalog(','/* Las lecturas y consultas también dejan evidencia persistente.')+part(req,'function buildRequest(','async function chromeChat(')+part(chats,'function withSystemPrompts(','let activeAbort = null;')+part(chats,'function mdvVisibleWorkText(','async function streamInto('),C);
 vm.runInContext(read('forjas/videojuegos/fisica-colisiones.js')+read('forjas/contrato-oro.js'),C);
 C.m={id:'ollama-test',engine:'ollama',type:'ollama',model:'phi4-mini:q4_k_m',url:'http://127.0.0.1:11434/api/chat',maxTokens:8192};
 vm.runInContext('enginePrefs[mdvEnginePrefsKey(m)]={numCtx:4096,maxTokens:512}',C);
 const original=[...Array.from({length:40},(_,i)=>({role:i%2?'assistant':'user',content:'Historial conservado '+i+' '+('datos '.repeat(700))})),{role:'user',content:'Mantén el diseño y no toques las Forjas.',mdvAuthorInput:true,mdvTurnInput:true},{role:'user',content:'Añade la prueba de suma.',mdvAuthorInput:true,mdvTurnInput:true},{role:'user',content:'[Recibo real] '+('operación registrada '.repeat(170))}];
 C.messages=[{role:'system',content:vm.runInContext('mdvAutonomyPrompt(currentJob(),{agent:true,allowConsole:true})',C)},...original];
 const before=JSON.stringify(C.messages);
 const first=await vm.runInContext('chatStreamOrCall(m,messages,false,true,()=>{},undefined,true,()=>{})',C);
 assert.equal(first,'Respuesta de prueba');assert.equal(payloads.length,2,'reintento por tamaño real del proveedor');
 const bytes=x=>x.messages.reduce((n,m)=>n+m.content.length+32,0);assert(bytes(payloads[1])<bytes(payloads[0]));
 for(const p of payloads){const all=p.messages.map(x=>x.content).join('\n');assert(all.includes(rules));assert(all.includes(J.originalGoal));assert(all.includes('Mantén el diseño y no toques las Forjas.'));assert(all.includes('Añade la prueba de suma.'));assert(all.includes('Herramientas disponibles:'));assert(all.includes('forja'));assert(!p.messages.some(x=>'mdvAuthorInput'in x||'mdvTurnInput'in x));}
 assert.equal(JSON.stringify(C.messages),before);assert.equal(vm.runInContext('numCtxOf(m)',C),4096);assert.equal(vm.runInContext('maxTokensOf(m)',C),512);
 assert.equal(await vm.runInContext('chatCall(m,messages,false,true,undefined,true,true)',C),'Respuesta de prueba');assert.equal(payloads[2].options.num_ctx,4096);
 console.log('OK transporte real de la app (HTTP simulado): 4096/512 conservados, reglas literales y dos instrucciones del autor intactas, reducción tras 400 sin aumentar RAM. Tamaños de los envíos: '+payloads.map(bytes).join(', '));
 const allReviews=vm.runInContext('mdvWorkReviewWindow(currentJob(),100000)',C);assert.equal(allReviews.lines.length,18);assert.equal(allReviews.omitted,0);
 const small=vm.runInContext('mdvWorkReviewWindow(currentJob(),500)',C);assert(small.omitted>0);
 let offset=0,charOffset=0,all=new Map(),iterations=0;
 do{
  C.stateRequest={action:'state',field:'reviews',offset,charOffset};const raw=vm.runInContext('mdvAutonomyTaskTool(stateRequest,currentJob())',C);assert(raw.length<=1416);const page=JSON.parse(raw);assert.equal(page.total,18);for(const row of page.rows){const prev=all.get(row.index)||'';assert.equal(prev.length,row.charOffset);all.set(row.index,prev+row.text);}
  if(!page.next)break;({offset,charOffset}=page.next);assert(++iterations<150,'paginación sin progreso');
 }while(true);
 for(let i=0;i<18;i++)assert.equal(all.get(i),JSON.stringify(J.reviewFeedback[i]));
 const view=vm.runInContext('mdvAutonomyCatalogView(mdvAutonomyCatalog({agent:true,allowConsole:true}),"aabb",0,900)',C);assert(view.items.some(x=>x.id==='videojuegos.fisica.aabb'));
 assert.equal(vm.runInContext('mdvToolRequestToLegacy({name:"Tools",args:{query:"aabb",offset:1}}).block',C),'```herramientas:{"query":"aabb","offset":1}```');
 console.log('OK 18 revisiones recuperadas íntegramente por páginas, incluyendo comillas y saltos; catálogo de capacidades reales consultable por nombre.');
 C.longMessages=[C.messages[0],{role:'user',content:'x'.repeat(20000),mdvAuthorInput:true,mdvTurnInput:true}];assert.throws(()=>vm.runInContext('mdvCompactLocalWorkContext(m,longMessages,[],currentJob(),{agent:true,allowConsole:true})',C),e=>e.code==='MDV_CONTEXT_CAPACITY');
 console.log('OK una orden mayor que la capacidad física no se amputa ni cambia las preferencias del autor. No se ha ejecutado inferencia Phi real.');
})().catch(e=>{console.error(e);process.exitCode=1;});

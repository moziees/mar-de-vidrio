const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8'),s=read('core/runtime.js');
function part(a,b){const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j)}
const db=new Map(),notes=[],fields={nexoTexto:{value:''},nexoEnlace:{value:''}};
const c={Blob,URL,Date,Map,Set,crypto:require('node:crypto').webcrypto,AbortController,DOMException,console,
 document:{readyState:'loading',addEventListener(){},getElementById:id=>fields[id]},localStorage:{getItem:()=>null},wsMode:'auto',wsHandle:null,chatEpoch:0,currentChatId:'uno',
 redDatos:()=>({muro:[{texto:'El mar',id:'post-1'}]}),confirm:()=>false,toast(){},renderEstudio(){},
 galeriaItems:[],galIdbPut:async it=>db.set(it.uid,structuredClone(it)),galTransaction:async(_,fn)=>fn(db),
 currentJob:()=>null,attachments:[],chatInput:{value:'',style:{}},attachBlockForModel:()=>'',attachImagesForOllama:()=>[],clearAttachments(){},
 sendBtn:{classList:{remove(){}}},appendMsg:(_,t)=>notes.push(t),mdvHistoryAdd(){},saveCurrentChat(){},mdvOrdenPubliForge:()=>null,
 appendThinking:()=>({remove(){}}),appendWebActivity:()=>({remove(){}}),mdvContextoArchivos:async m=>({archivos:new Map(),limpios:m}),
 AGENT_MAX_HOPS:Infinity,agentBudgetFor:()=>4096,extractAgentRequest:()=>null,extractWebRequest:()=>null,extractConsoleRequest:()=>null,
 mdvCortePorTokens:()=>false,extractWorkOps:()=>[],jobActive:()=>false,stripWorkBlocks:s=>s,stripThinking:s=>s};
c.window=c;vm.createContext(c);
vm.runInContext(read('redes/nexo.js')+read('fuentes/workspace/aplicaciones.js')+part('async function galGuardar(','async function galBorrar(')+part('async function sendMessageCore(','function mdvSendAutonomous(')+part('function mdvExtractToolRequest(','function mdvToolKey(')+part('async function modelRespond(','async function runAssistant(')+part('const BIBLIO_STOP','function renderBiblioEstado')+part('function biblioBuscar(','function bibliotecaPrompt'),c);
const send=async value=>{c.chatInput.value=value;await c.sendMessageCore();return notes.at(-1)};
(async()=>{
 assert.match(await send('Pasa la última publicación del muro a Nexo'),/Sin publicar/);
 assert.equal(fields.nexoTexto.value,'El mar');
 assert.match(await send('Guarda Nexo en Galería'),/releído/);
 const [item]=db.values();assert.equal(item.sourceRef.id,'post-1');assert.equal(JSON.parse(await item.blob.text()).texto,'El mar');
 assert.match(await send('Busca en galería nexo'),new RegExp(item.uid));
 fields.nexoTexto.value='';await send('Pasa pieza '+item.uid+' a Nexo');assert.equal(fields.nexoTexto.value,'El mar');
 assert.match(await send('Prepara en Nexo: otro'),/Cancelado/);assert.equal(fields.nexoTexto.value,'El mar');
 c.wsMode='read';assert.match(await send('Guarda Nexo en Galería'),/Solo leer/);assert.equal(db.size,1);
 c.wsMode='auto';c.biblio={activa:true,N:1,docs:[{toks:['mar'],tf:new Map([['mar',1]])}],df:new Map([['mar',1]]),trozos:[{f:'libro',t:'Texto del mar'}]};
 assert.match(await send('Busca en biblioteca mar'),/Texto del mar/);
 console.log('OK chat directo, Muro, Nexo, Galería, Biblioteca, cancelar y Solo leer');
 let calls=0;
 c.streamInto=async(_t,_m,msgs)=>{
   calls++;assert(calls<=3);
   if(calls===3){assert(msgs.some(x=>x.content.includes('"verificado":true')));return {text:'Terminado'};}
   return {text:'```tool:{"name":"Aplicacion","args":{"accion":"galeria.guardar","texto":"Mar de Vidrio","nombre":"obra"}}```'};
 };
 const res=await c.modelRespond({name:'Prueba'},[{role:'user',content:'Guarda un texto en la Galería'}],{agent:true,conversation:true});
 assert.ifError(res.error);assert.equal(res.reply,'Terminado');assert.equal(db.size,2);
 c.galIdbPut=async()=>{throw Error('cuota')};assert.match(await send('Guarda Nexo en Galería'),/temporal/);assert.equal(db.size,2);
 console.log('OK modelo simulado recibe confirmación de lectura, sin duplicados ni falso guardado');
})().catch(e=>{console.error(e);process.exitCode=1});
(async()=>{
 const options={...c,wsMode:'auto',wsHandle:null,mdvModoForjasPC:true,chatInput:{value:'Crea un relato y guárdalo en la Galería',style:{}},actualizarLecturasAgente(){},agentMem:{},mdvStartAutonomousJob:()=>assert.fail('Tarea inesperada'),mdvFollowLocalTask:()=>null,
 mdvPeticionBusquedaLocal:()=>null,mesaModels:[],smartMesaOn:false,getActive:()=>({id:'sim'}),biblio:{activa:false},esperarRespuestaChat:async()=>({sources:[]}),
 mdvHistoryAdd:m=>{options.last=m},runAssistant:async(m,e,o)=>{assert(o.conversation);options.started=options.last.content}};
 vm.createContext(options);
 vm.runInContext(read('fuentes/workspace/aplicaciones.js')+part('async function sendMessageCore(','function mdvSendAutonomous('),options);
 await options.sendMessageCore();assert.match(options.started,/relato/);
 assert.equal(options.mdvAppInterna('Corrige el código de la Galería'),false);
 console.log('OK encargo interno sin pedir carpeta de PC');
 const m={id:'custom:1',url:'https://example.invalid/v1/chat/completions',type:'openai',model:'modelo-prueba',key:'clave-ficticia'};
 const calls=[],t={performance,print(){},refreshModelUI(){},fetch:async(url,init)=>{calls.push({url,init});return {ok:true,status:200,text:async()=>'{"choices":[{"message":{"content":"OK"}}]}'}}};
 vm.createContext(t);vm.runInContext(part('function buildRequest(','async function chromeChat(')+part('async function testConnection(','/* CHAT + MESA */'),t);
 await t.testConnection(m);assert.equal(calls.length,1);const {url,init}=calls[0];
 assert.equal(url,m.url);assert.equal(init.headers.Authorization,'Bearer clave-ficticia');
 assert.deepEqual(JSON.parse(init.body),{model:m.model,messages:[{role:'user',content:'Di OK'}],max_tokens:10});
 assert.equal(m._st,'ok');console.log('OK Probar: una solicitud aislada con clave ficticia, sin historial ni archivos, transporte simulado');
})().catch(e=>{console.error(e);process.exitCode=1});
(async()=>{
 const items=new Map(),evidence=[];
 const q={Blob,crypto:c.crypto,mdvAutonomyPending:()=>new Set(),mdvAutonomyReadOnlyReport:()=>false,galTransaction:async(_,f)=>f(items),MDVTIMERegistro:{list:async()=>evidence,append:async()=>{}}};
 vm.createContext(q);vm.runInContext(read('fuentes/workspace/aplicaciones.js')+read('fuentes/workspace/agente.js').split('async function mdvAutonomyVerifyDelivery(').map((a,i)=>i?'async function mdvAutonomyVerifyDelivery('+a:'').join(''),q);
 const blob=new Blob(['AB']),proof={uid:'a',guardado:true,verificado:true,bytes:2,huella:await q.mdvAppHuella(blob)};
 const job={id:'j',agentRun:{}};
 items.set('a',{uid:'a',blob});
 for(const [path,data] of [['galeria.guardar',proof],['galeria.buscar',{consulta:true}]])evidence.push({jobId:'j',phase:'operación',receipt:{kind:'aplicacion',path,ok:true,detail:JSON.stringify(data)}});
 assert(await q.mdvAutonomyVerifyDelivery(job));
 items.set('a',{uid:'a',blob:new Blob(['CD'])});assert.equal(await q.mdvAutonomyVerifyDelivery(job),false);
 console.log('OK entrega verificada tras consulta y rechazo si cambia el contenido manteniendo el tamaño');
})().catch(e=>{console.error(e);process.exitCode=1});

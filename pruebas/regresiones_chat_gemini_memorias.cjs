const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const slice=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i);return s.slice(i,j)};
const chat=read('fuentes/memoria/chats.js'),req=read('fuentes/galeria/estudio.js'),jobsSrc=read('fuentes/modelos/descarga.js'),profiles=read('fuentes/memoria/perfiles.js'),agent=read('fuentes/workspace/agente.js');
const c=vm.createContext({});
const baseSrc=read('fuentes/core/chat-base.js');
const baseSlice=slice(baseSrc,'const modelosWorkersAI','const localScan = {};')+slice(baseSrc,'function providerRequestUrl(','function editEntry(');
vm.runInContext(baseSlice+slice(req,'function buildRequest(','async function chromeChat(')+slice(chat,'function stripThinking(','async function chatStream('),c);
const m={type:'gemini',url:'https://example.test',model:'test'};
const msgs=[{role:'system',content:'Instrucciones'},{role:'user',content:'hola'},{role:'user',content:'que'},{role:'user',content:'hola que te apetece acer?'},{role:'user',content:'holy'}];
const body=c.buildRequest(m,msgs,1024).body;
assert.equal(body.systemInstruction.parts[0].text,'Instrucciones');assert.equal(body.contents[0].parts.map(p=>p.text).join(''),'hola\n\nque\n\nhola que te apetece acer?\n\nholy');
const event={candidates:[{content:{parts:[{thought:true,text:'borrador interno'},{text:'¡Hola!'}]}}]};assert.equal(c.streamDelta(m,event),'¡Hola!');assert.equal(c.streamDeltaFromFull(m,event),'¡Hola!');assert.equal(c.streamDelta(m,{candidates:[{content:{parts:[{thought:true,text:'solo pensamiento'}]}}]}),'');
assert(chat.includes("if(typeof agentMem!=='undefined')agentMem.goal=text;"));assert(!chat.includes('if(!agentMem.goal) agentMem.goal'));
const j1={id:'j1',goal:'Crear web',status:'activo',chatId:'c1',turns:3,summary:'CSS terminado',plan:[{text:'probar',st:'pendiente'}]},j2={id:'j2',goal:'Crear juego',status:'activo',chatId:'c1'};
const k=vm.createContext({jobs:[j1,j2],currentJobId:'',currentChatId:'c2',loadChats:()=>[{id:'c1'}],openChat:()=>{k.currentJobId='j2';k.currentChatId='c1'},saveJobs(){},renderJobPanel(){},renderWsPanel(){},toast(){},history:Array.from({length:15},(_,i)=>({role:'user',content:'mensaje '+i})),currentJob:()=>null,jobContextChars:()=>10000,agentMem:{goal:'hola',files:[]},mdvMemLeer:()=>({items:[]}),mdvMemPorTipo:()=>({})});
vm.runInContext(slice(jobsSrc,'function openJob(','async function runJobTurn(')+slice(jobsSrc,'function jobContextMessages(','function workSystemPrompt(')+slice(agent,'function agentMemoryPrompt(','function agentSystemPrompt(')+slice(read('memoria/indice.js'),'function mdvMemPrompt(','function mdvMemPintaCorazon('),k);
k.openJob('j1',true);assert.equal(k.currentJobId,'j1');assert.equal(k.currentChatId,'c1');assert.equal(k.jobContextMessages().length,15);assert.equal(k.agentMemoryPrompt(),null);
assert.equal(k.mdvMemPrompt([{role:'user',content:'hola'}]),null);const recall=k.mdvMemPrompt([{role:'user',content:'retoma Crear web'}]);assert(recall.content.includes('CSS terminado'));assert(recall.content.includes('probar'));assert(!recall.content.includes('Crear juego'));
assert(profiles.includes("if(!snap.jobId && p.jobId && jobs.some(j=>j.id===p.jobId))"));
k.currentJob=()=>j1;
k.ensureJobDigest=()=>{};
j1.reviewFeedback=[{turn:3,model:'Gemini',at:31,text:'Revisión guardada íntegra'}];
k.history=[
  {role:'assistant',content:'Revisión guardada íntegra',deliveredAt:30},
  {role:'assistant',content:'Revisión guardada íntegra',deliveredAt:31},
  {role:'user',content:'Continúa con la prueba'},
];
assert.equal(k.jobContextMessages().length,3);
const activeContext=k.jobContextMessages({excludeReviews:true});
assert.equal(activeContext.length,2);
assert.equal(activeContext[0].deliveredAt,30);
assert.equal(activeContext[1].role,'user');
assert.equal(k.history.length,3);
assert.equal(j1.reviewFeedback[0].text,'Revisión guardada íntegra');
assert(chat.includes('jobContextMessages({excludeReviews:!opt.conversation})'));
console.log('PASS Gemini: mensajes separados, instrucciones de sistema, thought separado; saludo sin objetivo; selección exacta de trabajo, historial adaptable y memoria entre chats.');

const fs=require('node:fs'),fsp=require('node:fs/promises'),os=require('node:os'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const snip=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
const chats=read('fuentes/memoria/chats.js'),agent=read('fuentes/workspace/agente.js'),jobs=read('fuentes/modelos/descarga.js');
const source=snip(chats,'async function modelRespond(','async function runAssistant(')+snip(agent,'function extractAgentRequest(','function wsIsHiddenPath(');
async function scenario(replies,{cutAt=[],maxHops=Infinity,workspace=true,checkpoint=null}={}){
 const events=[],saved=[],inputs=[];let calls=0;
 const c={wsMode:'auto',AGENT_MAX_HOPS:maxHops,wsHandle:workspace?{}:null,wsName:'proyecto',currentChatId:'chat',chatEpoch:0,jobAutoOn:false,
 appendThinking:()=>({remove(){}}),appendWebActivity:()=>({remove(){}}),mdvContextoArchivos:async m=>({archivos:new Map(),limpios:m}),agentBudgetFor:()=>10000,
 streamInto:async(_t,_m,msgs)=>{inputs.push(msgs.map(x=>({...x})));assert(calls<replies.length,'llamada no prevista');return {text:replies[calls++],aborted:false}},mdvCortePorTokens:()=>cutAt.includes(calls),
 extractWebRequest:()=>null,extractWorkOps:()=>[],jobActive:()=>false,stripWorkBlocks:s=>s,stripThinking:s=>s,
 wsListForAgent:async p=>{events.push('list:'+p);return 'a.js'},buscarEnProyecto:async p=>{events.push('buscar:'+p);return 'a.js · contenido'},wsGlobAgent:async r=>{events.push('glob:'+r.pattern);return 'src/a.js'},wsGrepAgent:async r=>{events.push('grep:'+r.pattern);return 'src/a.js:1: const a=1;'},registrarBusquedaProyecto(){},agentReadFile:async p=>{events.push('read:'+p);return {text:'const a=1;'}},appendAgentReadCard(){},appendAgentListCard(){},agentMemTouch(){},mdvPreguntaLectura:()=> 'pregunta',guardarLecturasAgente:l=>saved.push(JSON.parse(JSON.stringify(l)))};
 vm.createContext(c);vm.runInContext(source+'\nthis.respond=modelRespond;',c);
 const res=await c.respond({id:'m',name:'Modelo'},[],{agent:true,allowWeb:false,guardarLecturas:true,lecturas:checkpoint});assert.ifError(res.error);return {events,res,calls,saved,inputs};
}
(async()=>{
 let t=await scenario(['Voy a localizar el archivo.\n```buscar-proyecto:const a```','Encontré a.js.\n```read:a.js```','Comprobado.']);
 assert.deepEqual(t.events,['buscar:const a','read:a.js']);assert.equal(t.res.reply,'Comprobado.');assert.equal(t.calls,3);assert.ok(t.inputs[2].some(x=>x.content.includes('const a=1;')));console.log('OK búsqueda con texto, lectura y continuación con evidencia');
 t=await scenario(['```list:src```','Todavía debo',' inspeccionar.\n```read:a.js```','Verificado.'],{cutAt:[2]});assert.deepEqual(t.events,['list:src','read:a.js']);assert.equal(t.res.reply,'Verificado.');console.log('OK herramienta emitida en continuación por tokens se ejecuta en el mismo turno');
 t=await scenario(['Uno.','Dos.','Tres.','Cuatro.'],{cutAt:[1,2,3]});assert.equal(t.calls,4);assert.equal(t.res.reply,'Uno. Dos. Tres. Cuatro.');console.log('OK tres continuaciones sucesivas en el mismo turno, sin contador fijo');
 t=await scenario(['```tool:{"name":"Read","args":{"path":"a.js"}}```','Leído.']);assert.deepEqual(t.events,['read:a.js']);assert.equal(t.res.reply,'Leído.');console.log('OK protocolo único tool: Read ejecuta la lectura real');
 t=await scenario(['```tool:{"name":"Glob","args":{"pattern":"**/*.js"}}```','Rutas localizadas.']);assert.deepEqual(t.events,['glob:**/*.js']);console.log('OK protocolo único tool: Glob llega al ejecutor real');
 t=await scenario(['```tool:{"name":"Grep","args":{"pattern":"const a","regex":false}}```','Coincidencia comprobada.']);assert.deepEqual(t.events,['grep:const a']);console.log('OK protocolo único tool: Grep llega al ejecutor real');
 t=await scenario(['Voy a leer.\n```read:a.js```'],{maxHops:0});assert.equal(t.res.pasosPendientes,true);assert.equal(t.saved.at(-1).pendiente,'```read:a.js```');assert.ok(t.res.reply.includes('Operación pendiente'));assert.equal(t.events.length,0);console.log('OK texto no borra solicitud pendiente');
 const resume=t.saved.at(-1);t=await scenario(['Resultado comprobado.'],{checkpoint:resume});assert.deepEqual(t.events,['read:a.js']);assert.equal(t.calls,1);assert.equal(t.saved.at(-1).pendiente,'');assert.equal(t.res.pasosPendientes,false);console.log('OK reanudación exacta del checkpoint sin pedir de nuevo la orden');
 const c={currentChatId:'chat',mdvLeerLecturasTarea:()=>({pendiente:'```read:a.js```'})};vm.createContext(c);vm.runInContext(snip(jobs,'function jobAutoDone(','function stopJobAuto(')+'\nthis.done=jobAutoDone;',c);const j={chatId:'chat',status:'activo',plan:[{st:'hecho'}]};assert.equal(c.done(j),false);c.mdvLeerLecturasTarea=()=>null;assert.equal(c.done(j),true);console.log('OK Auto no cierra un plan con lectura pendiente');
 // Glob/Grep reales sobre archivos temporales: no son alias decorativos.
 const tmp=await fsp.mkdtemp(path.join(os.tmpdir(),'mdv-glob-grep-'));await fsp.mkdir(path.join(tmp,'src'),{recursive:true});await fsp.writeFile(path.join(tmp,'src','a.js'),'const uno=1;\n// TODO alfa\n');await fsp.writeFile(path.join(tmp,'src','b.txt'),'TODO beta\n');await fsp.writeFile(path.join(tmp,'.env'),'TODO secreto\n');
 class D{constructor(p){this.p=p;this.kind='directory';this.name=path.basename(p)}async *entries(){for(const n of await fsp.readdir(this.p)){const q=path.join(this.p,n),st=await fsp.stat(q);yield [n,st.isDirectory()?new D(q):new F(q)]}}async getDirectoryHandle(n){return new D(path.join(this.p,n));}}
 class F{constructor(p){this.p=p;this.kind='file'}async getFile(){return new File([await fsp.readFile(this.p)],path.basename(this.p));}}
 const gi=agent.indexOf('function wsIsHiddenPath('),gj=agent.indexOf('async function buscarEnProyecto(',gi),gk=agent.indexOf('function mdvGlobRegex('),gl=agent.indexOf('function registrarBusquedaProyecto(',gk);
 const gc={File,TextDecoder,Uint8Array,wsHandle:new D(tmp),agentReadBudget:()=>10000,wsCleanPath:p=>String(p||'').replace(/^\/+|\/$/g,''),wsDirAt:async p=>{let d=gc.wsHandle;for(const x of String(p||'').split('/').filter(Boolean))d=await d.getDirectoryHandle(x);return d;}};vm.createContext(gc);vm.runInContext(agent.slice(gi,gj)+agent.slice(gk,gl)+'\nthis.glob=wsGlobAgent;this.grep=wsGrepAgent;',gc);
 const gout=await gc.glob({pattern:'**/*.js',path:''});assert.match(gout,/src\/a\.js/);assert.doesNotMatch(gout,/\.env/);const grep=await gc.grep({pattern:'TODO',path:'',regex:false});assert.match(grep,/src\/a\.js:2/);assert.match(grep,/src\/b\.txt:1/);assert.doesNotMatch(grep,/\.env/);await fsp.rm(tmp,{recursive:true,force:true});console.log('OK Glob/Grep recorren archivos temporales reales y excluyen secretos');
})().catch(e=>{console.error(e);process.exit(1)});

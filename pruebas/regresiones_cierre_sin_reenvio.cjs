const fs=require('node:fs'),fsp=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),snip=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,[a,b].join(' / '));return s.slice(i,j);};
const chats=read('fuentes/memoria/chats.js'),agent=read('fuentes/workspace/agente.js'),jobs=read('fuentes/modelos/descarga.js'),workspace=read('fuentes/workspace/archivos.js'),project=read('fuentes/workspace/proyecto.js');
const src=snip(chats,'async function modelRespond(','async function runAssistant(')+snip(agent,'function extractAgentRequest(','function wsIsHiddenPath(')+agent.slice(agent.indexOf('function mdvAutonomyActions('))+snip(jobs,'function extractWorkOps(','function appendJobCard(')+snip(jobs,'function applyWorkOps(','function ensureJobDigest(')+snip(jobs,'function jobAutoDone(','function stopJobAuto(')+snip(workspace,'function wsCleanPath(','function wsLangFor(')+snip(project,'function mdvApplyPatch(','async function mdvRollbackLastWriteNoPrompt(');
const nf=()=>Object.assign(Error('no existe'),{name:'NotFoundError'});
class DiskDir{
 constructor(p){this.p=p;this.name=path.basename(p);}
 async getDirectoryHandle(name,{create=false}={}){const p=path.join(this.p,name);if(create)await fsp.mkdir(p,{recursive:true});try{if(!(await fsp.stat(p)).isDirectory())throw nf();}catch(e){if(e.code==='ENOENT')throw nf();throw e;}return new DiskDir(p);}
 async getFileHandle(name,{create=false}={}){const p=path.join(this.p,name);if(create&&!fs.existsSync(p))await fsp.writeFile(p,'');if(!fs.existsSync(p))throw nf();return new DiskFile(p);}
}
class DiskFile{
 constructor(p){this.p=p;}
 async getFile(){return new Blob([await fsp.readFile(this.p)]);}
 async createWritable(){let data;return {write:async v=>{data=v instanceof Blob?Buffer.from(await v.arrayBuffer()):Buffer.from(String(v));},close:async()=>fsp.writeFile(this.p,data),abort:async()=>{}};}
}
async function scenario(replies,{mode='auto',prior,cutAt=[],abortAt=0,switchAt=0,workspace=true,attachments=new Map(),context=0,history=[],initialFiles={},goal='Crear y probar suma',onWorkProgress}={}){
 const dir=await fsp.mkdtemp(path.join(os.tmpdir(),'mdv-trabajo-')),events=[],inputs=[],saved=[],activity=[];
 for(const [rel,contents] of Object.entries(initialFiles)){const p=path.join(dir,rel);await fsp.mkdir(path.dirname(p),{recursive:true});await fsp.writeFile(p,contents);}
 const J=prior?JSON.parse(JSON.stringify(prior)):{id:'j',chatId:'chat',goal,status:'activo',plan:[{text:goal,st:'pendiente'}],agentRun:{receipts:[],unresolved:{},reviewPending:false,verified:false}};
 const controller=new AbortController();let calls=0;
 const c={Blob,Date,JSON,console,MDVTIMERegistro:require("./registro-node.cjs").registry(dir),wsHandle:workspace?new DiskDir(dir):null,wsName:'proyecto',wsMode:mode,wsAuto:mode==='auto',browserProjectHandle:null,wsLastUndo:null,wsLastOp:'',currentChatId:'chat',chatEpoch:0,jobAutoOn:true,AGENT_MAX_HOPS:Infinity,agentTurnBudget:100000,contextTokensOf:()=>context,maxTokensOf:()=>1024,
 appendThinking:()=>({remove(){}}),appendWebActivity:(text)=>{activity.push(text);return {remove(){},set textContent(v){activity.push(v);},get textContent(){return activity.at(-1);}};},mdvContextoArchivos:async m=>({archivos:attachments,limpios:m}),agentBudgetFor:()=>100000,
 streamInto:async(_t,_m,msgs)=>{inputs.push(msgs.map(x=>({...x})));assert(calls<replies.length,'llamada no prevista '+calls);let text=replies[calls++];if(abortAt===calls)controller.abort();if(switchAt===calls)c.wsHandle={name:"otra"};return {text,aborted:controller.signal.aborted};},mdvCortePorTokens:()=>cutAt.includes(calls),
 extractWebRequest:()=>null,extractConsoleRequest:s=>{const m=/```console:([^\n`]+)\n([\s\S]*?)```/i.exec(String(s||''));return m?{lang:m[1].trim(),code:m[2]}:null;},requestConsoleRun:async()=>true,useServerConsole:()=>false,langLabel:x=>x,appendConsoleResultCard:()=>events.push('console-card'),stripFileBlocks:s=>String(s||'').replace(/```(?:file|archivo):[^\n`]+\n[\s\S]*?```/gi,'').replace(/```(?:folder|carpeta):[^`]+```/gi,''),jobActive:()=>true,stripThinking:s=>s,currentJob:()=>J,jobLog(){},renderJobPanel(){},appendJobCard(){},renderWsPanel(){},jobTouchFile:p=>events.push('file:'+p),saveJobs:()=>saved.push(JSON.parse(JSON.stringify(J))),mdvLeerLecturasTarea:()=>null,appendAgentReadCard:()=>events.push('read-card'),agentMemTouch(){},appendAgentListCard:()=>events.push('list-card'),agentReadFile:async p=>{events.push('read:'+p);return {text:await c.wsReadForTest(p),binary:false};},wsReadForTest:p=>fsp.readFile(path.join(dir,p),'utf8'),
 wsEnsureExternalAuthority:async()=>{if(mode==='read')throw Error('Solo leer');},mdvIntegratorRun:async f=>f(),mdvCopiarFlujo:async(blob,handle)=>{const w=await handle.createWritable();await w.write(blob);await w.close();},
 aiConsoleExec:async(code,lang,native)=>{assert.equal(native,false);
 const bridge=process.env.MDV_TEST_BRIDGE;
 let r;
 if(bridge){
   const id=require('node:crypto').randomUUID(),base=path.join(bridge,id);
   await fsp.writeFile(base+'.tmp',JSON.stringify({code,lang}));await fsp.rename(base+'.tmp',base+'.request');
   const deadline=Date.now()+30000;
   while(!fs.existsSync(base+'.result')){if(Date.now()>deadline)throw Error('Ejecutor de pruebas: timeout');await new Promise(resolve=>setTimeout(resolve,15));}
   r=JSON.parse(await fsp.readFile(base+'.result','utf8'));
 }else r=lang==='python'?spawnSync('python3',['-c',code],{encoding:'utf8'}):spawnSync(process.execPath,['-e','(async()=>{'+code+'\n})().catch(e=>{console.error(e);process.exitCode=1;})'],{encoding:'utf8'});
 if(r.error||r.signal||r.status===null)throw Error('Ejecutor de pruebas indisponible: '+(r.error?.message||r.error||r.signal||'sin código de salida'));events.push('test:'+r.status);return {ok:r.status===0,out:r.stdout+r.stderr};}
 };
 vm.createContext(c);vm.runInContext(src+'\nthis.respond=modelRespond;this.catalog=mdvAutonomyCatalog;',c);
 for(const p of ['core/ser-time.js','forjas/videojuegos/fisica-colisiones.js','forjas/contrato-oro.js'])vm.runInContext(read(p),c,{filename:p});
 const catalog=c.catalog({agent:true,allowWeb:false,allowConsole:true},attachments);
 try{const res=await c.respond({id:'m',name:'Modelo',url:'http://127.0.0.1:11434/api/chat'},[...history,{role:'user',content:J.goal}],{agent:true,allowWeb:false,allowConsole:true,autoJob:J,signal:controller.signal,onWorkProgress});return {res,J,events,inputs,saved,activity,calls,dir,catalog,done:c.jobAutoDone(J),clean:()=>fsp.rm(dir,{recursive:true,force:true})};}catch(e){await fsp.rm(dir,{recursive:true,force:true});throw e;}
}
(async()=>{
 let t=await scenario(['```tarea:finalizada```\nEntrega sin evidencia.']);assert.ifError(t.res.error);assert.equal(t.calls,1);assert.equal(t.J.agentRun.finishRequested,true);assert.equal(t.done,false);await t.clean();console.log('OK cierre sin evidencia no relanza ni certifica');
 t=await scenario(['```read:original.js```','```paso:hecho:1```\n```tarea:finalizada```\nInforme: original contiene valor 1.'],{mode:'read',goal:'Revisa original.js',initialFiles:{'original.js':'const valor=1;'}});assert.ifError(t.res.error);assert.equal(t.calls,2);assert.equal(t.done,true);await t.clean();console.log('OK cierre verificado sin llamada extra');
})().catch(e=>{console.error(e);process.exit(1)});

const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..');
const chats=fs.readFileSync(path.join(root,'fuentes/memoria/chats.js'),'utf8');
const agent=fs.readFileSync(path.join(root,'fuentes/workspace/agente.js'),'utf8');
const consoleSrc=fs.readFileSync(path.join(root,'fuentes/sandbox/adjuntos-python.js'),'utf8');
const snippet=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
const source=snippet(chats,'async function modelRespond(','async function runAssistant(')+snippet(agent,'function extractAgentRequest(','function wsIsHiddenPath(')+snippet(consoleSrc,'function extractConsoleRequest(','const consoleWaiters');
async function scenario(reply,{workspace=true,agent=true,allowConsole=true}={}){
 const events=[],messages=[];let calls=0;
 const c={wsMode:'auto',AGENT_MAX_HOPS:Infinity,wsHandle:workspace?{}:null,chatEpoch:0,jobAutoOn:false,
 appendThinking:()=>({remove(){}}),appendWebActivity:()=>({remove(){}}),mdvContextoArchivos:async m=>({archivos:new Map(),limpios:m}),agentBudgetFor:()=>10000,
 streamInto:async(...a)=>({text:++calls===1?reply:'Trabajo terminado.',aborted:false}),mdvCortePorTokens:()=>false,
 extractWebRequest:()=>null,extractWorkOps:()=>[],jobActive:()=>false,stripWorkBlocks:s=>s,stripThinking:s=>s,
 normLang:s=>s,useServerConsole:()=>false,requestConsoleRun:async()=>true,aiConsoleExec:async(code,lang)=>{events.push('console:'+lang);return {ok:true,out:'resultado'}},appendConsoleResultCard(){},langLabel:s=>s,
 wsListForAgent:async p=>{events.push('workspace:'+p);return 'archivo.txt'},appendAgentListCard(){},agentMemTouch(){},mdvCapabilityDelegate:async a=>{events.push('delegate:'+a.tag);return 'resultado'},
 mdvChatConsolaActiva:false};vm.createContext(c);vm.runInContext(source+'\nthis.respond=modelRespond;',c);
 const res=await c.respond({name:'Modelo'},messages,{agent,allowConsole,allowWeb:false});assert.ifError(res.error);return {events,res,calls};
}
(async()=>{
 let t=await scenario('```console:python\nprint(1)```\n```list:Descargas```');assert.deepEqual(t.events,['workspace:Descargas']);assert.equal(t.res.reply,'Trabajo terminado.');console.log('OK Workspace antes de consola si ambas solicitudes aparecen');
 t=await scenario('```console:python\nprint(1)```');assert.deepEqual(t.events,['console:python']);console.log('OK consola explícita disponible como herramienta de IA');
 t=await scenario('Texto normal sobre consola de Python');assert.deepEqual(t.events,[]);assert.equal(t.calls,1);console.log('OK texto normal no ejecuta consola');
 t=await scenario('```console:python\nprint(1)```\n```delegate:{"tag":"codigo","task":"revisar"}```',{workspace:false});assert.deepEqual(t.events,['delegate:codigo']);console.log('OK delegación disponible sin carpeta física');
 t=await scenario('```list:Descargas```',{allowConsole:false});assert.deepEqual(t.events,['workspace:Descargas']);console.log('OK Workspace independiente de la consola');
})().catch(e=>{console.error(e);process.exit(1)});

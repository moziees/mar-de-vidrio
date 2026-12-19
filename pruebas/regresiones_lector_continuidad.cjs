const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const src=read('core/runtime.js'),html=read('Mar_de_Vidrio.html');
function part(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i,a);return src.slice(i,j)}
const file=new Blob([html]),name='Mar_de_Vidrio.html';
const ctx=vm.createContext({console,Blob,TextDecoder,TextEncoder,agentTurnBudget:4200,wsIsHiddenPath:()=>false,wsIsSecretPath:()=>false,
 wsHandle:{async getDirectoryHandle(n){assert.equal(n,'Mar_de_Vidrio');return this},async getFileHandle(n){assert.equal(n,name);return {getFile:async()=>file}}}});
const run=s=>vm.runInContext(s,ctx);
assert(html.indexOf('fuentes/workspace/lector.js')>=0&&html.indexOf('fuentes/workspace/lector.js')<html.indexOf('core/runtime.js'));
run(read('fuentes/workspace/lector.js')+part('function wsCleanPath','async function wsDirFor')+part('async function wsGetHandle','async function wsCopyEntry')+part('function extractAgentRequest','function mdvExtractToolRequest')+part('function agentReadBudget','function agentSmallModel')+part('async function agentReadFile','async function wsBuscarTextoAgente'));
(async()=>{
for(const path of [name,'Mar_de_Vidrio/'+name]){
 for(const request of [path,JSON.stringify({path})]){
 const req=ctx.extractAgentRequest('```read:'+request+'```');
 assert.equal(req.path,path);const result=await ctx.agentReadFile(req.path);
 assert(result.text.includes('<!DOCTYPE html>'));
 }
}
const last=html.trimEnd().split('\n').length;
assert.equal((await ctx.leerRango(name,last,last)).text.split(' | ').at(-1).trim(),html.trimEnd().split('\n').at(-1).trim());
let offset=0,all='';
while(offset<file.size){
 const chunk=await ctx.wsRangoTextoAgente(name,offset);
 const next=Number(chunk.match(/ a (\d+)/)[1]);assert(next>offset);
 all+=chunk.slice(chunk.indexOf('\n')+1);offset=next;
}
assert.equal(all,html);
const huge=new Blob(['é\r\n','X'.repeat(43*1024*1024),'\núltima']);
const map=new Map([['adjunto:x',huge]]);
assert.equal((await ctx.leerRango('adjunto:x',2,2,null,map)).rangeOffset,4);
assert((await ctx.leerRango('adjunto:x',3,3,null,map)).text.includes('última'));
let scanned=0;
const full=await ctx.agentReadFile('adjunto:x',null,map,'última',n=>{assert(n>scanned);scanned=n});
assert.equal(scanned,huge.size);assert.equal(full.bytesRead,huge.size);assert(full.truncated&&full.complete);
assert(full.text.endsWith('última'));assert(full.text.length<=ctx.agentTurnBudget);
const split=new Blob(['x'.repeat(262143),'🌊','fin']);
const decoded=await ctx.MDVLector.whole(split,null,300000);
assert.equal(decoded.text.split('\n').slice(1).join('\n'),await split.text());
const halted=new AbortController();
await assert.rejects(ctx.MDVLector.whole(huge,halted.signal,4096,'',()=>halted.abort()),{name:'AbortError'});
await assert.rejects(ctx.MDVLector.whole({size:99,slice:()=>new Blob([])},null,4000),/incompleta/);
const cancel=new AbortController();cancel.abort();
await assert.rejects(ctx.leerRango(name,1,3,cancel.signal),{name:'AbortError'});
assert.throws(()=>ctx.wsCleanPath('../x'));
console.log('OK rutas JSON y directas, HTML íntegro, línea extensa, cancelación');
Object.assign(ctx,{currentJob:()=>({status:'activo',chatId:'a'}),currentChatId:'a',attachments:[],ordenPubliForge:null});
const direct=part('async function sendMessageCore()','// Cada chat conserva');
assert(!direct.includes('mdvResumeChatJob(')&&!direct.includes('mdvStartAutonomousJob('));
const normal=run('raw=>{'+part('const text=raw.replace','  if(!files.length&&text===')+'return text}');
for(const q of ['continúa','sigue','reanuda','pues az kingenkieria inversa ok'])assert.equal(normal(q),q);
const speech=[],btn={closest:()=>({querySelector:()=>({innerText:'hola '.repeat(300)})})};
Object.assign(ctx,{window:ctx,speechSynthesis:{speak:u=>speech.push(u),cancel:()=>{}},SpeechSynthesisUtterance:class{constructor(t){this.text=t}}});
run(part('function ttsChunks','function textoParaVoz')+part('let mdvMessageVoice','function appendMsg'));
assert.equal(ctx.mdvReadMessage(btn),undefined);assert.equal(speech.length,1);ctx.mdvReadMessage(btn);ctx.mdvReadMessage(btn);speech[0].onend();assert.equal(speech.length,2);
console.log('OK reanudación del mismo chat y voz sin bloqueo con síntesis simulada');
const J={status:'activo',goal:'proyecto',plan:[{text:'proyecto',st:'pendiente'}],agentRun:{}};
Object.assign(ctx,{currentJob:()=>J,saveJobs(){},renderJobPanel(){},appendJobCard(){},jobLog(){}});
run(part('function hasWorkOps','function stripWorkBlocks')+part('function applyWorkOps','function ensureJobDigest')+part('function jobAutoDone','function stopJobAuto'));
const revise=(plan,pasos)=>ctx.applyWorkOps({plan,pasos,notas:[]},'modelo');
revise(['leer','corregir','probar'],[{n:1,st:'hecho'}]);
revise(['corregir'],[{n:1,st:'hecho'}]);
assert.equal(J.plan.length,3);assert.equal(J.plan[2].text,'probar');
J.agentRun.verified=true;assert(!ctx.jobAutoDone(J));
revise(null,[{n:3,st:'hecho'}]);J.agentRun.testNeeded=true;assert(!ctx.jobAutoDone(J));
J.agentRun.testNeeded=false;J.agentRun.unresolved={x:'error'};assert(!ctx.jobAutoDone(J));
J.agentRun.unresolved={};assert(ctx.jobAutoDone(J));
console.log('OK plan parcial conserva trabajo y no permite cierre con pendientes, errores o pruebas sin hacer');
const db=new Map(),storage=new Map();
function boot(){
 const c=vm.createContext({console,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},guardarColeccionLocal:(k,v)=>storage.set(k,JSON.stringify(v)),document:{getElementById:()=>null},toast:m=>{throw Error(m)},history:[{role:'user',content:'continúa'}],jobs:[],agentMem:{goal:'objetivo '.repeat(200)},mdvMessageTimeFields:()=>({}),renderChatList(){},updateChatTitle(){},closeMenus(){},resetChatView(){c.history=[]},chatMessages:{},appendMsg(){},scrollBottom(){},saveJobs(){},renderJobPanel(){},renderWsPanel(){},db,structuredClone});
 vm.runInContext(part('const CHATS_KEY','function fmtChatDate')+part('function openChat(','async function deleteChat(')+part('const MDV_LECTURAS_TAREA','async function reanudarLecturasAgente')+
 'chatDbAll=async()=>structuredClone([...db.values()]);chatDbPutMany=async list=>list.forEach(x=>db.set(x.id,structuredClone(x)));currentChatId="a";this.wait=()=>chatDbQueue;',c);return c;
}
let c=boot();await c.chatStoreHydrate();c.saveCurrentChat();c.guardarLecturasAgente({chat:'a',pregunta:c.mdvPreguntaLectura(),pasos:[{resultado:'leído'}]});await c.wait();
c=boot();await c.chatStoreHydrate();c.openChat('a',true);assert.equal(c.agentMem.goal,'objetivo '.repeat(200));assert.equal(c.mdvLeerLecturasTarea().pasos[0].resultado,'leído');
console.log('OK recarga con almacenamiento simulado, objetivo completo y lectura pendiente');
})().catch(e=>{console.error(e);process.exitCode=1});

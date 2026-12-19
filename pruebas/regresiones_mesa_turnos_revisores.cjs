const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const d=read('fuentes/modelos/descarga.js'),c=read('fuentes/memoria/copias.js'),ch=read('fuentes/memoria/chats.js'),h=read('Mar_de_Vidrio.html');
let ok=0;function test(n,v){if(!v)throw Error(n);console.log('OK  ',n);ok++}
(async()=>{
  test('trabajo por turnos exige modelo activo ejecutor',d.includes("const m=getActive();")&&d.includes("if(!getActive()){ toast('Elige un modelo activo para usar Auto')"));
  test('Mesa no sustituye al ejecutor',!d.includes("modelLabel='Mesa: '")&&c.includes('const executor=getActive();'));
  test('revisores de trabajo excluyen al ejecutor',c.includes('m.id!==execId'));
  test('revisor no recibe escritura ni consola',c.includes('agent:false')&&c.includes('allowConsole:false')&&c.includes('noWorkOps:true'));
  test('revisiones persisten para el siguiente turno',c.includes('J.reviewFeedback.push')&&d.includes('REVISIONES DE LA MESA'));
  test('Mesa exige dos modelos para conservar la charla por rondas',d.includes("if(mesaModels.length < 2){ toast('Selecciona al menos 2 modelos')"));
  test('Mesa conserva la charla aunque haya trabajo activo',ch.includes('if(mesaModels.length >= 2){')&&!ch.includes("mesaModels.length >= 2 && !(currentJob() && currentJob().status === 'activo')"));
  const directo=ch.slice(ch.indexOf('async function sendMessageCore()'),ch.indexOf('// Cada chat conserva'));
  test('Mesa usa el chat directamente',directo.includes('directo:true')&&!directo.includes('mdvStartAutonomousJob('));
  test('Mesa comparte el contexto',directo.includes('const ctx = jobContextMessages();'));
  test('Interfaz sin trabajo por turnos',!h.includes('id="sec-trabajo"')&&!h.includes('id="taskBar"')&&h.includes('La Mesa comparte el chat'));
  const a=c.indexOf('function mesaJobReviewers('),b=c.indexOf('\n}',c.indexOf('async function runJobMesaTurn('));
  let end=b+2; // cierra runJobMesaTurn; es la última función del archivo en esta versión.
  const src=c.slice(a,end);
  const job={id:'j1',status:'activo',goal:'corregir proyecto',originalGoal:'corregir proyecto',workingGoal:'corregir proyecto',plan:[{text:'paso real',st:'pendiente'}],files:['a.js'],turns:0,log:[],digest:[],agentRun:{unresolved:{}}};
  const executor={id:'local-exec',name:'Ejecutor local',group:'local',model:'x'};
  const revFree={id:'rev-free',name:'Revisor free',group:'free'},revOnline={id:'rev-online',name:'Revisor online',group:'online'},localOther={id:'local-other',name:'Otro local',group:'local'};
  const calls=[];
  const ctx=vm.createContext({
    console,AbortController,Date,Error,String,Object,Array,
    mesaModels:['rev-free','local-other','local-exec','rev-online'],models:[executor,revFree,revOnline,localOther],
    currentJob:()=>job,getActive:()=>executor,chatBusy:false,toast:()=>{},mdvLeerLecturasTarea:()=>null,wsHandle:null,wsName:'',
    ensureJobDigest:()=>{},jobRegisterModel:(J,m)=>{J.lastModelIdentity={id:m.id,model:m.model||'',name:m.name};return {id:m.id,model:m.model||'',name:m.name}},
    mdvHistoryAdd:()=>{},appendMsg:()=>({}),jobLog:(J,kind,text,who)=>J.log.push({kind,text,who}),saveJobs:()=>{},saveCurrentChat:()=>{},
    setChatBusy:v=>calls.push(['busy',v]),chatEpoch:1,activeAbort:null,runAssistant:async(m)=>{calls.push(['exec',m.id]);return {ok:true,reply:'ejecución comprobable'}},
    modelRespond:async(m,msgs,opt)=>{calls.push(['review',m.id,opt.agent,opt.allowConsole,opt.noWorkOps,msgs[1].content]);return {reply:'revisión de '+m.name,sources:[]}},
    webMode:'off',stripThinking:s=>s,appendSources:()=>{},renderJobPanel:()=>{},humanError:e=>String(e?.message||e)
  });
  vm.runInContext(src,ctx);
  const res=await vm.runInContext("runJobMesaTurn('continue')",ctx);
  test('ejecución dinámica usa primero el modelo activo',calls.find(x=>x[0]==='exec')?.[1]==='local-exec');
  const reviews=calls.filter(x=>x[0]==='review');
  test('ejecución dinámica revisa con IA locales y online seleccionadas',reviews.map(x=>x[1]).join(',')==='rev-free,local-other,rev-online');
  test('revisores dinámicos quedan sin herramientas de escritura',reviews.every(x=>x[2]===false&&x[3]===false&&x[4]===true));
  test('prompt dinámico conserva el encargo y resultado del ejecutor',reviews.every(x=>x[5].includes('corregir proyecto')&&x[5].includes('ejecución comprobable')));
  test('feedback dinámico queda guardado para el siguiente turno',res.ok&&job.turns===1&&job.reviewFeedback.length===3&&job.reviewFeedback.every(x=>x.turn===1));
  calls.length=0;job.reviewFeedback=[];
  ctx.runAssistant=async(m,epoch,opt)=>{calls.push(['exec',m.id]);const feedback=await opt.onWorkProgress({kind:'operaciones',operations:[{kind:'file',path:'a.js',ok:true}]});calls.push(['exec-resume',feedback]);return {ok:true,reply:'ejecución comprobable'};};
  const res2=await vm.runInContext("runJobMesaTurn('continue')",ctx);
  test('revisión durante el turno antes de reanudar ejecutor',calls.map(x=>x[0]).join(',')==='busy,exec,review,review,review,exec-resume,review,review,review,busy');
  test('ejecutor recibe instrucciones de las tres IA en la misma llamada',calls.find(x=>x[0]==='exec-resume')[1].includes('revisión de Revisor free')&&calls.find(x=>x[0]==='exec-resume')[1].includes('revisión de Revisor online')&&calls.find(x=>x[0]==='exec-resume')[1].includes('revisión de Otro local'));
  test('revisión intermedia no crea otro turno',res2.ok&&job.turns===2&&job.reviewFeedback.length===6&&job.reviewFeedback.every(x=>x.turn===2));
  ctx.runAssistant=async()=>({ok:true,reply:'entrega conservada'});
  ctx.modelRespond=async(m)=>m.id==='local-other' ? {reply:'revisión local'} :
    m.id==='rev-free' ? {error:new Error('desconexión')} : {reply:'   '};
  const partial=await vm.runInContext("runJobMesaTurn('continue')",ctx);
  test('solo cuentan las revisiones finales recibidas',partial.ok&&partial.reply==='entrega conservada'&&partial.reviews===1&&partial.expectedReviews===3);
  test('fallo o respuesta vacía dejan constancia de revisión incompleta',job.log.some(entry=>entry.text.includes('Revisiones finales recibidas: 1 de 3')));
  console.log(`\n${ok} comprobaciones aprobadas`);
})().catch(e=>{console.error(e);process.exitCode=1});

const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../fuentes/memoria/chats.js'),'utf8');
const chats=[{id:'uno'},{id:'dos'}],log=[],events=[],job={chatId:'uno',status:'activo',goal:'Original',plan:[{text:'Fase uno',st:'curso'}],agentRun:{verified:true}};
const c={console,AbortController,chatInput:{value:'',style:{}},attachments:[],currentChatId:'uno',
  jobAutoOn:true,jobAutoPaused:false,chatBusy:true,wsHandle:{name:'A'},chatEpoch:0,
  history:[{role:'user',content:'idea'},{role:'assistant',content:'resultado'},{role:'user',content:'objetivo'}],
  currentJob:()=>job,loadChats:()=>chats,persistChats(){},toast:t=>events.push(t),
  attachBlockForModel:()=>'',attachImagesForOllama:()=>[],clearAttachments(){c.attachments.length=0},
  mdvRefreshChatSend(){},setChatBusy:b=>c.chatBusy=b,appendMsg:(r,t)=>log.push(t),
  mdvOrdenPubliForge:()=>null,mdvAppOrden:raw=>({raw}),mdvAppEjecutar:async a=>a.raw,mdvAppRespuesta:r=>'ok '+r,
  mdvHistoryAdd:m=>c.history.push(m),saveCurrentChat(){},activeAbort:null};
vm.createContext(c);
vm.runInContext(src.slice(src.indexOf('async function sendMessageCore()'),src.indexOf('/* CONFIG */',src.indexOf('async function sendMessageCore()'))),c);
async function send(text){c.chatInput.value=text;await c.sendMessage();}
(async()=>{
  assert.equal(c.mdvPlanNumerado('Crea\n1. A\n2) B').length,2);
  assert.equal(c.mdvPlanNumerado('1. A\n3. B'),null);
  assert.equal(c.mdvResumenProyecto()[1].extracto,'resultado');
  await send('uno');c.chatBusy=false;await send('dos');
  assert.equal(log.length,0);assert.equal(job.agentRun.verified,true);
  await send('/plan');assert.match(log.pop(),/espera: 2/);
  job.status='completado';c.jobAutoOn=false;c.jobAutoPaused=true;
  await c.mdvDespacharCola();assert.equal(log.length,0);
  c.jobAutoPaused=false;c.currentChatId='dos';await c.mdvDespacharCola();assert.equal(log.length,0);
  c.currentChatId='uno';c.chatInput.value='borrador';c.attachments.push({name:'borrador'});
  const auto=fs.readFileSync(path.join(__dirname,'../fuentes/modelos/descarga.js'),'utf8');
  const section=(a,b)=>auto.slice(auto.indexOf(a),auto.indexOf(b,auto.indexOf(a)));
  vm.runInContext(section('function jobAutoDone(','function stopJobAuto(')+
    section('function autoCompleteJob(','function jobAutoNext(')+
    section('async function jobAutoStep(','function completeJob('),c);
  const noop=()=>{};
  Object.assign(c,{jobAutoOn:true,jobAutoId:'j',currentJobId:'j',autoGeneration:0,autoExpected:null,
    getActive:()=>({name:'Modelo simulado'}),saveAutoQueue:noop,mdvLeerLecturasTarea:()=>null,
    jobLog:noop,saveJobs:noop,renderJobPanel:noop,writeJobCheckpoint:noop,writeJobSummary:noop,
    jobAutoNext:()=>false,jobAutoStopMessage:noop,stopJobAuto:()=>{c.jobAutoOn=false}});
  job.status='activo';job.plan[0].st='hecho';job.agentRun.pendingExecutable=['prueba.js'];
  assert.equal(c.jobAutoDone(job),false);
  job.agentRun.pendingExecutable=[];
  await c.jobAutoStep();
  assert.equal(job.status,'completado');
  assert.deepEqual(log,['uno','ok uno','dos','ok dos']);
  assert.equal(c.chatInput.value,'borrador');assert.equal(c.attachments.length,1);
  c.jobAutoOn=true;await send('con adjunto');assert.equal(chats[0].colaProyecto[0].atts[0].name,'borrador');
  c.jobAutoOn=false;chats[0]=structuredClone(chats[0]);await c.mdvDespacharCola();
  assert.equal(log.length,4);assert.equal(chats[0].colaProyecto.length,1);
  const apps=fs.readFileSync(path.join(__dirname,'../fuentes/workspace/aplicaciones.js'),'utf8');
  vm.runInContext(apps,c);c.redDatos=()=>({muro:[{id:1,texto:'Odisea y poesía'}]});
  const result=await c.mdvAppEjecutar(c.mdvAppOrden('busca en el muro poesia'));
  assert.equal(result.total,1);
  console.log('OK cola, pausa, aislamiento, borrador, adjunto, recuperación, plan y Muro');
})().catch(e=>{console.error(e);process.exitCode=1});

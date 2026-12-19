const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../fuentes/modelos/descarga.js'),'utf8');
const segment=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j);};
let timers=new Map(),seq=0,model=null,folder=null,started=0,saved={id:'j',mode:'adaptive',folder:'original'},label={};
const c={jobAutoOn:false,jobAutoPaused:true,jobAutoId:'j',mesaModels:[],chatBusy:false,AUTO_SESSION:'auto',document:{getElementById:()=>label},sessionStorage:{getItem:()=>JSON.stringify(saved)},jobAutoResumePoint:()=>({J:{agentRun:{}}}),getActive:()=>model,get wsHandle(){return folder},setTimeout:f=>{timers.set(++seq,f);return seq;},clearTimeout:id=>timers.delete(id),resumeJobAuto:()=>{started++;c.jobAutoOn=true;c.jobAutoPaused=false;}};
vm.createContext(c);vm.runInContext(segment('let autoRestoreTimer=null;','function saveAutoQueue(')+'\nthis.restore=autoRestoreSingle;',c);
function tick(){assert.equal(timers.size,1);const [id,f]=timers.entries().next().value;timers.delete(id);f();}
c.restore();assert.equal(started,0);assert.match(label.textContent,/carpeta/);tick();assert.equal(started,0);folder={name:'otra'};model={id:'m'};tick();assert.equal(started,0);folder={name:'original'};c.chatBusy=true;tick();assert.equal(started,0);c.chatBusy=false;tick();assert.equal(started,1);assert.equal(timers.size,0);c.restore();assert.equal(started,1);
c.jobAutoOn=false;c.jobAutoPaused=true;model=null;folder={name:'original'};c.restore();assert.match(label.textContent,/modelo/);saved=null;tick();assert.equal(timers.size,0);assert.equal(started,1);
console.log('OK: recuperación diferida sin nueva orden, espera carpeta original/modelo/turno, pausa voluntaria no reinicia');
// Ejecuta la función real del planificador con una secuencia de errores transitorios.
const events=[],J={id:'j',status:'activo',agentRun:{},_autoTurns:0};let failures=3;
const d={jobAutoOn:true,jobAutoId:'j',currentJobId:'j',autoGeneration:0,autoFailures:0,autoExpected:{},mesaModels:[],wsHandle:null,chatBusy:false,currentJob:()=>J,getActive:()=>({name:'Modelo'}),jobAutoDone:()=>false,renderJobPanel(){},jobLog(){},saveJobs(){},writeJobCheckpoint:async()=>true,saveAutoQueue(){},retryAuto:(ms)=>events.push(ms),runJobTurn:async kind=>{events.push(kind);return failures>0?(failures--,{ok:false,error:new Error('Red caída')}):{ok:true,reply:'Continuado'}},autoRepeat:()=>false};
vm.createContext(d);vm.runInContext(segment('function autoErrorPolicy(','function completeJob(')+'\nthis.step=jobAutoStep;',d);
(async()=>{for(let i=0;i<4;i++)await d.step();assert.deepEqual(events,['continue',5000,'retry',10000,'retry',20000,'retry',800]);assert.equal(d.autoFailures,0);console.log('OK: 3 desconexiones → reintentos con espera adaptativa → recuperación sin turnos ficticios ni nueva orden');d.autoExpected.folder='original';d.wsHandle={name:'otra'};events.length=0;await d.step();assert.deepEqual(events,[2500]);assert.equal(d.autoExpected.folder,'original');d.wsHandle={name:'original'};failures=0;events.length=0;await d.step();assert.deepEqual(events,['continue',800]);console.log('OK: espera la carpeta original y reanuda automáticamente sin retargeting');const original=d.wsHandle;d.wsHandle={name:'original'};events.length=0;await d.step();assert.deepEqual(events,[2500]);d.wsHandle=original;events.length=0;await d.step();assert.deepEqual(events,['continue',800]);console.log('OK: otra carpeta con el mismo nombre no sustituye al proyecto original en la sesión');J._autoStrategyYield=true;J._autoStrategyHint='cambiar operaciones repetidas';events.length=0;await d.step();assert.equal(J._autoStrategyYield,undefined);assert.equal(J._autoStrategyHint,'cambiar operaciones repetidas');assert.deepEqual(events,['continue',800]);console.log('OK: el supervisor conserva la estrategia pedida por el ejecutor y continúa sin otra orden');})().catch(e=>{console.error(e);process.exitCode=1;});

// El planificador real consume los turnos simulados sin nuevas órdenes del usuario.
(async()=>{
 const task={id:'a',goal:'corregir y probar',status:'activo',plan:[{text:'corregir',st:'pendiente'},{text:'probar',st:'pendiente'}],agentRun:{receipts:[]}};
 const queue=[],pauses=[],actions=[];
 const blocked=operation=>({ok:false,error:Object.assign(Error('repetición'),{code:'MDV_STALLED',operation})});
 const sim={...d,jobAutoId:'a',currentJobId:'a',autoExpected:{},autoFailures:0,wsHandle:null,currentJob:()=>task,
  retryAuto:()=>queue.push(()=>sim.step()),pauseJobAuto:r=>pauses.push(r),
  jobAutoDone:j=>j.agentRun.verified&&j.plan.every(p=>p.st==='hecho'),
  autoCompleteJob:j=>{j.status='completado'},jobAutoNext:()=>false,jobAutoStopMessage:()=>'',stopJobAuto:()=>{sim.jobAutoOn=false},
  async runJobTurn(){
    actions.push(task._autoStrategyHint||'inicio');
    switch(actions.length){
      case 1:return blocked('forja-a');
      case 2:return blocked('forja-b');
      case 3:task.plan[0].st='hecho';task.agentRun.receipts.push({kind:'patch',path:'x',ok:true});return blocked('forja-a');
      case 4:task.plan[1].st='hecho';task.agentRun.verified=true;return {ok:true,reply:'terminado'};
      default:throw Error('turno sobrante');
    }
  }};
 vm.createContext(sim);vm.runInContext(segment('function autoErrorPolicy(','function completeJob(')+'\nthis.step=jobAutoStep;',sim);
 await sim.step();
 while(queue.length){assert(actions.length<6);await queue.shift()();}
 assert.equal(task.status,'completado');assert.equal(actions.length,4);assert.match(actions[3],/probar/);assert.deepEqual(pauses,[]);
 console.log('OK avance automático tras dos herramientas bloqueadas, parche, prueba y cierre simulado');
 task.status='activo';task.agentRun.verified=false;sim.jobAutoOn=true;
 sim.runJobTurn=async()=>blocked('no-avanza');sim.writeJobCheckpoint=async()=>{sim.jobAutoOn=false;sim.autoGeneration++;};
 await sim.step();assert.equal(queue.length,0);console.log('OK Detener durante guardado impide nuevos turnos');
})().catch(e=>{console.error(e);process.exitCode=1;});

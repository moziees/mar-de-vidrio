const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const store=new Map();
const ctx=vm.createContext({
  console,
  localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},
  performance:{memory:{usedJSHeapSize:200*1024*1024,jsHeapSizeLimit:1000*1024*1024}},
  setTimeout,clearTimeout
});
const src=fs.readFileSync(path.join(__dirname,'../fuentes/workspace/supervisor.js'),'utf8');
vm.runInContext(src+'\nthis.__api={mdvSupervisorSnapshot,mdvSupervisorProgress,mdvSupervisorObserveFailure,mdvSupervisorMarkStrategy,mdvAdaptiveResourceProfile,mdvAdaptiveBlockSize,mdvSupervisorRegressionScan,mdvSupervisorCheckpoint};',ctx);
const q=ctx.__api;
const a={id:'x',goal:'g',status:'activo',plan:[{text:'uno',st:'pendiente'}],summary:'',files:[],busquedas:[]};
const s1=q.mdvSupervisorSnapshot(a);a.plan[0].st='hecho';const s2=q.mdvSupervisorSnapshot(a);assert.equal(q.mdvSupervisorProgress(s1,s2).advanced,true);
let r=q.mdvSupervisorObserveFailure(a,new Error('timeout'));assert.equal(r.action,'retry');
r=q.mdvSupervisorObserveFailure(a,new Error('timeout'));assert.equal(r.action,'change-strategy');q.mdvSupervisorMarkStrategy(a);
r=q.mdvSupervisorObserveFailure(a,new Error('timeout'));assert.equal(r.action,'change-strategy');assert.equal(r.escalated,true);
const mem=q.mdvAdaptiveResourceProfile();assert.ok(mem.freeRatio>0.7);assert.equal(q.mdvAdaptiveBlockSize(),8*1024*1024);
assert.equal(q.mdvSupervisorRegressionScan('x.js','const x=64*1024*1024; // sandbox adjunto').ok,false);
assert.equal(q.mdvSupervisorRegressionScan('x.js','const x=1;').ok,true);
const cp=q.mdvSupervisorCheckpoint(a,'test');assert.equal(cp.reason,'test');assert.ok(store.get('mdv_supervisor_checkpoint_v1'));
console.log('OK: progreso, cambio de estrategia continuo, checkpoint, memoria adaptativa y regresiones permanentes');

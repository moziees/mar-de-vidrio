const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'estudios/montaje.js'),'utf8');
const fragment=src.slice(src.indexOf('function mdvMontajeDiskSink('),src.indexOf('function fichaRevision('));
assert(fragment.includes('async function reproducir('));
function entorno({fallar=false,parar=false,interrumpir=false,ocultar=false}={}){
 const checkpoints=[],escritos=[],estados=[],guardados=[],descargas=[];let ahora=0,grabador,closed=0,aborted=0,tracks=0,frameId=0,frames=new Map();
 const tiempo={value:0};const doc={hidden:false,addEventListener(){},removeEventListener(){}};
 const medio={pause(){},video:false};const sink={async write(b){if(fallar)throw Error('disco lleno');escritos.push(await b.text())},async close(){closed++},async abort(){aborted++}};
 class Recorder{
  static isTypeSupported(t){return t.startsWith('video/webm')}
  constructor(s,o){this.mimeType=o.mimeType;this.state='inactive';grabador=this}
  start(){this.state='recording';queueMicrotask(()=>{this.ondataavailable({data:new Blob(['A'])});if(interrumpir){this.state='inactive';this.onstop()}})}
  pause(){this.state='paused'} resume(){this.state='recording'}
  stop(){this.state='inactive';queueMicrotask(()=>{this.ondataavailable({data:new Blob(['B'])});this.onstop()})}
 }
 const destino={name:'prueba.webm',async createWritable(){return sink}};
 const c={Blob,Promise,Error,Math,Date,AbortController,document:doc,performance:{now:()=>ahora},MediaRecorder:Recorder,canvas:{captureStream:()=>({getTracks:()=>[{stop(){tracks++}}]})},escenas:[{media:medio,dur:2}],pistas:[],activo:null,busy:false,el:id=>id==='Tiempo'?tiempo:{value:'Prueba'},total:()=>2,punto:()=>({s:{media:medio,video:false},offset:0}),dibujar(){},reloj:t=>{tiempo.value=t},bloquear(){},estado:s=>estados.push(s),actualizar(){},mdvMontajeExportCheckpoint:(...a)=>checkpoints.push(a),requestAnimationFrame:fn=>{const id=++frameId;const t=setImmediate(()=>{frames.delete(id);ahora+=1000;if(parar)c.activo?.abort();fn()});frames.set(id,t);return id},cancelAnimationFrame:id=>{if(frames.has(id))clearImmediate(frames.get(id))},archivarRevision:async()=>null,referenciasMontaje:()=>({narrativas:[],origenes:[]}),galGuardar:async p=>{guardados.push(await p.blob.text());return p},downloadBlob:(b,n)=>descargas.push(n),gal(){},proyectoId:'p',ultimaExportada:null,setTimeout:()=>0};
 c.window=c;c.showSaveFilePicker=async()=>destino;vm.createContext(c);vm.runInContext(fragment+'\nthis.run=reproducir;this.exportDisk=mdvMontajeExportarDisco;this.diskSink=mdvMontajeDiskSink;',c);
 return {c,destino,checkpoints,escritos,estados,guardados,descargas,get closed(){return closed},get aborted(){return aborted},get tracks(){return tracks}};
}
(async()=>{
 let t=entorno();await t.c.exportDisk();assert.deepEqual(t.escritos,['A','B']);assert.equal(t.closed,1);assert.equal(t.aborted,0);assert.equal(t.guardados.length,0);assert.equal(t.checkpoints.at(-1)[0],'completada');assert.equal(t.checkpoints.at(-1)[2].bytes,2);assert.equal(t.tracks,1);console.log('OK exportación directa: fragmentos ordenados, cierre y estado real');
 t=entorno();await t.c.run(true,true);assert.deepEqual(t.guardados,['AB']);assert.equal(t.descargas.length,1);assert.equal(t.checkpoints.at(-1)[0],'completada');console.log('OK exportación anterior a Galería y descarga conservada');
 t=entorno({fallar:true});await t.c.exportDisk();assert.equal(t.closed,0);assert.equal(t.aborted,1);assert.equal(t.checkpoints.at(-1)[0],'interrumpida');assert.match(t.estados.at(-1),/disco lleno/);console.log('OK error de disco no se presenta como entrega');
 t=entorno({parar:true});await t.c.exportDisk();assert.equal(t.closed,0);assert.equal(t.aborted,1);assert.equal(t.checkpoints.at(-1)[0],'interrumpida');console.log('OK detener no entrega archivo incompleto');
 t=entorno({interrumpir:true});await t.c.exportDisk();assert.equal(t.closed,0);assert.equal(t.aborted,1);assert.equal(t.checkpoints.at(-1)[0],'interrumpida');console.log('OK fin prematuro del grabador detectado');
 t=entorno();delete t.c.showSaveFilePicker;await t.c.exportDisk();assert.match(t.estados.at(-1),/Galería sigue disponible/);assert.equal(t.checkpoints.length,0);console.log('OK navegador sin selector conserva Galería');
 t=entorno();t.c.showSaveFilePicker=async()=>{const e=Error('Cancelado');e.name='AbortError';throw e};await t.c.exportDisk();assert.equal(t.checkpoints.length,0);assert.equal(t.c.busy,false);console.log('OK cancelar selector no inicia tarea');
 t=entorno();let liberar;const espera=new Promise(r=>liberar=r);const eventos=[];const s=t.c.diskSink({async write(b){await espera;eventos.push(await b.text())},async close(){eventos.push('close')},async abort(){}},()=>{},()=>{});s.agregar(new Blob(['primero']));s.agregar(new Blob(['segundo']));assert.equal(s.pendiente,14);const cierre=s.cerrar();liberar();await cierre;assert.deepEqual(eventos,['primero','segundo','close']);assert.equal(s.pendiente,0);assert.equal(s.bytes,14);console.log('OK escritura lenta: orden y vaciado antes de cerrar');
})().catch(e=>{console.error(e);process.exit(1)});

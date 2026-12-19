const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const ROOT=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(ROOT,'fuentes/core/carga.js'),'utf8');
const order=JSON.parse(fs.readFileSync(path.join(ROOT,'fuentes/orden.json'),'utf8'));
assert(order.includes('fuentes/core/carga.js'),'carga.js debe ser fuente canónica');
assert(order.indexOf('fuentes/core/carga.js')<order.indexOf('fuentes/core/chat-base.js'),'gestor debe cargar antes del chat');
for(const [file,needle] of [
 ['fuentes/memoria/chats.js','mdvCarga.claseIA(m)'],
 ['forjas/ocr.js',"mdvCarga.ejecutar('OCR', 'pesada'"],
 ['forjas/videojuegos.js',"mdvCarga.ejecutar('Forja de videojuegos'"],
 ['estudios/pixel-integracion.js',"mdvCarga.ejecutar('PixelForge · IA'"],
 ['estudios/montaje.js',"'Montaje · exportación de vídeo'"],
 ['workspace/flujo.js',"'Workspace · exportar TAR'"]]){
  const t=fs.readFileSync(path.join(ROOT,file),'utf8');assert(t.includes(needle),file+' no integrado');
}
const ls=new Map();
const fakeEl=()=>({style:{},setAttribute(){},appendChild(){},querySelector(){return null},className:'',textContent:'',title:''});
const context={
 console, setTimeout, clearTimeout, Promise, Map, Date, Math, DOMException, AbortController, AbortSignal,
 navigator:{hardwareConcurrency:3,deviceMemory:8},
 localStorage:{getItem:k=>ls.has(k)?ls.get(k):null,setItem:(k,v)=>ls.set(k,String(v)),removeItem:k=>ls.delete(k)},
 document:{getElementById(){return null},createElement(){return fakeEl()},querySelector(){return null}},
 window:null, toast(){}, alert(){}
};
context.window=context;context.addEventListener=()=>{};
vm.createContext(context);vm.runInContext(src,context);
const C=context.mdvCarga;assert(C,'mdvCarga no expuesto');
assert.equal(C.snapshot().perfil.maxTareas,3);assert.equal(C.snapshot().perfil.maxUnidades,3);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 let max=0,active=0;
 const job=()=>C.ejecutar('ligera','ligera',async()=>{active++;max=Math.max(max,active);await wait(30);active--;});
 await Promise.all([job(),job(),job()]);assert.equal(max,3,'debe permitir 3 ligeras');
 let heavy=0,overlap=false;
 const h=()=>C.ejecutar('pesada','pesada',async()=>{if(heavy)overlap=true;heavy++;await wait(30);heavy--;});
 await Promise.all([h(),h()]);assert(!overlap,'dos pesadas no deben solaparse con presupuesto 3');
 let seen=false;
 await Promise.all([
   C.ejecutar('video','pesada',async()=>{await wait(25)}),
   C.ejecutar('chat','interactiva',async()=>{seen=true;await wait(5)},{prioridad:'interactiva'})
 ]);assert(seen,'chat interactivo debe convivir con una pesada');
 const s=C.configurar({maxTareas:2,maxUnidades:2});assert.equal(s.perfil.maxTareas,2);assert.equal(s.perfil.maxUnidades,2);
 // Con un presupuesto reducido no puede quedar una tarea pesada esperando a un equipo vacío.
 await wait(0);C.configurar({maxTareas:1,maxUnidades:.5});let release;const blocker=C.ejecutar('pesada solitaria','pesada',()=>new Promise(r=>release=r));await wait(0);assert.equal(typeof release,'function');assert.equal(C.snapshot().activos.length,1);
 let executed=false;const external=new AbortController();const queued=C.ejecutar('en cola','pesada',()=>{executed=true},{signal:external.signal});assert.equal(C.snapshot().cola.length,1);external.abort();await assert.rejects(queued,e=>e.name==='AbortError');assert.equal(C.snapshot().cola.length,0);assert.equal(executed,false);
 const pre=new AbortController();pre.abort();await assert.rejects(C.ejecutar('ya cancelada','ligera',()=>{executed=true},{signal:pre.signal}),e=>e.name==='AbortError');assert.equal(executed,false);
 let next=false;const nextJob=C.ejecutar('siguiente','pesada',()=>{next=true});assert.equal(C.snapshot().cola.length,1);release();await blocker;await nextJob;assert(next);await wait(0);
 console.log('OK trabajo pesado solo con presupuesto inferior a su peso, cancelación externa inmediata en cola, señal previamente cancelada y avance de la siguiente tarea');
 C.configurar({maxTareas:null,maxUnidades:null});
 console.log('OK carga adaptativa: 3 ligeras; 2 pesadas se turnan; pesada + chat conviven; overrides reversibles');
})().catch(e=>{console.error(e);process.exit(1)});

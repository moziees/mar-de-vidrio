/* Registro local de evidencias. No equipara cantidades técnicas a magnitudes TIME.
   Autor de SER/TIME: Moises Lozano Ledesma. Implementación de almacenamiento. */
(function(g){
'use strict';
let dbp;
function db(){if(!dbp)dbp=new Promise((resolve,reject)=>{if(!g.indexedDB)return reject(Error('Registro local no disponible'));const r=g.indexedDB.open('mdv_time_registro_v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('events',{autoIncrement:true});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Registro bloqueado'));}).catch(e=>{dbp=null;throw e;});return dbp;}
async function append(e){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('events','readwrite');const r=tx.objectStore('events').add(e);tx.oncomplete=()=>resolve(r.result);tx.onabort=tx.onerror=()=>reject(tx.error||Error('Registro no guardado'));});}
async function list(){const d=await db();return new Promise((resolve,reject)=>{const r=d.transaction('events').objectStore('events').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
async function hash(blob){if(blob===null)return null;const c=g.crypto;if(!c?.subtle)throw Error('SHA-256 local no disponible');let chain='';const step=4*1024*1024;for(let i=0;i<blob.size;i+=step){const part=hex(await c.subtle.digest('SHA-256',await blob.slice(i,i+step).arrayBuffer()));chain=hex(await c.subtle.digest('SHA-256',new TextEncoder().encode(chain+part)));}return {bytes:blob.size,hash:hex(await c.subtle.digest('SHA-256',new TextEncoder().encode(blob.size+':'+chain))),alg:'sha256-chain-4MiB-v1'};}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const protectedPath=p=>/^(?:core\/privado(?:\/|$)|core\/ser-time(?:-registro)?\.js$)/i.test(String(p).replace(/\\/g,'/'));
function localModel(m){if(m?.type==='chrome'||m?.type==='webllm')return true;try{const u=new URL(m?.url||'');return ['http:','https:'].includes(u.protocol)&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&!u.username&&!u.password;}catch(_){return false;}}
function create(store){let tail=Promise.resolve();function serial(fn){const run=tail.then(fn);tail=run.catch(()=>{});return run;}
return {append:e=>store.append({...e,at:Date.now(),magnitudes:null}),list:()=>store.list(),write:x=>serial(async()=>{
 const prev=await x.read(),expected=await hash(x.content),S_t=await hash(prev);const base={jobId:x.jobId||'',path:x.path,S_t,I_t:expected};
 if(same(S_t,expected)){await store.append({...base,phase:'sin-cambio',at:Date.now(),magnitudes:null});return {changed:false,verified:S_t};}
 const id=g.crypto.randomUUID();await store.append({...base,phase:'antes',ref:id,snapshot:prev,at:Date.now(),magnitudes:null});
 try{await x.write();const saved=await hash(await x.read());if(!same(expected,saved))throw Error('Prueba de integridad fallida: bytes distintos');const result={...base,phase:'integridad-superada',ref:id,S_t1:saved,prueba:'relectura SHA-256 por bloques',at:Date.now(),magnitudes:null};await store.append(result);return {changed:true,verified:saved,ref:id};}
 catch(e){let restored=false,restoreError='';try{await x.restore(prev);restored=same(S_t,await hash(await x.read()));}catch(r){restoreError=String(r.message||r);}await store.append({...base,phase:'fallo',ref:id,R_t:{motivo:String(e.message||e),restaurado:restored,restoreError},at:Date.now(),magnitudes:null});if(!restored)throw Error('Fallo de escritura y restauración no comprobada: '+e.message);throw e;}
 }),test:x=>serial(async()=>{
 const entries=await store.list(),previous=entries.findLast(e=>e.phase==='prueba'&&e.jobId===x.jobId&&e.signature===x.signature);
 let result;try{result=await x.run();}catch(e){if(e.name==='AbortError')throw e;result={ok:false,out:String(e.message||e)};}
 const repeated=!!previous&&!result.skipped&&same(previous.result,result);
 await store.append({phase:'prueba',jobId:x.jobId,signature:x.signature,result,...(result.skipped?{}:repeated?{D_t:{motivo:'misma prueba ejecutada, mismo estado y resultado'}}:result.ok?{S_t1:x.signature}:{R_t:{motivo:result.out||'prueba fallida'}}),at:Date.now(),magnitudes:null});
 return repeated?{...result,repeated:true}:result;
 })};}
const api={...create({append,list}),hash,same,protectedPath,localModel};g.MDVTIMERegistro=api;if(typeof module==='object'&&module.exports)module.exports={...api,create};
})(globalThis);

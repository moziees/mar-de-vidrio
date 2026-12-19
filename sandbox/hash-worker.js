/* Mar de Vidrio · worker ligero de integridad SHA-256.
   Solo calcula hashes; no recibe claves E2E ni estado de aplicación. */
const __hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2,'0')).join('');
async function __bufferOf(value){
  if(value instanceof ArrayBuffer) return value;
  if(ArrayBuffer.isView(value)) return value.buffer.slice(value.byteOffset,value.byteOffset+value.byteLength);
  if(value && typeof value.arrayBuffer === 'function') return value.arrayBuffer();
  throw new Error('Dato no hasheable');
}
async function __sha256(value){
  const buf=await __bufferOf(value);
  return __hex(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)));
}
self.onmessage=async ev=>{
  const d=ev.data||{}, id=d.id;
  try{
    if(d.op==='sha256'){
      self.postMessage({id,ok:true,hash:await __sha256(d.value)});return;
    }
    if(d.op==='sha256-batch'){
      const values=Array.isArray(d.values)?d.values:[], hashes=[];
      for(let i=0;i<values.length;i++){
        hashes.push(await __sha256(values[i]));
        if((i&15)===15) await new Promise(r=>setTimeout(r,0));
      }
      self.postMessage({id,ok:true,hashes});return;
    }
    self.postMessage({id,ok:false,error:'operación de hash desconocida'});
  }catch(e){self.postMessage({id,ok:false,error:String(e&&e.message||e)});}
};

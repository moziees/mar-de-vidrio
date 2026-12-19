/* Operaciones por bloques: sin copiar archivos completos a RAM. */
async function mdvCopiarFlujo(file, destino, signal, progreso=()=>{}) {
  const w=await destino.createWritable(); let pos=0; const block=(typeof mdvAdaptiveBlockSize==='function'?mdvAdaptiveBlockSize(256*1024,8*1024*1024):1024*1024);
  try {
    for(;pos<file.size;){
      if(signal?.aborted) throw new DOMException('Cancelado','AbortError');
      const end=Math.min(file.size,pos+block);
      const bytes=await file.slice(pos,end).arrayBuffer();
      if(bytes.byteLength!==end-pos)throw Error('Lectura incompleta en posición '+pos+' de '+file.size);
      if(signal?.aborted)throw new DOMException('Cancelado','AbortError');
      await w.write(bytes); pos+=bytes.byteLength; progreso(pos,file.size);
    }
    if(signal?.aborted) throw new DOMException('Cancelado','AbortError');
    await w.close();
    if((await destino.getFile()).size!==file.size) throw Error('Tamaño de destino incorrecto');
  }catch(e){try{await w.abort()}catch(_){} throw e;}
}
/* TAR POSIX/PAX: admite rutas UTF-8 y archivos > 8 GiB; escritura secuencial. */
const mdvTarEncoder=new TextEncoder();
function mdvTarHeader(name,size,type='0'){
  const b=new Uint8Array(512), put=(o,s)=>b.set(mdvTarEncoder.encode(s),o);
  const oct=(v,n)=>v.toString(8).padStart(n-1,'0')+'\0';
  put(0,name);put(100,'0000644\0');put(108,'0000000\0');put(116,'0000000\0');
  put(124,oct(size,12));put(136,'00000000000\0');b.fill(32,148,156);put(156,type);put(257,'ustar\0');put(263,'00');
  put(148,b.reduce((a,v)=>a+v,0).toString(8).padStart(6,'0')+'\0 ');return b;
}
function mdvPax(key,value){const s=' '+key+'='+value+'\n';let n=mdvTarEncoder.encode(s).length+1;for(;;){const r=mdvTarEncoder.encode(n+s);if(r.length===n)return r;n=r.length;}}
async function mdvTarFlujo(root,w,signal,progress=()=>{},omit=null){
  let seq=0,bytes=0,archiveBytes=0;
  const check=()=>{if(signal?.aborted)throw new DOMException('Cancelado','AbortError')};
  async function write(b){check();await w.write(b);archiveBytes+=b.byteLength;}
  async function pad(n){if(n%512)await write(new Uint8Array(512-n%512))}
  async function visit(dir,prefix){for await(const [name,h] of dir.entries()){
    check();if(omit&&h.kind==='file'&&await h.isSameEntry?.(omit))continue;
    if(name.includes('/')||name==='..'||name==='.')throw Error('Ruta inválida');
    const path=prefix+name+(h.kind==='directory'?'/':'');
    const f=h.kind==='file'?await h.getFile():null,n=f?.size||0;
    const p=mdvPax('path',path),s=mdvPax('size',String(n)),payload=new Uint8Array(p.length+s.length);payload.set(p);payload.set(s,p.length);
    await write(mdvTarHeader('PaxHeaders/'+(++seq),payload.length,'x'));await write(payload);await pad(payload.length);
    await write(mdvTarHeader('entry'+seq,n<=8589934591?n:0,h.kind==='directory'?'5':'0'));
    if(f){const block=(typeof mdvAdaptiveBlockSize==='function'?mdvAdaptiveBlockSize(256*1024,8*1024*1024):1024*1024);for(let pos=0;pos<n;){const end=Math.min(n,pos+block),b=await f.slice(pos,end).arrayBuffer();if(b.byteLength!==end-pos)throw Error('Lectura incompleta de '+path+' en posición '+pos+' de '+n);await write(b);pos+=b.byteLength;bytes+=b.byteLength;progress(path,bytes);}await pad(n);}
    else await visit(h,path);
  }}
  await visit(root,'');await write(new Uint8Array(1024));return {entries:seq,bytes,archiveBytes};
}
/* Archivo temporal OPFS: no se ensambla un Blob gigante en JavaScript.
   Solo se publican exportaciones cerradas y marcadas como completas. */
const mdvTarFolder='mdv-exportaciones-tar';
async function mdvTarSpool(root,storage,signal,progress=()=>{}){
  const check=()=>{if(signal?.aborted)throw new DOMException('Cancelado','AbortError');};
  check();const dir=await storage.getDirectoryHandle(mdvTarFolder,{create:true});
  const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  const id='tar-'+Date.now()+'-'+token,slot=await dir.getDirectoryHandle(id,{create:true});
  let w;
  try{
    const h=await slot.getFileHandle('proyecto.tar',{create:true});w=await h.createWritable();
    const result=await mdvTarFlujo(root,w,signal,progress);check();await w.close();w=null;check();
    const size=(await h.getFile()).size;if(size!==result.archiveBytes||size<1024||size%512)throw Error('Tamaño TAR no válido');
    const marker=await slot.getFileHandle('completo.json',{create:true});w=await marker.createWritable();
    await w.write(JSON.stringify({bytes:size,entries:result.entries}));check();await w.close();w=null;
    return {id,handle:h,...result};
  }catch(e){if(w)try{await w.abort()}catch(_){}try{await dir.removeEntry(id,{recursive:true})}catch(_){}throw e;}
}
async function mdvTarSaved(storage){
  let dir;try{dir=await storage.getDirectoryHandle(mdvTarFolder)}catch(e){if(e.name==='NotFoundError')return [];throw e;}
  const items=[];for await(const [id,slot] of dir.entries()){
    if(slot.kind!=='directory'||!/^tar-\d+-[a-f0-9]{32}$/.test(id))continue;
    try{const marker=JSON.parse(await (await (await slot.getFileHandle('completo.json')).getFile()).text());
      const h=await slot.getFileHandle('proyecto.tar'),f=await h.getFile();
      if(Number.isSafeInteger(marker.bytes)&&marker.bytes===f.size&&f.size>=1024&&f.size%512===0)items.push({id,handle:h,size:f.size});
    }catch(_){} // Copias incompletas no se ofrecen como descargas válidas.
  }return items.sort((a,b)=>b.id.localeCompare(a.id));
}
async function mdvDownloadTar(item){
  const f=await item.handle.getFile(),url=URL.createObjectURL(f),a=document.createElement('a');
  a.href=url;a.download='Mar-de-Vidrio-proyecto-'+item.id.slice(4,17)+'.tar';
  try{a.click();}finally{setTimeout(()=>URL.revokeObjectURL(url),300000);}
}
async function mdvRenderTarExports(){
  const host=document.getElementById('mdvTarExports');if(!host)return;host.replaceChildren();
  if(!navigator.storage?.getDirectory)return;
  try{const root=await navigator.storage.getDirectory(),items=await mdvTarSaved(root);
    for(const item of items){const row=document.createElement('div'),b=document.createElement('button'),del=document.createElement('button');
      b.type=del.type='button';b.textContent='Descargar TAR · '+new Date(Number(item.id.split('-')[1])).toLocaleString()+' · '+wsSize(item.size);
      b.onclick=()=>mdvDownloadTar(item).catch(e=>toast(e.message,'err'));
      del.textContent='Eliminar copia temporal';del.onclick=async()=>{if(!confirm('¿Eliminar esta copia temporal? No se modifica el proyecto.'))return;
        try{await (await root.getDirectoryHandle(mdvTarFolder)).removeEntry(item.id,{recursive:true});await mdvRenderTarExports();}catch(e){toast(e.message,'err');}};
      row.append(b,del);host.append(row);
    }
  }catch(e){host.textContent='No se pueden leer las exportaciones guardadas: '+e.message;}
}
let mdvExportCtl=null;
async function mdvExportarTar(_mdvDirect=false){
  if(mdvExportCtl)return toast('Ya hay una exportación activa');
  if(!wsHandle)return toast('Abre un proyecto primero');
  if(!window.showSaveFilePicker&&!navigator.storage?.getDirectory)return toast('Este navegador no dispone de escritura directa ni almacenamiento temporal. Utiliza la exportación ZIP.');
  const root=wsHandle,ctl=new AbortController();mdvExportCtl=ctl;let w;
  const status=document.getElementById('mdvProyectoEstado');
  const progress=(p,b)=>{if(status)status.textContent=p+' · '+wsSize(b)};
  try{
    // El selector necesita la activación del clic: se abre antes de entrar en la cola.
    const h=window.showSaveFilePicker?await window.showSaveFilePicker({suggestedName:'Mar-de-Vidrio-proyecto.tar',types:[{description:'Archivo TAR',accept:{'application/x-tar':['.tar']}}]}):null;
    const run=async()=>{
      if(ctl.signal.aborted)throw new DOMException('Cancelado','AbortError');
      if(h){w=await h.createWritable();const result=await mdvTarFlujo(root,w,ctl.signal,progress,h);if(ctl.signal.aborted)throw new DOMException('Cancelado','AbortError');await w.close();w=null;return result;}
      return mdvTarSpool(root,await navigator.storage.getDirectory(),ctl.signal,progress);
    };
    const result=(!_mdvDirect&&window.mdvCarga)?await window.mdvCarga.ejecutar('Workspace · exportar TAR','media',run,{signal:ctl.signal}):await run();
    if(result.handle){await mdvRenderTarExports();try{await mdvDownloadTar(result);}catch(e){if(status)status.textContent='TAR guardado. Descárgalo desde Exportaciones guardadas: '+e.message;return;}}
    if(status)status.textContent=(result.handle?'TAR guardado; descarga solicitada. Conserva la copia hasta comprobarla. ':'Exportación completa: ')+result.entries+' entradas, '+wsSize(result.bytes);
  }catch(e){if(w)try{await w.abort()}catch(_){}if(status)status.textContent='Exportación no completada: '+e.message;}
  finally{mdvExportCtl=null;}
}
function mdvCancelarExportacion(){mdvExportCtl?.abort()}

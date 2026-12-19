

/* ===== Adjuntos del clip ===== */
const attachments = [];
function mdvAdjuntoInlineBudget(){
  try{const m=typeof getActive==='function'?getActive():null,ctx=typeof contextTokensOf==='function'?contextTokensOf(m):0;if(ctx>0)return Math.max(16*1024,Math.floor(ctx*4*.12));}catch(_){}
  const p=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile():null;return p?.freeRatio!==null&&p?.freeRatio<.2?16*1024:64*1024;
}
function mdvAdjuntoPreviewDimension(){const p=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile():null;if(p?.freeRatio===null)return 2048;if(p.freeRatio>.55)return 4096;if(p.freeRatio>.3)return 3072;if(p.freeRatio>.15)return 2048;return 1280;}
async function mdvAdjuntoImagen(file){
  const ref='adjunto:'+crypto.randomUUID();try{await wsIdbPut(ref,file)}catch(_){}
  let dataUrl='';try{
    const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const max=mdvAdjuntoPreviewDimension(),scale=Math.min(1,max/Math.max(img.naturalWidth||1,img.naturalHeight||1)),w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale));const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);dataUrl=c.toDataURL(file.type==='image/png'?'image/png':'image/jpeg',.9);}finally{URL.revokeObjectURL(url)}}catch(_){try{dataUrl=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}catch(_){}}
  return {name:file.name,size:file.size,type:file.type,kind:'image',dataUrl,referencia:ref,archivo:file};
}
function fmtBytes(n){ n = +n || 0; return n >= 1048576 ? (n/1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n/1024)) + ' KB'; }
function attIcon(kind){ return kind==='image' ? '🖼' : kind==='text' ? '📄' : '📎'; }
function imageNoteHtml(){
  if(!attachments.some(a => a.kind === 'image')) return '';
  const targets = mesaModels.length >= 2 ? mesaModels.map(id => models.find(x => x.id === id)).filter(Boolean) : [getActive()].filter(Boolean);
  if(targets.some(m => m.type === 'ollama')) return '';
  return '<div class="attach-note">Las capturas e imágenes solo las leen los modelos locales de Ollama. El motor elegido no las recibirá.</div>';
}
function renderAttachments(){
  const wrap = $('#attachChips'); if(!wrap) return;
  wrap.hidden = attachments.length === 0;
  wrap.innerHTML = attachments.map((a,i) =>
    `<span class="attach-chip" title="${esc(a.name)}">${a.kind==='image' ? `<img src="${a.dataUrl}" alt="">` : `<span class="attach-ico">${attIcon(a.kind)}</span>`}<span class="attach-name">${esc(a.name)}</span><span class="attach-size">${fmtBytes(a.size)}</span>${(a.zip||a.kind==='carpeta-local')?'<button type="button" onclick="mdvAbrirAdjuntoEditable('+i+')">'+(a.zip?'Crear copia editable del ZIP':'Abrir carpeta original con Escudo')+'</button>':''}<button class="attach-x" type="button" onclick="removeAttachment(${i})" title="Quitar">×</button></span>`
  ).join('') + imageNoteHtml() + (attachments.some(a=>a.kind==='archivo-local') ? '<div class="attach-note">Archivos completos disponibles en el equipo.</div>' : '');
  const inp = $('#chatInput'), sb = $('#sendBtn');
  if(inp && sb) mdvRefreshChatSend();
}
function removeAttachment(i){ attachments.splice(i,1); renderAttachments(); }
function clearAttachments(){ attachments.length = 0; renderAttachments(); }
function mdvTextoMuestra(bytes){
 if(bytes[0]===255&&bytes[1]===254)return 'utf-16le';
 if(bytes[0]===254&&bytes[1]===255)return 'utf-16be';
 for(const b of bytes)if(b===0||b<9||(b>13&&b<32))return '';
 try{new TextDecoder('utf-8',{fatal:true}).decode(bytes,{stream:true});return 'utf-8'}catch{return ''}
}
async function mdvAbrirPaquete(file, soloDocumento=false){
 const leer=async(pos,n)=>{if(pos<0||pos+n>file.size)throw Error('ZIP truncado');return new Uint8Array(await file.slice(pos,pos+n).arrayBuffer())};
 const cola=await leer(Math.max(0,file.size-65557),Math.min(file.size,65557));
 const vista=b=>new DataView(b.buffer,b.byteOffset,b.byteLength);
 const fin=vista(cola);let pos=cola.length-22;
 while(pos>=0&&(fin.getUint32(pos,true)!==0x06054b50||pos+22+fin.getUint16(pos+20,true)!==cola.length))pos--;
 if(pos<0)throw Error('ZIP sin directorio final válido');
 const cantidad=fin.getUint16(pos+10,true),largo=fin.getUint32(pos+12,true);
 if(fin.getUint16(pos+4,true)||fin.getUint16(pos+6,true)||cantidad===65535||largo>8*1024*1024)throw Error('Este lector necesita un ZIP normal de un solo volumen; ZIP64 no está disponible.');
 const indice=await leer(fin.getUint32(pos+16,true),largo),d=vista(indice),inventario=[],fuentes=[];
 const texto=/\.(md|txt|rst|py|pyi|ipynb|js|jsx|ts|tsx|cjs|mjs|json|jsonl|toml|csv|ya?ml|ini|cfg|xml|html?|css|sh|c|cpp|h|hpp|rs|go|java|kt|lua|sql|tsv|cs|gd|gds|rb|swift|r|jl|properties)$/i;
 let cursor=0,disponible=4*1024*1024;
 for(let i=0;i<cantidad;i++){
  if(cursor+46>largo||d.getUint32(cursor,true)!==0x02014b50)throw Error('Entrada ZIP dañada');
  const u16=k=>d.getUint16(cursor+k,true),u32=k=>d.getUint32(cursor+k,true);
  const len=u16(28),nombre=new TextDecoder().decode(indice.subarray(cursor+46,cursor+46+len)),metodo=u16(10),flags=u16(8),packed=u32(20),size=u32(24),offset=u32(42);
  cursor+=46+len+u16(30)+u16(32);if(cursor>largo)throw Error('Índice truncado');
  if(nombre.endsWith('/') || (soloDocumento && nombre!=='word/document.xml'))continue;
  let estado='solo inventario';
  if(texto.test(nombre)||/(^|\/)(Dockerfile|Makefile|LICENSE|README)$/i.test(nombre)){
   if(flags&1)estado='cifrado';
   else if(size>disponible||size>1024*1024||packed>2*1024*1024)estado='fuente fuera del presupuesto de lectura';
   else if(metodo===0||metodo===8){
    const h=vista(await leer(offset,30));if(h.getUint32(0,true)!==0x04034b50)throw Error('Cabecera inválida en '+nombre);
    const bytes=await leer(offset+30+h.getUint16(26,true)+h.getUint16(28,true),packed);
    let raw=bytes;
    if(metodo===8){
     const infl=new pako.Inflate({raw:true,chunkSize:16384}),parts=[];let n=0;
     infl.onData=b=>{n+=b.length;if(n>size)throw Error('Tamaño de fuente inválido');parts.push(b)};
     infl.push(bytes,true);if(infl.err||!infl.ended||n!==size)throw Error('Fuente dañada: '+nombre);
     raw=new Uint8Array(n);let j=0;for(const b of parts){raw.set(b,j);j+=b.length}
    }
    if(raw.length!==size)throw Error('Longitud incorrecta en '+nombre);
    const enc=mdvTextoMuestra(raw.subarray(0,4096));if(enc){let contenido=new TextDecoder(enc).decode(raw);
     if(/^(word\/document\.xml|ppt\/slides\/slide\d+\.xml|content\.xml)$/.test(nombre)){
      const doc=new DOMParser().parseFromString(contenido,'application/xml');
      const parrafos=Array.from(doc.getElementsByTagNameNS('*','p'),p=>p.textContent);
      if(soloDocumento && !parrafos.length)throw Error('Documento sin párrafos legibles');
      if(parrafos.length)contenido=parrafos.join('\n');
     }
     if(soloDocumento)return contenido;
     fuentes.push('--- '+nombre+' ---\n'+contenido);disponible-=size;estado='texto leído'}
   }
  }
  inventario.push(nombre+' · '+size+' bytes · '+estado);
 }
 if(soloDocumento)throw Error('No se pudo leer el cuerpo del DOCX: '+(inventario[0]||'falta word/document.xml'));
 return 'Paquete ZIP: '+file.name+'\n'+inventario.join('\n')+'\n\n'+fuentes.join('\n\n');
}
// Índice virtual. El archivo original permanece en el equipo, también para la consola.
const mdvIndicesZip=new WeakMap();
async function mdvZipIndice(file,complete=false){
 if(!complete&&mdvIndicesZip.has(file))return mdvIndicesZip.get(file);
 const view=async(at,n)=>{
   if(!Number.isSafeInteger(at)||at<0||at+n>file.size)throw Error('ZIP truncado');
   return new DataView(await file.slice(at,at+n).arrayBuffer());
 };
 const base=Math.max(0,file.size-65557),tail=await view(base,file.size-base);
 let i=tail.byteLength-22;
 while(i>=0&&(tail.getUint32(i,true)!==0x06054b50||i+22+tail.getUint16(i+20,true)!==tail.byteLength))i--;
 if(i<0||tail.getUint16(i+4,true)||tail.getUint16(i+6,true))throw Error('ZIP dañado o dividido en volúmenes');
 let count=tail.getUint16(i+10,true),at=tail.getUint32(i+16,true);
 if(count===65535||at===0xffffffff){
   const loc=await view(base+i-20,20);
   if(loc.getUint32(0,true)!==0x07064b50)throw Error('Falta el localizador ZIP64');
   const end=await view(Number(loc.getBigUint64(8,true)),56);
   if(end.getUint32(0,true)!==0x06064b50)throw Error('Final ZIP64 inválido');
   count=Number(end.getBigUint64(32,true));at=Number(end.getBigUint64(48,true));
 }
 const map=new Map(),decode=new TextDecoder();
 let block,start=-1;
 for(let j=0;j<count;j++){
   if(!block||at-start+196651>block.byteLength&&start+block.byteLength<file.size){
     start=at;block=await view(start,Math.min(file.size-start,1048576));
   }
   const k=at-start,u=n=>block.getUint16(k+n,true),v=n=>block.getUint32(k+n,true);
   if(v(0)!==0x02014b50)throw Error('Entrada ZIP inválida');
   const path=decode.decode(new Uint8Array(block.buffer,k+46,u(28)));
   const entry={flags:u(8),method:u(10),crc:v(16),packed:v(20),size:v(24),offset:v(42)};
   let extra=k+46+u(28),end=extra+u(30);
   while(extra+4<=end){
     const id=block.getUint16(extra,true),len=block.getUint16(extra+2,true);extra+=4;
     if(id===1){
       let p=extra;
       for(const key of ['size','packed','offset'])if(entry[key]===0xffffffff){
         if(p+8>extra+len)throw Error('Entrada ZIP64 truncada');
         entry[key]=Number(block.getBigUint64(p,true));p+=8;
       }
     }
     extra+=len;
   }
   at+=46+u(28)+u(30)+u(32);
   if(!path||path.startsWith('/')||path.includes('\\')||path.includes('\0')||path.replace(/\/$/,'').split('/').some(part=>!part||part==='.'||part==='..')){
     if(complete)throw Error('Ruta ZIP no válida: '+path);
     continue;
   }
   if(!complete&&(path.endsWith('/')||wsIsSecretPath(path)))continue;
   if(complete&&(v(38)>>>16&0xf000)===0xa000)throw Error('El ZIP contiene un enlace simbólico: '+path);
   if(map.has(path))throw Error('Ruta ambigua en ZIP: '+path);
   map.set(path,entry);
 }
 if(!complete)mdvIndicesZip.set(file,map);return map;
}
const mdvZipMemoryEntryLimit = 8 * 1024 * 1024;
const mdvZipFiles = new WeakMap();
const mdvZipCrcTable = Uint32Array.from({length:256},(_,c)=>{
  for(let n=0;n<8;n++) c=(c>>>1)^((c&1)?0xedb88320:0);
  return c;
});

async function mdvZipEntryTo(file,e,signal,write){
  signal?.throwIfAborted();
  if(e.flags&1||![0,8].includes(e.method))throw Error('Entrada cifrada o método ZIP no admitido');
  const h=new DataView(await file.slice(e.offset,e.offset+30).arrayBuffer());
  if(h.byteLength!==30||h.getUint32(0,true)!==0x04034b50)throw Error('Cabecera ZIP inválida');
  const start=e.offset+30+h.getUint16(26,true)+h.getUint16(28,true);
  if(!Number.isSafeInteger(start+e.packed)||start+e.packed>file.size)throw Error('Entrada ZIP truncada');
  let stream=file.slice(start,start+e.packed).stream();
  if(e.method===8)stream=stream.pipeThrough(new DecompressionStream('deflate-raw'));
  const reader=stream.getReader();
  let length=0,crc=-1;
  const abort=()=>{reader.cancel(signal.reason).catch(()=>{});};
  signal?.addEventListener('abort',abort,{once:true});
  try{
    while(true){
      signal?.throwIfAborted();
      const {value,done}=await reader.read();
      if(done)break;
      length+=value.length;
      if(length>e.size)throw Error('Tamaño ZIP inválido');
      for(let i=0;i<value.length;i++)crc=(crc>>>8)^mdvZipCrcTable[(crc^value[i])&255];
      await write(value);
    }
    signal?.throwIfAborted();
    if(length!==e.size||((crc^-1)>>>0)!==e.crc)throw Error('Falló la integridad del archivo ZIP');
  }finally{
    signal?.removeEventListener('abort',abort);
    await reader.cancel().catch(()=>{});
  }
}

async function mdvZipTexto(file,path,signal){
  signal?.throwIfAborted();
  const idx=await mdvZipIndice(file);
  if(!path)return new Blob([Array.from(idx,([p,e])=>p+' · '+e.size+' bytes').join('\n')]);
  const e=idx.get(path);
  if(!e)throw Error('No se encuentra la ruta dentro del ZIP: '+path);
  if(e.size<=mdvZipMemoryEntryLimit){
    const parts=[];
    await mdvZipEntryTo(file,e,signal,bytes=>parts.push(bytes));
    return new Blob(parts);
  }

  let entries=mdvZipFiles.get(file);
  if(!entries){entries=new Map();mdvZipFiles.set(file,entries);}
  if(entries.has(path)){
    const cached=await entries.get(path).getFile();
    signal?.throwIfAborted();
    return cached;
  }
  if(!navigator.storage?.getDirectory)throw Error('Esta entrada grande requiere almacenamiento temporal del navegador');
  const root=await navigator.storage.getDirectory();
  const dir=await root.getDirectoryHandle('mdv-zip-lectura',{create:true});
  const name=crypto.randomUUID();
  let writer;
  try{
    const target=await dir.getFileHandle(name,{create:true});
    writer=await target.createWritable();
    await mdvZipEntryTo(file,e,signal,bytes=>writer.write(bytes));
    await writer.close();
    writer=null;
    signal?.throwIfAborted();
    const result=await target.getFile();
    const previous=entries.get(path);
    if(previous){
      await dir.removeEntry(name);
      return await previous.getFile();
    }
    entries.set(path,target);
    return result;
  }catch(error){
    if(writer)await writer.abort().catch(()=>{});
    await dir.removeEntry(name).catch(()=>{});
    throw error;
  }
}

async function mdvAbrirAdjuntoEditable(index){
  const attachment=attachments[index];
  if(!attachment)return;
  try{
    if(attachment.kind==='carpeta-local'){
      if(wsHandle&&!wsHandle.snapshot&&!localStorage.getItem(browserProjectKey)){
        toast('El Escudo ya usa la carpeta original: '+wsName);
        return;
      }
      await pickWorkspace();
    }else if(attachment.zip){
      await wsEnsureExternalAuthority('abrir una copia editable de '+attachment.name);
      const file=attachment.archivo;
      if(!(file instanceof Blob))throw Error('Vuelve a seleccionar el ZIP.');
      const entries=await mdvZipIndice(file,true);
      await mdvImportBrowserEntries(attachment.name,Array.from(entries,([path,entry])=>({
        path,folder:path.endsWith('/'),size:entry.size,
        copy:(write,signal)=>mdvZipEntryTo(file,entry,signal,write)
      })));
    }
  }catch(error){toast(error.message,'err');}
}

async function mdvImportBrowserEntries(name,entries){
  if(mdvBrowserImportCtl)throw Error('Ya hay una importación activa');
  if(!navigator.storage?.getDirectory)throw Error('Este navegador no ofrece almacenamiento para la copia editable.');
  const ctl=new AbortController(),status=document.getElementById('mdvProyectoEstado');
  const previous=wsHandle,mode=wsMode;
  mdvBrowserImportCtl=ctl;
  let storage,meta,committed=false;
  try{
    const bytes=entries.reduce((n,e)=>n+e.size,0);
    const estimate=await navigator.storage.estimate?.();
    if(estimate&&Number.isFinite(estimate.quota)&&Number.isFinite(estimate.usage)&&bytes>estimate.quota-estimate.usage)
      throw Error('Espacio insuficiente para la copia editable.');
    meta={id:'mdv-proyecto-'+crypto.randomUUID().replace(/-/g,''),name,importedAt:Date.now()};
    storage=await navigator.storage.getDirectory();
    const root=await storage.getDirectoryHandle(meta.id,{create:true});
    let copied=0;
    for(const entry of entries){
      ctl.signal.throwIfAborted();
      if(previous!==wsHandle||mode!==wsMode)throw Error('Cambió el proyecto o el permiso del Escudo.');
      const path=entry.path.replace(/\/$/,'');
      const parts=path.split('/');
      if(!path||parts.some(part=>!part||part==='.'||part==='..'||/[\\\u0000]/.test(part)))throw Error('Ruta no válida: '+path);
      let dir=root;
      for(const part of entry.folder?parts:parts.slice(0,-1))dir=await dir.getDirectoryHandle(part,{create:true});
      if(entry.folder)continue;
      if(status)status.textContent='Importando '+path+' · '+wsSize(copied)+' / '+wsSize(bytes);
      const target=await dir.getFileHandle(parts.at(-1),{create:true});
      if(entry.file)await mdvCopiarFlujo(entry.file,target,ctl.signal);
      else{
        const writer=await target.createWritable();
        try{await entry.copy(chunk=>writer.write(chunk),ctl.signal);await writer.close();}
        catch(error){await writer.abort().catch(()=>{});throw error;}
      }
      if((await target.getFile()).size!==entry.size)throw Error('El tamaño de la copia no coincide: '+path);
      copied+=entry.size;
    }
    ctl.signal.throwIfAborted();
    if(previous!==wsHandle||mode!==wsMode)throw Error('Cambió el proyecto o el permiso del Escudo.');
    localStorage.setItem(browserProjectsIndexKey,JSON.stringify([...mdvBrowserProjects(),meta]));
    committed=true;
    mdvActivateBrowserProject(root,meta);
    await refreshWsList();
    if(status)status.textContent='Copia editable lista · '+entries.length+' entradas · '+wsSize(copied);
    if(typeof mdvProjectConnected==='function')mdvProjectConnected().catch(()=>{});
  }catch(error){
    if(!committed&&storage&&meta)await storage.removeEntry(meta.id,{recursive:true}).catch(()=>{});
    if(status)status.textContent=error.message;
    throw error;
  }finally{mdvBrowserImportCtl=null;}
}

async function handleAttachFiles(list){
  const files = Array.from(list || []);
  for(const f of files){
    globalThis.mdvTerminal?.enlazarArchivo?.(f);
    if(attachments.some(a => a.name===f.name && a.size===f.size)) continue;
    const isImg = /^image\//.test(f.type || '');
    try{
      if(isImg){
        attachments.push(await mdvAdjuntoImagen(f));
      }else{
        const head=new Uint8Array(await f.slice(0,4096).arrayBuffer());
        const zip=head[0]===80&&head[1]===75&&((head[2]===3&&head[3]===4)||(head[2]===5&&head[3]===6));
        const pdf=String.fromCharCode(...head.subarray(0,5))==='%PDF-';
        let material=f,preview='';
        if(zip && /\.zip$/i.test(f.name)){
          const referencia='adjunto:'+crypto.randomUUID();
          const index=await mdvZipIndice(f);
          attachments.push({name:f.name,size:f.size,type:'application/zip',kind:'archivo-local',zip:true,preview:index.size+' archivos disponibles',referencia,archivo:f});
          try{await wsIdbPut('adjunto:'+referencia,f)}catch(_){toast('ZIP disponible durante esta sesión. No se pudo guardar en el navegador.');}
          continue;
        }
        if(zip||pdf){
          let body;
          if(zip){
            try{body=await mdvAbrirPaquete(f)}catch(e){
              attachments.push({name:f.name,size:f.size,type:f.type||'application/zip',kind:'archivo-local',preview:'Paquete grande o ZIP64: lectura disponible por consola/range.',referencia:'adjunto:'+crypto.randomUUID(),archivo:f});
              const entrada=attachments[attachments.length-1];try{await wsIdbPut('adjunto:'+entrada.referencia,f)}catch(_){};continue;
            }
          } else {const r=await pdfATexto(f);body='PDF · primeras '+r.paginas+' páginas, texto extraíble.\n'+r.texto}
          material=new File([body],f.name+'.txt',{type:'text/plain'});preview=body.slice(0,3000);
        }else{
          const enc=mdvTextoMuestra(head);
          if(!enc){
            attachments.push({name:f.name,size:f.size,type:f.type||'application/octet-stream',kind:'archivo-local',preview:'Archivo binario: disponible para Python y lectura por bloques.',referencia:'adjunto:'+crypto.randomUUID(),archivo:f});
            const entrada=attachments[attachments.length-1];try{await wsIdbPut('adjunto:'+entrada.referencia,f)}catch(_){};continue;
          }
          if(enc!=='utf-8'){
            const dec=new TextDecoder(enc),parts=[];
            for(let pos=0;pos<f.size;pos+=1024*1024){const end=Math.min(f.size,pos+1024*1024);parts.push(dec.decode(await f.slice(pos,end).arrayBuffer(),{stream:end<f.size}));}
            parts.push(dec.decode());material=new File(parts,f.name,{type:'text/plain'});
          }
        }
        const usados=attachments.filter(a=>a.kind==='text').reduce((n,a)=>n+new Blob([a.text||'']).size,0);
        if(material.size+usados>mdvAdjuntoInlineBudget()){
          attachments.push({name:f.name,size:f.size,type:'text/plain',kind:'archivo-local',preview,
            referencia:'adjunto:'+crypto.randomUUID(),archivo:material});
          const entrada=attachments[attachments.length-1];
          try{await wsIdbPut('adjunto:'+entrada.referencia,material)}catch(e){toast('Adjunto disponible durante esta sesión; persistencia no disponible (cuota o permiso): '+e.message,'err');}
        }else attachments.push({name:f.name,size:f.size,type:'text/plain',kind:'text',text:await material.text()});

      }
    }catch(e){ toast(f.name+' · '+e.message,'err'); }
  }
  renderAttachments();
}
/* Menús desplegables (clip, permiso e internet) */
function closeMenus(except){
  document.querySelectorAll('.mdv-menu').forEach(m => { if(m !== except) m.hidden = true; });
  document.querySelectorAll('[aria-haspopup="menu"]').forEach(b => {
    b.setAttribute('aria-expanded', String(!!except && b.dataset.menu === except.id));
  });
}
function placeMenu(menu, trigger){
  if(!trigger) return;
  menu.style.left = '0px'; menu.style.top = '0px';
  const r = trigger.getBoundingClientRect();
  const mw = menu.offsetWidth, mh = menu.offsetHeight;
  let left = Math.max(8, Math.min(r.left, window.innerWidth - mw - 8));
  let top = r.top - mh - 8;
  if(top < 8) top = (r.bottom + 8 + mh <= window.innerHeight) ? r.bottom + 8 : Math.max(8, window.innerHeight - mh - 8);
  menu.style.left = Math.round(left) + 'px';
  menu.style.top = Math.round(top) + 'px';
}
function openMenu(menu, trigger){
  if(!menu) return;
  const willOpen = menu.hidden;
  closeMenus(menu);
  menu.hidden = !willOpen;
  if(trigger) trigger.setAttribute('aria-expanded', String(willOpen));
  if(willOpen){
    placeMenu(menu, trigger);
    const first = menu.querySelector('.menu-item');
    if(first) setTimeout(() => first.focus(), 0);
  }
}
window.addEventListener('resize', () => closeMenus());
function toggleClipMenu(e){ if(e) e.stopPropagation(); openMenu($('#attachMenu'), e && e.currentTarget); }
function togglePermMenu(e){ if(e) e.stopPropagation(); openMenu($('#permMenu'), e && e.currentTarget); }
function closeClipMenu(){ closeMenus(); }
function pickFiles(){ closeMenus(); const inp = $('#attachInput'); if(inp) inp.click(); }
const clipFolderButton = document.querySelector('#attachMenu button[onclick="clipPickFolder()"]');
if(clipFolderButton){
  clipFolderButton.onclick = pickChatFolder;
}
async function pickChatFolder(){
  closeMenus();
  const input = document.createElement('input');
  input.type = 'file';
  input.webkitdirectory = true;
  input.multiple = true;
  input.addEventListener('change', async ()=>{
    const carpeta = indexChatFolder(input.files);
    if(!carpeta.files.size){toast('La carpeta no contiene archivos disponibles');return;}
    const referencia = 'adjunto:' + crypto.randomUUID();
    attachments.push({name:carpeta.name,size:carpeta.bytes,kind:'carpeta-local',
      preview:carpeta.files.size+' archivos',referencia,archivo:carpeta});
    renderAttachments();
    globalThis.mdvTerminal?.enlazarCarpeta?.(carpeta.name,[...new Set([...carpeta.files.keys()].map(p=>p.split('/')[0]))].slice(0,40));
    try{await wsIdbPut('adjunto:'+referencia,carpeta);}
    catch(_){toast('Carpeta adjunta disponible durante esta sesión.');}
  },{once:true});
  input.click();
}
function indexChatFolder(files){
  const carpeta = {name:'Carpeta',bytes:0,files:new Map()};
  for(const file of files){
    const rel = file.webkitRelativePath;
    const slash = rel.indexOf('/');
    if(slash<1) continue;
    const path = rel.slice(slash+1);
    if(!path || path.split('/').includes('..')) continue;
    carpeta.name = rel.slice(0,slash);
    carpeta.files.set(path,file);
    carpeta.bytes += file.size;
  }
  return carpeta;
}
async function listChatAttachment(file, route){
  let prefix = route.join('!/');
  let index;
  if(file.files instanceof Map){
    if(route.length&&wsIsSecretPath(route[0]))throw Error('La ruta no está disponible para lectura del chat');
    const nested = route.length>1 || /\.zip$/i.test(route[0]||'') ? file.files.get(route[0]) : null;
    if(nested){
      index = await mdvZipIndice(nested);
      prefix = route.slice(1).join('!/');
    }else index = file.files;
  }else index = await mdvZipIndice(file);
  prefix = prefix.replace(/\/$/,'');
  const children = new Set();
  for(const path of index.keys()){
    if(wsIsSecretPath(path))continue;
    if(prefix&&!path.startsWith(prefix+'/'))continue;
    const rel = prefix ? path.slice(prefix.length+1) : path;
    children.add(rel.includes('/') ? rel.split('/')[0]+'/' : rel);
  }
  if(prefix&&!children.size) throw new Error('La carpeta interna no existe o no contiene archivos');
  if(!route.length&&file.files instanceof Map){
    return JSON.stringify({archivos:file.files.size,bytes:file.bytes,entradas:[...children]});
  }
  return JSON.stringify([...children]);
}
document.addEventListener('click', e => { if(!e.target.closest('.menu-wrap')) closeMenus(); });
document.addEventListener('keydown', e => {
  if(e.key === 'Escape'){ closeMenus(); return; }
  const menu = e.target.closest && e.target.closest('.mdv-menu');
  if(!menu) return;
  const items = [...menu.querySelectorAll('.menu-item')];
  if(!items.length) return;
  const i = items.indexOf(document.activeElement);
  if(e.key === 'ArrowDown' || e.key === 'ArrowUp'){
    e.preventDefault();
    const d = e.key === 'ArrowDown' ? 1 : -1;
    items[(i + d + items.length) % items.length].focus();
  }else if(e.key === 'Home'){ e.preventDefault(); items[0].focus(); }
  else if(e.key === 'End'){ e.preventDefault(); items[items.length-1].focus(); }
});

const CLIP_EXT = /\.(txt|md|markdown|log|csv|tsv|json|html?|css|js|mjs|cjs|ts|tsx|jsx|py|sh|bash|sql|xml|ya?ml|ini|conf|cfg|env|png|jpe?g|webp|gif|bmp|svg)$/i;
function treeRoot(name){return {name,dirs:new Map(),files:new Map()}}
function addFolderFiles(files){
 const root=treeRoot('');for(const file of files){const parts=(file.webkitRelativePath||file.name).split('/');if(parts.length>1)root.name=parts.shift();let node=root;const name=parts.pop();for(const part of parts){if(!node.dirs.has(part))node.dirs.set(part,treeRoot(part));node=node.dirs.get(part)}node.files.set(name,file)}return root
}
async function saveProjectSession(){
 try{if(!wsHandle)throw Error('Selecciona una carpeta');const records=[];
 for(const [id,b] of wsPending){if(b.review?.root===wsHandle)records.push({path:b.path,content:b.content,before:b.review.before})}
 if(!records.length)throw Error('Compara primero una propuesta del chat');
 await wsIdbPut('review-session:'+wsName,records);toast('Revisión guardada · '+records.length+' archivos')
 }catch(e){toast(e.message,'err')}
}
async function resumeProjectSession(){
 try{if(!wsHandle)throw Error('Selecciona la carpeta del proyecto');const records=await wsIdbGet('review-session:'+wsName);
 if(!records?.length)throw Error('No hay una revisión guardada para esta carpeta');
 const box=document.getElementById('projectReview');box.replaceChildren();
 for(const r of records){const current=await wsRead(r.path).catch(e=>{if(e.name==='NotFoundError')return '';throw e});
 const row=document.createElement('details'),summary=document.createElement('summary'),pre=document.createElement('pre'),button=document.createElement('button');
 summary.textContent=r.path+(current===r.content?' · ya aplicado':current===r.before?' · coincide con la revisión':' · el original ha cambiado');pre.textContent=r.content;button.textContent='Descargar propuesta';button.onclick=()=>wsDownload(r.path,r.content);row.append(summary,pre,button);box.append(row)}
 }catch(e){toast(e.message,'err')}
}

function folderSnapshot(node){
 const denied=()=>{throw new DOMException('Carpeta de lectura. Descarga el archivo editado.','NotAllowedError')};
 const missing=()=>{throw new DOMException('Ruta inexistente','NotFoundError')};
 return {name:node.name,kind:'directory',snapshot:true,
 async getDirectoryHandle(name,opt){if(opt?.create)denied();return node.dirs.has(name)?folderSnapshot(node.dirs.get(name)):missing()},
 async getFileHandle(name,opt){if(opt?.create)denied();const file=node.files.get(name);if(!file)return missing();return {name,kind:'file',getFile:async()=>file,createWritable:denied}},
 async *entries(){for(const name of node.dirs.keys())yield [name,await this.getDirectoryHandle(name)];for(const name of node.files.keys())yield [name,await this.getFileHandle(name)]},
 async *values(){for await(const [,item] of this.entries())yield item},queryPermission:async opt=>opt?.mode==='readwrite'?'denied':'granted',requestPermission:async opt=>opt?.mode==='readwrite'?'denied':'granted',removeEntry:denied}
}
function projectBranch(dir,path){
 const details=document.createElement('details'),summary=document.createElement('summary');
 summary.textContent=dir.name;details.append(summary);
 details.addEventListener('toggle',async()=>{
 if(!details.open||details.dataset.loaded)return;details.dataset.loaded='1';
 const body=document.createElement('div');body.style.paddingInlineStart='1em';details.append(body);
 try{const entries=[];for await(const entry of dir.entries())entries.push(entry);entries.sort(([a,x],[b,y])=>x.kind===y.kind?a.localeCompare(b):x.kind==='directory'?-1:1);
 for(const [name,h] of entries){const rel=path+name;if(h.kind==='directory'){body.append(projectBranch(h,rel+'/'));continue}
 const btn=document.createElement('button');btn.textContent=name;btn.type='button';btn.style.display='block';btn.title=rel;btn.onclick=async()=>{try{const f=await h.getFile();await handleAttachFiles([new File([f],rel,{type:f.type})])}catch(e){toast(e.message,'err')}};body.append(btn)}
 }catch(e){body.remove();delete details.dataset.loaded;toast(e.message,'err')}
 });return details
}
function displayWorkspace(){const host=document.getElementById('projectTree');if(host&&wsHandle){const branch=projectBranch(wsHandle,'');host.replaceChildren(branch);branch.open=true}}
async function useSnapshot(files){if(!files.length)return;localStorage.removeItem(browserProjectKey);wsHandle=folderSnapshot(addFolderFiles(files));wsName=wsHandle.name;wsLastUndo=null;await wsIdbPut('handle',null).catch(()=>{});wsLastOp='Carpeta seleccionada en lectura';renderWsPanel();displayWorkspace();await refreshWsList()}
async function treeManifest(){const dir=wsHandle;if(!dir){toast('Abre una carpeta');return}const lines=[];async function walk(h,path){lines.push(path+'/');for await(const [name,child] of h.entries()){if(dir!==wsHandle)throw Error('La carpeta ha cambiado');const rel=path?path+'/'+name:name;if(child.kind==='directory')await walk(child,rel);else lines.push(rel)}}try{await walk(dir,'');await handleAttachFiles([new File([lines.join('\n')],dir.name+'-arbol.txt',{type:'text/plain'})])}catch(e){toast(e.message,'err')}}
/* «Abrir carpeta» y «Ver carpeta vinculada» usan la carpeta «ver», que es OTRA: no sustituyen la carpeta
   del Escudo (wsHandle, donde vive la app y tu PC). Antes la pisaban y se mezclaban las dos. */
async function clipPickFolder(current=false){
  closeClipMenu();
  if(current && typeof mdvVerRecuperar === 'function' && await mdvVerRecuperar()){ mdvVerPintar(); toast('Carpeta «ver»: ' + mdvVerHandle.name); return; }
  if(typeof mdvVerElegir === 'function') await mdvVerElegir();
}
async function captureScreen(){
  closeClipMenu();
  const md = navigator.mediaDevices;
  if(!md || !md.getDisplayMedia){ toast('Este navegador no permite capturar la pantalla'); return; }
  let stream;
  try{ stream = await md.getDisplayMedia({video:{frameRate:2}, audio:false}); }
  catch(e){
    if(e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) toast('Captura cancelada');
    else toast('No se pudo capturar: ' + ((e && e.message) || e));
    return;
  }
  try{
    const video = document.createElement('video');
    video.muted = true; video.playsInline = true; video.srcObject = stream;
    await video.play();
    for(let i = 0; i < 40 && !video.videoWidth; i++) await new Promise(r => setTimeout(r, 50));
    if(!video.videoWidth) throw new Error('la pantalla aún no estaba lista');
    const maxdim = mdvAdjuntoPreviewDimension();
    const vw = video.videoWidth, vh = video.videoHeight;
    const scale = Math.min(1, maxdim / Math.max(vw, vh));
    const w = Math.round(vw * scale), h = Math.round(vh * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').drawImage(video, 0, 0, w, h);
    let blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.9));
    if(!blob) throw new Error('imagen vacía');
    const stamp = new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');
    await handleAttachFiles([new File([blob], 'captura-' + stamp + '.jpg', {type:'image/jpeg'})]);
    toast('Captura adjuntada (' + w + '×' + h + ')');
  }catch(e){ toast('No se pudo guardar la captura: ' + ((e && e.message) || e)); }
  finally{ try{ stream.getTracks().forEach(t => t.stop()); }catch(_){} }
}

function attachBlockForModel(){
  const texts = attachments.filter(a=>a.kind==='text');
  const imgs = attachments.filter(a=>a.kind==='image');
  let out = '';
  if(texts.length){
    out += '\n\nArchivos adjuntos para analizar:\n' + texts.map(a =>
      '--- ' + a.name + ' ---\n```\n' + a.text + '\n```').join('\n\n');
  }
  const locales=attachments.filter(a=>a.kind==='archivo-local'||a.kind==='carpeta-local');
  if(locales.length) out+='\n\nArchivos completos disponibles: '+JSON.stringify(locales.map(a=>({nombre:a.name,bytes:a.archivo?.size??a.size,path:a.referencia})));
  if(imgs.length) out += '\n\n(Imágenes adjuntas: ' + imgs.map(a=>a.name).join(', ') + ')';
  return out;
}
function attachImagesForOllama(){
  return attachments.filter(a=>a.kind==='image').map(a => String(a.dataUrl).split(',')[1]).filter(Boolean);
}
const inputBoxEl = $('#inputBox');
['dragenter','dragover'].forEach(ev => inputBoxEl.addEventListener(ev, e => { e.preventDefault(); inputBoxEl.classList.add('drop'); }));
['dragleave','drop'].forEach(ev => inputBoxEl.addEventListener(ev, e => {
  e.preventDefault();
  if(ev==='dragleave' && inputBoxEl.contains(e.relatedTarget)) return;
  inputBoxEl.classList.remove('drop');
}));
inputBoxEl.addEventListener('drop', e => { if(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) handleAttachFiles(e.dataTransfer.files); });
chatInput.addEventListener('paste', e => {
  const files = Array.from(e.clipboardData?.items || []).filter(it => it.kind==='file').map(it => it.getAsFile()).filter(Boolean);
  if(files.length){ e.preventDefault(); handleAttachFiles(files); }
});

const WELCOME_HTML = chatMessages.innerHTML;

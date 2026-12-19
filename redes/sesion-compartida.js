/* Mar de Vidrio · Sesión Compartida
   Capa P2P E2E sobre la sala existente. Reutiliza el transporte Trystero y la
   frase de sala; nunca expone la clave a juegos, iframes ni sandbox workers.
   Multimedia/archivos viajan una sola vez por el canal de archivos existente;
   la sesión sincroniza referencias, reproducción y eventos de juego. */
(function(W){
  'use strict';
  const S={ctx:null,sendRaw:null,off:[],seq:0,current:null,mediaEl:null,applying:false,lastState:null,listeners:new Map(),outbound:new Map()};
  const enc=new TextEncoder(), dec=new TextDecoder();
  const kindOf=(mime='')=>mime.startsWith('video/')?'video':mime.startsWith('audio/')?'audio':mime.startsWith('image/')?'image':mime==='application/pdf'?'pdf':mime.startsWith('text/')?'text':'file';
  function safeData(v){
    const seen=new WeakSet();
    return JSON.parse(JSON.stringify(v,(k,x)=>{ if(typeof x==='function')return undefined; if(x&&typeof x==='object'){if(seen.has(x))return undefined;seen.add(x)} return x; }));
  }
  function panel(){return document.getElementById('mdvSesionCompartidaPanel')}
  function status(t){const e=document.getElementById('mdvSesionCompartidaEstado');if(e)e.textContent=t}
  function live(){return typeof W.mdvRedP2PContext==='function'?W.mdvRedP2PContext():{}}
  function connected(){const c=live();return !!(S.ctx&&c.transporte&&c.sala===S.ctx.sala)}
  async function send(msg,peer){
    if(!connected()||!S.sendRaw)throw new Error('Conecta una sala P2P primero');
    const body=JSON.stringify({v:1,seq:++S.seq,ts:Date.now(),...msg});
    const cipher=await W.mdvCifrar(body,S.ctx.frase,S.ctx.sala+' · sesión compartida');
    return S.sendRaw(cipher,peer);
  }
  async function recv(data,peer){
    try{
      const plain=await W.mdvDescifrar(data,S.ctx.frase,S.ctx.sala+' · sesión compartida');
      const m=JSON.parse(plain); if(!m||m.v!==1)return;
      if(m.type==='hello'){
        if(S.lastState)send({type:'state',state:S.lastState},peer).catch(()=>{});
        for(const o of S.outbound.values())send({type:'file-offer',resume:true,transfer:{fid:o.fid,partes:o.partes,nombre:o.nombre,mime:o.mime,peso:o.blob.size,chunk:o.chunk}},peer).catch(()=>{});
        return;
      }
      if(m.type==='state'){ await applyState(m.state,peer); return; }
      if(m.type==='media'){ await openShared(m.media,false,peer); return; }
      if(m.type==='file-offer'){ if(m.resume)await requestMissing(m.transfer,peer); else status('Archivo anunciado · esperando bloques'); return; }
      if(m.type==='file-state'){ status('Estado remoto · '+(m.transfer?.missingCount??'?')+' bloques pendientes'); return; }
      if(m.type==='file-need'){ await resendMissing(m.transfer,peer); return; }
      if(m.type==='file-final-request'){ const o=m.transfer?.fid&&S.outbound.get(m.transfer.fid);if(o)await sendFinal(o,peer); return; }
      if(m.type==='file-have'){ if(m.transfer?.fid)S.outbound.delete(m.transfer.fid); return; }
      if(m.type==='playback'){ applyPlayback(m.playback); return; }
      if(m.type==='game'){ emitGame(m.channel,m.data,peer); return; }
    }catch(_){ /* sin frase correcta, ruido */ }
  }
  function emitGame(channel,data,peer){
    const run=(set)=>{if(set)for(const fn of [...set])try{fn(data,{peer,channel})}catch(_){}};
    run(S.listeners.get(channel)); run(S.listeners.get('*'));
    for(const f of document.querySelectorAll('iframe')){
      try{f.contentWindow?.postMessage({type:'mdv:p2p:recv',channel,data,peer},'*')}catch(_){}
    }
  }
  function isKnownFrame(src){for(const f of document.querySelectorAll('iframe'))if(f.contentWindow===src)return true;return false}
  async function gameSend(channel,data){
    channel=String(channel||'game').trim(); if(!channel)throw new Error('Canal P2P vacío');
    const clean=safeData(data); await send({type:'game',channel,data:clean});
  }
  W.mdvP2P={
    get connected(){return connected()},
    get peers(){return live().peers?.size||0},
    send:gameSend,
    on(channel,fn){channel=String(channel||'*');if(typeof fn!=='function')return()=>{};let set=S.listeners.get(channel);if(!set)S.listeners.set(channel,set=new Set());set.add(fn);return()=>set.delete(fn)},
    off(channel,fn){S.listeners.get(String(channel||'*'))?.delete(fn)}
  };
  addEventListener('message',ev=>{
    const d=ev.data||{}; if(d.type!=='mdv:p2p:send'||!isKnownFrame(ev.source))return;
    gameSend(d.channel,d.data).catch(e=>{try{ev.source.postMessage({type:'mdv:p2p:error',error:e.message},'*')}catch(_){}});
  });
  async function loadBlob(id){return id&&typeof W.redChatFileGet==='function'?W.redChatFileGet(id):null}
  async function renderMedia(media){
    const host=document.getElementById('mdvSesionCompartidaVisor'); if(!host)return;
    host.replaceChildren(); S.mediaEl=null;
    const blob=await loadBlob(media.archivoId);
    if(!blob){host.textContent='Esperando el archivo compartido…';status('Sincronizado · esperando bloques del archivo');return}
    const url=URL.createObjectURL(blob), kind=media.kind||kindOf(media.mime||blob.type);
    let el;
    if(kind==='video'){el=document.createElement('video');el.controls=true;el.playsInline=true;}
    else if(kind==='audio'){el=document.createElement('audio');el.controls=true;}
    else if(kind==='image'){el=document.createElement('img');el.alt=media.nombre||'Imagen compartida';}
    else if(kind==='pdf'){el=document.createElement('iframe');el.title=media.nombre||'PDF compartido';el.style.minHeight='420px';}
    else if(kind==='text'){el=document.createElement('pre');el.textContent=await blob.text();}
    else{el=document.createElement('div');el.textContent=(media.nombre||'Archivo')+' · '+Math.round(blob.size/1024)+' KB';}
    if(['video','audio','image','pdf'].includes(kind))el.src=url;
    el.style.maxWidth='100%'; if(kind==='video')el.style.maxHeight='58vh';
    host.appendChild(el); S.mediaEl=(kind==='video'||kind==='audio')?el:null;
    if(S.mediaEl)bindPlayback(S.mediaEl,media.archivoId);
    const dl=document.createElement('button');dl.className='nf-mini';dl.textContent='Guardar copia';dl.onclick=()=>W.downloadBlob(blob,media.nombre||'archivo');host.appendChild(dl);
  }
  function playbackState(el,id){return{archivoId:id,time:Number(el.currentTime)||0,paused:!!el.paused,rate:Number(el.playbackRate)||1}}
  function bindPlayback(el,id){
    let lastPulse=0;
    const push=()=>{if(S.applying)return;const p=playbackState(el,id);S.lastState={media:S.current,playback:p};send({type:'playback',playback:p}).catch(()=>{})};
    for(const ev of ['play','pause','seeked','ratechange'])el.addEventListener(ev,push);
    el.addEventListener('timeupdate',()=>{const now=performance.now();if(!el.paused&&now-lastPulse>1500){lastPulse=now;push()}});
  }
  async function applyState(state,peer){
    if(!state||typeof state!=='object')return;
    if(state.media)await openShared(state.media,false,peer);
    if(state.playback)applyPlayback(state.playback);
  }
  function applyPlayback(p){
    const el=S.mediaEl;if(!el||!p||S.current?.archivoId!==p.archivoId)return;
    S.applying=true;
    try{if(Math.abs((el.currentTime||0)-(Number(p.time)||0))>.35)el.currentTime=Math.max(0,Number(p.time)||0);if(Number.isFinite(p.rate)&&p.rate>0)el.playbackRate=p.rate;if(p.paused){if(!el.paused)el.pause()}else if(el.paused)el.play().catch(()=>{});}finally{setTimeout(()=>{S.applying=false},0)}
  }
  async function openShared(media,broadcast=true,peer){
    if(!media?.archivoId)return; S.current={...media}; S.lastState={media:S.current};
    await renderMedia(S.current); status((peer?'Recibido de la sala':'Compartiendo')+' · '+(media.nombre||'archivo'));
    if(broadcast)await send({type:'media',media:S.current});
  }
  async function requestMissing(meta,peer){
    if(!meta?.fid||!meta?.partes||typeof W.redChatChunkState!=='function')return;
    const archivoId=(S.ctx?.sala||'sala')+':'+meta.fid;
    if(typeof W.redChatFileGet==='function'&&await W.redChatFileGet(archivoId)){await send({type:'file-have',transfer:{fid:meta.fid}},peer);return;}
    const st=await W.redChatChunkState(meta.fid,meta.partes);
    await send({type:'file-state',transfer:{fid:meta.fid,total:meta.partes,validRanges:st.validRanges,missingRanges:st.missingRanges,corruptRanges:st.corruptRanges,missingCount:st.missing.length}},peer);
    await send({type:'file-need',transfer:{fid:meta.fid,missingRanges:st.missingRanges,missing:st.missing.length<=256?st.missing:undefined,wantFinal:true}},peer);
    status(st.missing.length?'Reanudación · faltan '+st.missing.length+'/'+meta.partes+' bloques':'Reanudación · bloques completos, solicitando cierre');
  }
  function wantedIndices(req,total){
    if(Array.isArray(req?.missing))return req.missing.filter(i=>Number.isInteger(i)&&i>=0&&i<total);
    if(typeof W.redChatRangesToIndices==='function'&&Array.isArray(req?.missingRanges))return W.redChatRangesToIndices(req.missingRanges,total);
    return [];
  }
  async function resendMissing(req,peer){
    const o=req?.fid&&S.outbound.get(req.fid);if(!o)return;
    const wanted=wantedIndices(req,o.partes);
    for(const i of wanted){await sendChunk(o,i,peer);await new Promise(r=>setTimeout(r,0));}
    await sendFinal(o,peer);
  }
  async function sendChunk(o,i,peer){
    const buf=await o.blob.slice(i*o.chunk,Math.min(o.blob.size,(i+1)*o.chunk)).arrayBuffer();
    const hash=await W.redChatSha256Hex(buf);o.hashes[i]=hash;
    const m={tipo:'trozo',fid:o.fid,i,partes:o.partes,nombre:o.nombre,mime:o.mime,peso:o.blob.size,data:W.redChatBytesAB64(buf),hash,autor:o.autor,huella:o.huella,fecha:o.fecha};
    const c=await W.mdvCifrar(JSON.stringify(m),S.ctx.frase,S.ctx.sala);
    return live().transporte.chat(c,peer);
  }
  async function sendFinal(o,peer){
    for(let i=0;i<o.partes;i++)if(!o.hashes[i]){const b=await o.blob.slice(i*o.chunk,Math.min(o.blob.size,(i+1)*o.chunk)).arrayBuffer();o.hashes[i]=await W.redChatSha256Hex(b)}
    const rootHash=await W.redChatManifestHash(o.hashes);
    if(!o.fileHash)o.fileHash=await W.redChatSha256Hex(o.blob);
    const fin={tipo:'archivo',fid:o.fid,partes:o.partes,chunk:o.chunk,nombre:o.nombre,mime:o.mime,peso:o.blob.size,rootHash,fileHash:o.fileHash,hashAlg:'SHA-256-manifest-v1',autor:o.autor,huella:o.huella,fecha:o.fecha};
    const c=await W.mdvCifrar(JSON.stringify(fin),S.ctx.frase,S.ctx.sala);
    await live().transporte.chat(c,peer);return fin;
  }
  async function sendBlob(blob,nombre,opts={}){
    const lc=live(); if(!connected()||!lc.transporte?.chat)throw new Error('Conecta una sala P2P primero');
    if(!(blob instanceof Blob)||!blob.size)throw new Error('Archivo vacío');
    const idn=await W.mdvIdentidad(typeof W.redIdentidadQuien==='function'?W.redIdentidadQuien():W.redQuien());
    const CH=W.redChatChunkBytes(), partes=Math.max(1,Math.ceil(blob.size/CH));
    const fid='sc_'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
    const o={fid,blob,nombre,mime:blob.type||'application/octet-stream',partes,chunk:CH,hashes:new Array(partes),autor:W.redQuien(),huella:idn.huella,fecha:new Date().toLocaleString()};
    S.outbound.set(fid,o);
    await send({type:'file-offer',resume:false,transfer:{fid,partes,nombre:o.nombre,mime:o.mime,peso:blob.size,chunk:CH}}).catch(()=>{});
    status('Compartiendo '+nombre+' · 0/'+partes);
    for(let i=0;i<partes;i++){await sendChunk(o,i);status('Compartiendo '+nombre+' · '+(i+1)+'/'+partes);await new Promise(r=>setTimeout(r,0));}
    const fin=await sendFinal(o);
    const archivoId=await W.redChatGuardarArchivo(S.ctx.sala,fin,blob,{sourceRef:opts.sourceRef,narrativaId:opts.narrativaId||''});
    W.redPintaChat?.(S.ctx.sala);
    await openShared({archivoId,nombre,mime:fin.mime,peso:blob.size,kind:kindOf(fin.mime),transfer:{fid,partes}},true);
    return archivoId;
  }
  async function shareGallery(uid){
    const item=live().galeria?.find(x=>x.uid===uid);if(!item?.blob)throw new Error('No se encontró el recurso en Galería');
    return sendBlob(item.blob,item.nombre||'recurso',{sourceRef:{kind:'gallery',uid:item.uid}});
  }
  function mount(){
    const root=document.getElementById('redP2P');if(!root)return;
    let box=panel();if(!box){box=document.createElement('section');box.id='mdvSesionCompartidaPanel';box.className='red-post';root.appendChild(box)}
    box.innerHTML='<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><b>👥 Sesión compartida E2E</b><span id="mdvSesionCompartidaEstado" style="font-size:11px;color:var(--text-muted)"></span></div><div class="red-sub" style="margin-top:6px"><button class="nf-mini" id="mdvSCArchivo">Compartir archivo</button><select class="red-in" id="mdvSCGaleria" aria-label="Recurso de Galería"></select><button class="nf-mini" id="mdvSCGaleriaBtn">Compartir Galería</button><input id="mdvSCFile" type="file" hidden></div><div id="mdvSesionCompartidaVisor" style="margin-top:7px"></div><small>Vídeo/audio sincronizados · archivos compartidos una sola vez · juegos usan <code>mdvP2P.send(canal,dato)</code> o postMessage.</small>';
    const sel=document.getElementById('mdvSCGaleria');sel.append(new Option('Galería…',''));
    for(const x of (live().galeria||[])){if(x?.blob?.size)sel.append(new Option((x.kind||'archivo')+' · '+(x.nombre||x.uid),x.uid))}
    const fi=document.getElementById('mdvSCFile');document.getElementById('mdvSCArchivo').onclick=()=>fi.click();fi.onchange=async()=>{const f=fi.files?.[0];fi.value='';if(f)sendBlob(f,f.name).catch(e=>status(e.message))};
    document.getElementById('mdvSCGaleriaBtn').onclick=()=>{if(sel.value)shareGallery(sel.value).catch(e=>status(e.message))};
    status(connected()?'Sala conectada · '+(live().peers?.size||0)+' pares':'Conecta una sala para usar la sesión compartida');
    if(S.current)renderMedia(S.current).catch(()=>{});
  }
  function connect(ctx){
    disconnect(false); if(!ctx?.room||!ctx.frase||!ctx.sala)return;
    S.ctx=ctx; const [tx,rx]=ctx.room.makeAction('mdvSesion');S.sendRaw=tx;rx((data,peer)=>recv(data,peer));
    send({type:'hello'}).catch(()=>{});mount();
  }
  function disconnect(remount=true){S.ctx=null;S.sendRaw=null;S.lastState=null;if(remount)mount()}
  addEventListener('mdv:red-file-ready',ev=>{
    const d=ev.detail||{};if(S.current?.archivoId&&d.archivoId===S.current.archivoId)renderMedia(S.current).catch(()=>{});
    if(connected()&&d.fin?.fid)send({type:'file-have',transfer:{fid:d.fin.fid}}).catch(()=>{});
  });
  addEventListener('mdv:red-file-incomplete',ev=>{const d=ev.detail||{};if(!connected()||!d.fid)return;send({type:'file-state',transfer:{fid:d.fid,total:d.partes,validRanges:d.validRanges||[],missingRanges:d.missingRanges||[],corruptRanges:d.corruptRanges||[],missingCount:Array.isArray(d.missing)?d.missing.length:0}}).catch(()=>{});send({type:'file-need',transfer:{fid:d.fid,missingRanges:d.missingRanges||[],missing:Array.isArray(d.missing)&&d.missing.length<=256?d.missing:undefined}}).catch(()=>{});});
  addEventListener('mdv:red-file-root-mismatch',ev=>{const d=ev.detail||{};if(!connected()||!d.fid)return;status('Integridad final no coincide · conservando bloques y revalidando cierre');send({type:'file-state',transfer:{fid:d.fid,total:d.partes,status:'root-mismatch',reason:d.reason||'root',expectedRoot:d.expectedRoot||'',computedRoot:d.computedRoot||''}}).catch(()=>{});send({type:'file-final-request',transfer:{fid:d.fid,reason:d.reason||'root-mismatch'}}).catch(()=>{});});
  W.mdvSesionCompartidaConectar=connect;W.mdvSesionCompartidaDesconectar=disconnect;W.mdvSesionCompartidaMontar=mount;
  W.mdvSesionCompartidaCompartirGaleria=shareGallery;W.mdvSesionCompartidaEnviarBlob=sendBlob;W.mdvSesionCompartidaAbrirArchivoId=(id,meta={})=>openShared({archivoId:id,nombre:meta.nombre||'archivo',mime:meta.mime||'',peso:meta.peso||0,kind:kindOf(meta.mime||'')},true);
})(window);


/* ═══ RED · social P2P: muro, eventos, marketplace, foro firmados + canal cifrado ═══ */
const RED_LS = 'mdv_red_v1';
let redInit = false, redSala = null, redVista = null, redPeers = new Set();
function redQuien(){
  const p=typeof currentProfile==='function'?currentProfile():null;
  return String(p?.name||'').trim()||'Perfil';
}
function redIdentidadQuien(){
  const p=typeof currentProfile==='function'?currentProfile():null,legacy=redQuien();
  if(!p?.id)return legacy;
  const stable='mdv-perfil:'+p.id;
  try{const ls=JSON.parse(localStorage.getItem('mdv_identidades')||'{}');if(!ls[stable]&&ls[legacy]){ls[stable]=ls[legacy];localStorage.setItem('mdv_identidades',JSON.stringify(ls))}}catch(_){}
  return stable;
}

function redDatos(){ try{ return Object.assign({ muro: [], eventos: [], mercado: [], foro: [] }, JSON.parse(localStorage.getItem(RED_LS) || '{}')); }catch(_){ return { muro: [], eventos: [], mercado: [], foro: [] }; } }
function redGuarda(d){try{localStorage.setItem(RED_LS, JSON.stringify(d))}catch(e){toast('No se pudo guardar la publicación: '+e.message,'err');throw e}}

let redColaPublicaciones = Promise.resolve();
function redPublicar(texto, donde, extra, uid){
  const perfil = currentProfile();
  if(!perfil?.id || !perfil.name) return Promise.reject(Error('Activa o crea un perfil antes de publicar.'));
  const autor = String(perfil.name || 'Perfil').trim() || 'Perfil';
  const identidad = 'mdv-perfil:' + perfil.id;
  const tarea = redColaPublicaciones.then(() => redGuardarPublicacion(texto,donde,extra,uid,autor,identidad));
  redColaPublicaciones = tarea.catch(()=>{});
  return tarea;
}
async function redGuardarPublicacion(texto, donde, extra, uid, autor, identidad){
  const id = await mdvIdentidad(identidad);
  const fecha = new Date().toLocaleString();
  const sig = await mdvFirmar(texto, identidad);
  const post = {...extra, id:uid || crypto.randomUUID(), texto, fecha, firma:sig, huella:id.huella, autor};
  if(donde==='muro' && uid){
    post.perfilClave={kty:'EC',crv:'P-256',x:id.pub.x,y:id.pub.y};
    post.perfilFirma=await mdvFirmar(redFirmaPerfil(post),identidad);
    post.perfilId=await redIdPerfil(post.perfilClave);
  }
  const d = redDatos();
  d[donde].unshift(post);
  if(uid){
    localStorage.setItem(RED_LS,JSON.stringify(d));
    return post;
  }
  redGuarda(d);
  redPinta();
  return post;
}
window.mdvRedCompartirNarrativa=async function(narrativa){
  if(!narrativa?.id) throw Error('La historia no tiene referencia narrativa.');
  const comunidad=redSocialSala?.id||'',canal=redSocialSala?.canal||'',resumen=String(narrativa.texto||narrativa.premisa||'').trim();
  let pieza=(globalThis.galeriaItems||[]).find(x=>x.narrativaId===narrativa.id&&x.blob instanceof Blob);
  if(!pieza&&typeof galGuardar==='function')pieza=await galGuardar({kind:'text',blob:new Blob([JSON.stringify(narrativa,null,2)],{type:'application/json'}),nombre:nfSlug(narrativa.titulo||narrativa.id)+'.narrativa.json',prov:'NarraForge',narrativaId:narrativa.id,schema:narrativa.schema||'mdv-narrativa-v1'});
  const texto='📖 '+(narrativa.titulo||'Historia')+(resumen?'\n\n'+resumen.slice(0,4000):'');
  const extra={tema:'Historia',comunidad,canal,narrativa:{id:narrativa.id,schema:narrativa.schema||'mdv-narrativa-v1',titulo:narrativa.titulo||'',genero:narrativa.genero||'',estructura:narrativa.estructura||''}};
  const post=pieza?await redPublicarCreacion(texto,pieza,'Historia',comunidad,false,'',canal):await redPublicar(texto,'muro',extra,crypto.randomUUID());
  Object.assign(post,extra);const d=redDatos(),ix=d.muro.findIndex(x=>x.id===post.id);if(ix>=0){d.muro[ix]=post;redGuarda(d)}
  redPinta();redSocialDifundir(post);
  if(!comunidad&&typeof wsRawWrite==='function'&&typeof wsHandle!=='undefined'&&wsHandle){try{await wsRawWrite('mdv_publico/historias/'+nfSlug(narrativa.titulo||narrativa.id)+'.json',JSON.stringify(narrativa,null,2))}catch(_){}}
  abrirVentana('red');document.querySelector('#redBar button[data-r="muro"]')?.click();return post;
};
window.mdvRedEnviarNarrativaP2P=async function(narrativa){
  if(!redTransporte||!redSala) throw Error('Conecta una sala P2P antes de enviar la historia.');
  const blob=new Blob([JSON.stringify(narrativa,null,2)],{type:'application/json'}),nombre=nfSlug(narrativa.titulo||narrativa.id)+'.narrativa.json';
  return mdvRedEnviarArchivoP2P(blob,nombre,'application/json',{narrativaId:narrativa.id});
};
window.mdvRedEnviarArchivoP2P=async function(blob,nombre,mime,opts={}){
  if(!(blob instanceof Blob)||!blob.size) throw Error('Archivo vacío.');
  if(typeof mdvSesionCompartidaEnviarBlob==='function') return mdvSesionCompartidaEnviarBlob(blob,nombre,{sourceRef:opts.sourceRef,narrativaId:opts.narrativaId});
  throw Error('La sesión compartida P2P no está disponible. Conecta una sala e inténtalo de nuevo.');
};

function foroFusionaHilo(h){
  if(!h || !h.id) return;
  const d = redDatos();
  const ex = d.foro.find(x => x.id === h.id);
  if(ex){
    ex.texto = h.texto || ex.texto; ex.cuerpo = h.cuerpo || ex.cuerpo;
    ex.etiqueta = h.etiqueta || ex.etiqueta; ex.autor = h.autor || ex.autor;
    ex.huella = h.huella || ex.huella; ex.fecha = h.fecha || ex.fecha;
    ex.respuestas = (ex.respuestas || []).concat(h.respuestas || []);
    ex.respuestas = ex.respuestas.filter((r, i, a) => a.findIndex(y => y.fecha === r.fecha && y.autor === r.autor && y.texto === r.texto) === i);
  }else{
    d.foro.unshift(h);
  }
  redGuarda(d); redPinta();
}
function foroFusionaRespuesta(id, r){
  if(!id || !r) return;
  const d = redDatos();
  const h = d.foro.find(x => x.id === id);
  if(!h) return;
  h.respuestas = h.respuestas || [];
  if(!h.respuestas.some(y => y.fecha === r.fecha && y.autor === r.autor && y.texto === r.texto)) h.respuestas.push(r);
  redGuarda(d); redPinta();
}
async function redForoDifunde(obj){
  if(!redTransporte || !redTransporte.foro) return;
  const plano = JSON.stringify(obj);
  const cifrado = redTransporte.frase ? await mdvCifrar(plano, redTransporte.frase, redSala) : plano;
  await redTransporte.foro(cifrado);
}
async function foroAPc(){
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» primero', 'err'); return; }
  const d = redDatos();
  const indice = [];
  try{
    for(const p of d.foro){
      const tema = String(p.texto || 'HILO').replace(/^HILO:\s*/, '');
      let md = '# ' + tema + '\n\n' + (p.autor || '') + ' · ' + (p.fecha || '') + ' · ' + (p.etiqueta || 'general') + '\n\n' + (p.cuerpo || '') + '\n\n## Respuestas\n';
      md += (p.respuestas || []).map(r => '- **' + (r.autor || '?') + '** (' + (r.fecha || '') + '): ' + (r.texto || '')).join('\n') || '—';
      const rel = 'mdv_foro/' + nfSlug(tema) + '.md';
      await wsWrite(rel, md + '\n');
      indice.push({ id: p.id, tema, autor: p.autor || '', fecha: p.fecha || '', etiqueta: p.etiqueta || 'general', respuestas: (p.respuestas || []).length, archivo: rel });
    }
    await wsWrite('mdv_foro/index.json', JSON.stringify({ actualizado: new Date().toISOString(), hilos: indice }, null, 2));
    toast('Foro → PC: mdv_foro/ (' + indice.length + ' hilo(s))');
  }catch(e){ toast('No se pudo guardar el foro: ' + ((e && e.message) || e), 'err'); }
}

const RED_TEMAS = ['Imagen','Audio','Vídeo','Texto','Historia','Juego','Código','Aprendizaje','Proyecto'];
let redBorradorPieza = '';
let redBorradorTema = '';
let redBorradorRemezcla = null;
let redBorradorPermiso = false;
let redBorradorArchivo = null;
let redPublicandoCreacion = false;
function redPiezaPublicable(piece){
  if(!piece?.blob?.size)return false;
  if(['image','audio','video'].includes(piece.kind))return piece.blob.type.startsWith(piece.kind+'/')&&piece.blob.type!=='image/svg+xml';
  return ['text','file'].includes(piece.kind);
}
async function redAdjuntoResolver(rec){
  if(!rec)return null;if(rec.blob instanceof Blob)return rec;
  let blob=null;if(rec.assetId){const a=await redChatGet('assets',rec.assetId).catch(()=>null);blob=a?.blob instanceof Blob?a.blob:null}
  if(!blob&&rec.sourceRef)blob=await redChatResolveRef(rec.sourceRef);
  return blob?{...rec,blob}:rec;
}
async function redAdjuntoGet(uid){return redAdjuntoResolver(await galTransaction('readonly',store=>store.get(uid),'adjuntosMuro'))}
async function redAdjuntoPutDesdeGaleria(meta,piece){
  const rec={...meta,revisionMontaje:piece.revisionMontaje,originRef:piece.sourceRef||null,originMeta:{schema:piece.schema||'',narrativaId:piece.narrativaId||'',mundoRef:piece.mundoRef||'',motorRef:piece.motorRef||'',motorBrief:piece.motorBrief||null,oficioRef:piece.oficioRef||''}};
  if(!piece.temporal&&piece.uid)rec.sourceRef={kind:'gallery',uid:piece.uid};
  else{const asset=await redChatAssetPut(piece.blob,'');rec.assetId=asset.id}
  return galTransaction('readwrite',store=>store.put(rec),'adjuntosMuro');
}
async function redAdjuntoPutBlob(file){
  const asset=await redChatAssetPut(file.blob,'');const rec={...file,assetId:asset.id};delete rec.blob;
  await galTransaction('readwrite',store=>store.put(rec),'adjuntosMuro');return {...rec,blob:file.blob};
}
function redAbrirConPieza(uid){
  const piece=galeriaItems.find(item=>item.uid===uid && redPiezaPublicable(item));
  if(!piece) return;
  if(redBorradorPieza!==uid) redBorradorPermiso=false;
  redBorradorPieza=uid;
  redBorradorTema=piece.narrativaId?'Historia':({image:'Imagen',audio:'Audio',video:'Vídeo',text:'Texto',file:'Proyecto'}[piece.kind]||'Proyecto');
  abrirVentana('red');
  document.querySelector('#redBar button[data-r="muro"]')?.click();
  document.getElementById('redTxt')?.focus();
}
function redOrigenRemezcla(borrador,pieza,comunidad,posts){
  if(!borrador) return '';
  const origen=posts.find(p=>p.id===borrador.id && (p.comunidad || '')===comunidad);
  if(borrador.comunidad!==comunidad || !origen?.creacion || origen.permiteRemezcla!==true){
    throw new Error('La obra original no autoriza una remezcla en este muro');
  }
  if(!pieza || pieza.uid===borrador.copia) throw new Error('Selecciona el archivo de la versión editada');
  return origen.id;
}
async function redPrepararRemezcla(post){
  const anterior=redDatos().muro.find(p=>p.id===post.id && (p.comunidad || '')===(post.comunidad || ''));
  if(!anterior?.creacion || anterior.permiteRemezcla!==true) throw new Error('La publicación no permite remezclas');
  const adjunto=await redAdjuntoGet(anterior.id) || await redSocialPedirArchivo(anterior);
  if(!redPiezaPublicable(adjunto)) throw new Error('No se pudo abrir la obra original');
  if((redSocialSala?.id || '')!==(anterior.comunidad || '')) throw new Error('Vuelve al muro de la obra para preparar la remezcla');
  const copia=await galGuardar({kind:adjunto.kind,blob:adjunto.blob,nombre:'Base para remezcla · '+adjunto.nombre,prov:'Remezcla'});
  redBorradorRemezcla={id:anterior.id,comunidad:anterior.comunidad || '',copia:copia.uid};
  redBorradorPieza='';
  redBorradorArchivo=null;
  redBorradorPermiso=false;
  if(winActual==='red' && !document.getElementById('mdvWin').hidden){
    document.querySelector('#redBar [data-r="muro"]').click();
    document.getElementById('redRemezclaOrigen').scrollIntoView({block:'center'});
    document.getElementById('redRemezclaArchivo').focus({preventScroll:true});
  }
}
async function redPublicarCreacion(text, piece, topic, comunidad, permiteRemezcla, derivadaDe, canal){
  if(!redPiezaPublicable(piece)) throw new Error('La pieza elegida ya no está disponible');
  const uid=crypto.randomUUID();
  const meta={uid,nombre:String(piece.nombre||'Creación'),kind:piece.kind,origen:String(piece.prov||''),originRef:piece.sourceRef||null,originMeta:{schema:piece.schema||'',narrativaId:piece.narrativaId||'',mundoRef:piece.mundoRef||'',motorRef:piece.motorRef||'',motorBrief:piece.motorBrief||null,oficioRef:piece.oficioRef||'',montajeRef:piece.montajeRef||'',proyectoNombre:piece.proyectoNombre||'',revisionMontaje:piece.revisionMontaje||'',sourceRefs:piece.sourceRefs||[]}};
  await redAdjuntoPutDesdeGaleria(meta,piece);
  try{ return await redPublicar(text,'muro',{creacion:meta,tema:topic,comunidad,permiteRemezcla,derivadaDe,canal},uid); }
  catch(e){
    await galTransaction('readwrite',store=>store.delete(uid),'adjuntosMuro').catch(()=>{});
    throw e;
  }
}
function redPintaAdjunto(post, card){
  const meta=post.creacion;
  if(!meta || typeof meta.uid!=='string' || meta.uid!==post.id) return;
  const group=document.createElement('div');
  group.className='red-composer';
  const caption=document.createElement('div');
  caption.textContent=String(meta.nombre||'Creación')+(meta.origen?' · '+meta.origen:'');
  group.appendChild(caption);
  if(meta.kind==='video' && meta.origen==='Editor manual'){
    const editar=document.createElement('button');editar.textContent='Buscar edición local';editar.className='mini-btn';
    editar.onclick=async()=>{try{const adj=await redAdjuntoGet(post.id);if(adj?.revisionMontaje)await abrirRevisionMontaje(adj.revisionMontaje);else toast('Esta publicación no tiene una edición guardada en este navegador.')}catch(e){toast(e.message)}};
    group.append(editar);
  }
  const status=document.createElement('p');status.className='hint';status.setAttribute('role','status');
  const view=document.createElement('button');view.type='button';view.className='mini-btn';view.textContent='Abrir archivo';
  group.append(view,status);
  if(meta.originRef){const origen=document.createElement('button');origen.type='button';origen.className='mini-btn';origen.textContent='Abrir origen';origen.onclick=async()=>{origen.disabled=true;try{const file=await redAdjuntoGet(meta.uid)||await redSocialPedirArchivo(post);if(!file?.blob)throw Error('El archivo de origen no está disponible.');if(typeof mdvAbrirSourceRef!=='function')throw Error('El enrutador de origen no está disponible.');await mdvAbrirSourceRef(meta.originRef,file.blob,{...meta.originMeta,nombre:meta.nombre,kind:meta.kind,prov:meta.origen})}catch(e){status.textContent=e.message}finally{origen.disabled=false}};group.appendChild(origen)}
  if(post.permiteRemezcla===true){
    const remix=document.createElement('button');
    remix.type='button';
    remix.className='mini-btn';
    remix.textContent='Preparar remezcla';
    remix.addEventListener('click',async()=>{
      remix.disabled=true;
      try{ await redPrepararRemezcla(post); }
      catch(e){ status.textContent=e.message; }
      finally{ remix.disabled=false; }
    });
    group.appendChild(remix);
  }
  view.addEventListener('click',async()=>{
    view.disabled=true;
    try{
      const file=await redAdjuntoGet(meta.uid) || await redSocialPedirArchivo(post);
      if(!redPiezaPublicable(file)) throw new Error('El archivo no está en este navegador');
      if(!group.isConnected) return;
      let media=null,mediaUrl='';
      if(['image','audio','video'].includes(file.kind)){
        media=document.createElement(file.kind==='image'?'img':file.kind);mediaUrl=URL.createObjectURL(file.blob);
        if(file.kind==='video')redRetomarVideo(media,post.id);media.src=mediaUrl;
        if(file.kind==='image') media.alt=file.nombre; else { media.controls=true; media.preload='metadata'; }
        media.style.cssText='display:block;max-width:100%;max-height:380px';group.dataset.mediaUrl=mediaUrl;group.insertBefore(media,view);
      }else if(file.kind==='text'){
        const pre=document.createElement('pre');pre.style.cssText='white-space:pre-wrap;max-height:320px;overflow:auto;text-align:left';pre.textContent=(await file.blob.text()).slice(0,20000);group.insertBefore(pre,view);media=pre;
      }else{
        const info=document.createElement('p');info.className='hint';info.textContent='Archivo · '+(file.nombre||'sin nombre')+' · '+wsSize(file.blob.size);group.insertBefore(info,view);media=info;
      }
      const save=document.createElement('button');save.type='button';save.className='mini-btn';save.textContent='Descargar archivo';
      save.addEventListener('click',()=>downloadBlob(file.blob,file.nombre));
      const shared=new File([file.blob],file.nombre,{type:file.blob.type});
      if(navigator.canShare?.({files:[shared]})){
        const share=document.createElement('button');share.type='button';share.className='mini-btn';share.textContent='Compartir archivo';
        share.addEventListener('click',async()=>{
          try{ await navigator.share({files:[shared],text:String(post.texto||'')}); }
          catch(e){ if(e.name!=='AbortError') status.textContent='No se pudo compartir. Puedes descargar el archivo.'; }
        });
        group.appendChild(share);
      }
      view.replaceWith(save);
    }catch(e){ status.textContent=e.message;view.disabled=false; }
  });
  card.appendChild(group);
  return view;
}
function redNormalizaBusqueda(texto){function redPintaNarrativa(post,card){
  if(!post?.narrativa?.id)return null;
  const box=document.createElement('div');box.className='red-sub';
  const b=document.createElement('button');b.type='button';b.className='mini-btn';b.textContent='Abrir historia · '+(post.narrativa.titulo||'NarraForge');
  const st=document.createElement('span');st.className='hint';
  b.onclick=async()=>{b.disabled=true;try{
    let doc=typeof mdvNarrativaObtener==='function'?mdvNarrativaObtener(post.narrativa.id):null;
    if(!doc&&post.creacion){const f=await redAdjuntoGet(post.id)||await redSocialPedirArchivo(post);if(f?.blob){try{doc=JSON.parse(await f.blob.text())}catch(_){}}}
    if(!doc)throw Error('La historia completa no está disponible todavía en este dispositivo.');
    if(typeof nfImportarNarrativa!=='function')throw Error('NarraForge no está disponible.');
    nfImportarNarrativa(doc);if(typeof abrirVentana==='function')abrirVentana('forjas');if(typeof forjaVer==='function')forjaVer('narra');
  }catch(e){st.textContent=e.message}finally{b.disabled=false}};
  box.append(b,st);card.appendChild(box);return b;
}

  return String(texto||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
}
function redRespuestasMuro(post, tarjeta){
  const hilo = document.createElement('section');
  hilo.className = 'red-replies';
  hilo.hidden = true;
  hilo.setAttribute('aria-label', 'Respuestas a la publicación');
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'nf-mini';
  boton.setAttribute('aria-expanded','false');
  hilo.dataset.redRespuestas=post.id;
  hilo.addEventListener('mdv-respuestas',e=>pintar(e.detail));
  const lista = document.createElement('div');
  const pintar = respuestas => {
    lista.replaceChildren();
    for(const r of respuestas){
      const autor = document.createElement('b');
      autor.textContent = r.autor || 'Perfil local';
      const texto = document.createElement('p');
      texto.textContent = r.texto;
      if(r.fecha){const fecha=document.createElement('small');fecha.textContent=new Date(r.fecha).toLocaleString();lista.append(autor,fecha,texto);}else lista.append(autor,texto);
    }
    boton.textContent = respuestas.length ? 'Respuestas (' + respuestas.length + ')' : 'Responder';
  };
  pintar(Array.isArray(post.respuestas) ? post.respuestas : []);
  const form = document.createElement('form');
  const campo = document.createElement('input');
  campo.className = 'red-in';
  campo.placeholder = 'Escribe una respuesta';
  campo.setAttribute('aria-label','Respuesta');
  campo.required = true;
  const guardar = document.createElement('button');
  guardar.type = 'submit';
  guardar.className = 'nf-mini';
  guardar.textContent = 'Enviar';
  form.append(campo,guardar);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const texto = campo.value.trim();
    if(!texto) return;
    const d = redDatos();
    const actual = d.muro.find(p => p.id === post.id);
    if(!actual){ toast('La publicación ya no está disponible','err'); return; }
    const respuestas = Array.isArray(actual.respuestas) ? actual.respuestas : [];
    const perfil=currentProfile?.();
    actual.respuestas = [...respuestas,{id:crypto.randomUUID(), autor:redQuien(), perfilId:perfil?.id||'', fecha:new Date().toISOString(), texto}];
    try{ localStorage.setItem(RED_LS,JSON.stringify(d)); }
    catch(e){ toast('No se pudo guardar la respuesta: '+e.message,'err'); return; }
    pintar(actual.respuestas);
    redMostrarRespuestas(actual);
    redSocialDifundir(actual,actual.respuestas.at(-1).id);
    campo.value = '';
    campo.focus();
  });
  hilo.append(lista,form);
  tarjeta.appendChild(hilo);
  boton.addEventListener('click', () => {
    hilo.hidden = !hilo.hidden;
    boton.setAttribute('aria-expanded', String(!hilo.hidden));
    if(!hilo.hidden) campo.focus();
  });
  return boton;
}
function redPinta(){
  const d = redDatos();
  document.querySelector('#redVideos .red-video-resultados')?.actualizar?.();
  const muro = document.getElementById('redMuro');
  if(muro){
    const draft = document.getElementById('redTxt')?.value || '';
    const search = document.getElementById('redMuroSearch')?.value || '';
    const topicFilter = document.getElementById('redMuroTema')?.value || '';
    muro.querySelectorAll('video').forEach(media=>redVideosActivos.get(media)?.cerrar());
    muro.querySelectorAll('[data-media-url]').forEach(el=>URL.revokeObjectURL(el.dataset.mediaUrl));
    muro.innerHTML = '<div id="redHistorias" style="display:flex;gap:10px;overflow-x:auto;padding:4px 2px 8px;margin-bottom:8px"></div>'
      + '<section id="redHistVisor" class="red-composer" aria-label="Historia" hidden></section>'
      + '<section class="red-composer" aria-label="Crear publicación"><label for="redTxt"><b>Nueva publicación</b></label>'
      + '<div id="redPublicarPerfil" role="status"></div>'
      + '<button type="button" class="mini-btn" id="redElegirPerfil">Abrir Perfiles</button>'
      + '<textarea id="redTxt" class="red-in" rows="2" placeholder="Escribe una publicación"></textarea>'
      + '<div class="red-composer-options"><label>Creación de la galería <select id="redPieza" class="red-in"><option value="">Sin archivo</option></select></label>'
      + '<label>Tema <select id="redTema" class="red-in"><option value="">Sin tema</option></select></label></div>'
      + '<label id="redPermisoFila" hidden><input type="checkbox" id="redPermisoRemezcla"> Permitir remezclas de este archivo</label>'
      + '<div id="redRemezclaOrigen" hidden><span></span><div class="red-composer-options"><button type="button" class="mini-btn" id="redBajarBase">Descargar original</button><label>Archivo editado <input id="redRemezclaArchivo" type="file" accept="image/*,audio/*,video/*"></label><button type="button" class="mini-btn" id="redQuitarOrigen">Cancelar remezcla</button></div></div>'
      + '<p id="redCreacionEstado" class="hint" role="status"></p>'
      + '<div class="red-composer-actions"><button type="button" class="mini-btn" id="redBtnPC">Guardar muro local</button>'
      + '<button type="button" class="mini-btn" id="redBtnImp">Importar muro local</button>'
      + '<button type="button" class="panel-btn primary" id="redBtnPost">Publicar</button></div></section>'
      + '<div class="red-filtros" aria-label="Actividad del muro"><button type="button" class="mini-btn" id="redFeedTodo">Todas</button><button type="button" class="mini-btn" id="redFeedSeguidos">Siguiendo</button></div>'
      + '<label class="red-sub">Buscar publicaciones <input id="redMuroSearch" type="search" class="red-in" placeholder="Texto o autor"></label>'
      + '<label class="red-sub">Tema <select id="redMuroTema" class="red-in"><option value="">Todos</option></select></label>'
      + '<p id="redMuroSinResultados" class="red-empty-feed" hidden>No hay publicaciones que coincidan.</p>'
      + '<div id="redMuroLista" aria-label="Publicaciones del muro"></div>';
    document.getElementById('redTxt').value = draft;
    const estadoPerfil=document.getElementById('redPublicarPerfil');
    const actualizarPerfil=()=>{
      const perfil=currentProfile();
      estadoPerfil.textContent=perfil?.name ? 'Publicar como '+perfil.name : 'Activa un perfil para publicar. Puedes seguir escribiendo tu borrador.';
    };
    actualizarPerfil();
    document.getElementById('redTxt').addEventListener('focus',actualizarPerfil);
    document.getElementById('redElegirPerfil').onclick=()=>abrirVentana('perfiles');

    const picker=document.getElementById('redPieza');
    const topics=document.getElementById('redTema');
    const filterTopics=document.getElementById('redMuroTema');
    const status=document.getElementById('redCreacionEstado');
    const postButton=document.getElementById('redBtnPost');
    const pieces=galeriaItems.filter(redPiezaPublicable);
    if(redBorradorArchivo) pieces.unshift(redBorradorArchivo);
    for(const piece of pieces) picker.appendChild(new Option(piece.nombre || 'Creación',piece.uid));
    for(const topic of RED_TEMAS){
      topics.appendChild(new Option(topic,topic));
      filterTopics.appendChild(new Option(topic,topic));
    }
    picker.value=redBorradorPieza;
    topics.value=redBorradorTema;
    filterTopics.value=topicFilter;
    const permiso=document.getElementById('redPermisoRemezcla');
    const origenFila=document.getElementById('redRemezclaOrigen');
    const refrescarOrigen=()=>{
      const origen=d.muro.find(p=>p.id===redBorradorRemezcla?.id);
      origenFila.hidden=!redBorradorRemezcla;
      origenFila.querySelector('span').textContent=origen ? 'Versión de «'+origen.creacion?.nombre+'» · '+origen.autor : 'Obra de origen';
    };
    refrescarOrigen();
    permiso.checked=redBorradorPermiso;
    permiso.addEventListener('change',()=>{redBorradorPermiso=permiso.checked;});
    document.getElementById('redQuitarOrigen').addEventListener('click',()=>{
      if(redBorradorPieza===redBorradorArchivo?.uid) redBorradorPieza='';
      redBorradorRemezcla=null;
      redBorradorArchivo=null;
      redBorradorPermiso=false;
      redPinta();
    });
    document.getElementById('redBajarBase').addEventListener('click',()=>{
      const base=galeriaItems.find(p=>p.uid===redBorradorRemezcla?.copia);
      if(base) downloadBlob(base.blob,base.nombre.replace(/^Base para remezcla · /,''));
      else toast('La copia de la obra no está disponible','err');
    });
    document.getElementById('redRemezclaArchivo').addEventListener('change', e=>{
      const blob=e.target.files[0];
      if(!blob || !redBorradorRemezcla) return;
      const archivo={uid:crypto.randomUUID(),nombre:blob.name,kind:blob.type.split('/')[0],blob};
      if(!redPiezaPublicable(archivo)){
        status.textContent='Elige un archivo de imagen, audio o vídeo compatible.';
        return;
      }
      redBorradorArchivo=archivo;
      redBorradorPieza=archivo.uid;
      redBorradorPermiso=false;
      redPinta();
    });
    const updateStatus=()=>{
      document.getElementById('redPermisoFila').hidden=!picker.value;
      status.textContent=redSocialSala ? 'Se comparte con los miembros conectados a esta comunidad.' : (picker.value ? 'El archivo se guarda en este navegador.' : '');
    };
    picker.addEventListener('change',()=>{redBorradorPieza=picker.value;redBorradorPermiso=false;permiso.checked=false;updateStatus();});
    topics.addEventListener('change',()=>{redBorradorTema=topics.value;});
    updateStatus();
    postButton.disabled=redPublicandoCreacion;
    postButton.addEventListener('click',async()=>{
      if(redPublicandoCreacion) return;
      actualizarPerfil();
      if(!currentProfile()?.id){ toast('Activa o crea un perfil antes de publicar. El borrador sigue en el muro.','err'); return; }
      const input=document.getElementById('redTxt');
      const text=input.value.trim();
      const selected=picker.value;
      if(!text && !selected){ input.focus();return; }
      const topic=topics.value;
      const comunidad=redSocialSala?.id || '';
      const canal=redSocialSala?.canal || '';
      redPublicandoCreacion=true;
      postButton.disabled=true;
      try{
        const piece=pieces.find(item=>item.uid===selected);
        const borrador=redBorradorRemezcla;
        const origen=redOrigenRemezcla(borrador,piece,comunidad,redDatos().muro);
        const post=selected ? await redPublicarCreacion(text,piece,topic,comunidad,permiso.checked,origen,canal)
          : await redPublicar(text,'muro',{tema:topic,comunidad,canal},crypto.randomUUID());
        const draft=document.getElementById('redTxt');
        if(draft?.value.trim()===text) draft.value='';
        if(redBorradorPieza===selected){ redBorradorPieza=''; redBorradorPermiso=false; }
        if(redBorradorRemezcla===borrador){ redBorradorRemezcla=null; redBorradorArchivo=null; }
        if(redBorradorTema===topic) redBorradorTema='';
        redPinta();
        redSocialDifundir(post);
        toast(comunidad ? 'Publicación guardada en este equipo. Su entrega se muestra en el muro.' : 'Publicación guardada en el muro local');
        if(!selected && !comunidad) try{ await wsRawWrite('mdv_publico/muro/'+post.id+'.json',JSON.stringify(post,null,2)); }catch(_){}
      }catch(e){ toast('No se pudo publicar: '+e.message,'err'); }
      finally{
        redPublicandoCreacion=false;
        const button=document.getElementById('redBtnPost');
        if(button) button.disabled=false;
      }
    });
    document.getElementById('redBtnPC').addEventListener('click', async () => {
      if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta primero', 'err'); return; }
      await wsRawWrite('mdv_red/muro.json', JSON.stringify(redDatos().muro.filter(p=>!p.comunidad), null, 2));
      toast('Muro → PC');
    });
    document.getElementById('redBtnImp').addEventListener('click', async () => {
      if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta primero', 'err'); return; }
      try{
        const bruto = JSON.parse(await wsRead('mdv_red/muro.json'));
        const d = redDatos();
        const ids = new Set(d.muro.map(x => x.id));
        let nuevas = 0;
        bruto.forEach(p => { if(!p.comunidad && !ids.has(p.id)){ d.muro.push(p); nuevas++; } });
        d.muro.sort((a, b) => String(b.fecha || '').localeCompare(String(a.fecha || '')));
        redGuarda(d);
        redPinta();
        toast(nuevas ? '📥 ' + nuevas + ' publicación(es) importadas desde tu carpeta' : 'Tu muro ya tenía todo lo de la carpeta');
      }catch(e){ toast('Importar: ' + ((e && e.message) || e) + ' — publica primero con 🖥️ desde el otro dispositivo', 'err'); }
    });
    redHistPinta();
    const lista = document.getElementById('redMuroLista');
    lista.innerHTML = '';
    const obras = d.muro.filter(p => (p.comunidad || '') === (redSocialSala?.id || ''));
    const obrasPorId = new Map(obras.map(p=>[p.id,p]));
    const versiones = new Map();
    for(const obra of obras){
      if(!obra.derivadaDe || !obra.creacion) continue;
      if(!versiones.has(obra.derivadaDe)) versiones.set(obra.derivadaDe,[]);
      versiones.get(obra.derivadaDe).push(obra);
    }
    const visiblesCanal = redSocialSala ? obras.filter(p=>redNombreCanal(p.canal)===redSocialSala.canal) : obras;
    const seguidos=redSeguidos();
    const publicaciones = redSoloSeguidos ? visiblesCanal.filter(p=>seguidos.has(p.perfilId)) : visiblesCanal;
    redPintarCanales(obras);
    for(const [id,solo] of [['redFeedTodo',false],['redFeedSeguidos',true]]){
      const control=document.getElementById(id);
      control.setAttribute('aria-pressed',String(redSoloSeguidos===solo));
      control.addEventListener('click',()=>{
        redSoloSeguidos=solo;
        redPinta();
        document.getElementById(id)?.focus();
      });
    }
    if(!publicaciones.length){
      const aviso=document.createElement('p');
      aviso.className='red-empty-feed';
      aviso.textContent=redSoloSeguidos ? 'Aquí aparecen las publicaciones de los perfiles que sigues en este muro.' : 'Todavía no hay publicaciones en este muro.';
      lista.appendChild(aviso);
    }
    publicaciones.forEach(p => {
      const div = document.createElement('article'); div.className = 'red-post';
      div.dataset.topic=RED_TEMAS.includes(p.tema) ? p.tema : '';
      div.dataset.search=String(p.autor||'')+' '+String(p.texto||'')+' '+div.dataset.topic+' '+String(p.creacion?.nombre||'');
      if(div.dataset.topic) div.setAttribute('aria-label','Publicación de '+div.dataset.topic);
      const hue = [...String(p.huella || 'x')].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
      div.innerHTML = '<div class="red-cab"><div class="red-avatar" style="background:hsl(' + hue + ',65%,45%)">' + mfEsc(String(p.autor || 'M')[0]) + '</div><div class="red-quien"><b>' + mfEsc(p.autor) + '</b><small>' + mfEsc(p.fecha || '') + (p.firma ? ' · <span class="red-hue">firmado ' + mfEsc(String(p.huella || '').slice(0, 5)) + '</span>' : '') + '</small></div></div><div class="txt">' + mfEsc(p.texto) + '</div>';
      if(div.dataset.topic){
        const tag=document.createElement('small');tag.textContent=div.dataset.topic;div.appendChild(tag);
      }
      const vinculos = document.createElement('div');
      vinculos.className='red-sub';
      const enlazar=(obra,etiqueta)=>{
        const b=document.createElement('button');
        b.type='button';
        b.className='mini-btn';
        b.textContent=etiqueta+' · '+String(obra.autor || '');
        b.addEventListener('click',()=>{
          redSoloSeguidos=false;
          if(redSocialSala && redSocialSala.canal!==redNombreCanal(obra.canal)){
            redSocialSala.canal=redNombreCanal(obra.canal);
            input.value='';
            filterTopics.value='';
            document.querySelector('#redBar [data-r="muro"]').click();
            document.getElementById('red-post-'+obra.id)?.scrollIntoView({block:'start'});
            return;
          }
          input.value='';
          filterTopics.value='';
          redPinta();
          document.getElementById('red-post-'+obra.id)?.scrollIntoView({block:'start'});
        });
        vinculos.appendChild(b);
      };
      if(p.derivadaDe){
        const origen=obrasPorId.get(p.derivadaDe);
        if(origen?.permiteRemezcla===true) enlazar(origen,'Obra original');
        else if(!origen) vinculos.textContent='Obra original no disponible en este dispositivo';
      }
      if(p.permiteRemezcla===true) for(const obra of versiones.get(p.id) || []){
        enlazar(obra,'Versión: '+String(obra.creacion?.nombre || 'Creación'));
      }
      div.id='red-post-'+p.id;
      if(vinculos.childNodes.length) div.appendChild(vinculos);
      const quien=div.querySelector('.red-quien b');
      if(quien) quien.replaceWith(redBotonAutor(p));
      if(p.comunidad) div.appendChild(redIndicadorEntrega(p.id));
      redPintaAdjunto(p,div);
      redPintaNarrativa(p,div);
      const acciones = document.createElement('div'); acciones.className = 'red-sub'; acciones.style.marginTop = '6px';
      const bShare = document.createElement('button'); bShare.className = 'nf-mini'; bShare.textContent = 'Compartir texto';
      bShare.addEventListener('click', async () => {
        const texto = p.autor + ': ' + p.texto;
        try{
          if(navigator.share) await navigator.share({ text: texto, title: 'Mar de Vidrio' });
          else { await navigator.clipboard.writeText(texto); toast('Copiado para pegar en tu red'); }
        }catch(e){ if(String(e).includes('aborted')) return; toast('Compartir: ' + ((e && e.message) || e), 'err'); }
      });
      const bDel = document.createElement('button'); bDel.className = 'nf-mini'; bDel.textContent = 'Borrar';
      bDel.addEventListener('click',async()=>{
        const dd=redDatos();
        dd.muro=dd.muro.filter(x=>x.id!==p.id);
        try{ localStorage.setItem(RED_LS,JSON.stringify(dd)); }
        catch(e){ toast('No se pudo borrar: '+e.message,'err');return; }
        if(p.creacion?.uid===p.id) await galTransaction('readwrite',store=>store.delete(p.id),'adjuntosMuro').catch(()=>{});
        redPinta();
      });
      acciones.appendChild(bShare); acciones.appendChild(bDel);
      div.appendChild(acciones);
      acciones.prepend(redRespuestasMuro(p,div));
      lista.appendChild(div);
    });
    const input = document.getElementById('redMuroSearch');
    const empty = document.getElementById('redMuroSinResultados');
    const filtrar = () => {
      const term = redNormalizaBusqueda(input.value);
      let visible = 0;
      for(const card of lista.querySelectorAll('article[data-search]')){
        card.hidden = (!!filterTopics.value && filterTopics.value!==card.dataset.topic) || !redNormalizaBusqueda(card.dataset.search).includes(term);
        if(!card.hidden) visible++;
      }
      empty.hidden = !publicaciones.length || visible > 0;
    };
    input.value = search;
    input.addEventListener('input',filtrar);
    filterTopics.addEventListener('change',filtrar);
    filtrar();
  }
  const eventos = document.getElementById('redEventos');
  if(eventos){
    eventos.innerHTML = '<div class="red-sub"><input id="evNom" class="red-in" placeholder="Nombre del evento"><input id="evFecha" type="date" class="red-in" style="flex:.6;min-width:130px"><button class="panel-btn primary" id="evBtn" style="width:auto;padding:7px 12px">＋ Evento</button></div><div id="evLista"></div>';
    document.getElementById('evBtn').addEventListener('click', async () => {
      const nom = document.getElementById('evNom').value.trim();
      const fecha = document.getElementById('evFecha').value;
      if(!nom){ toast('Pon el nombre del evento', 'err'); return; }
      await redPublicar((fecha || 'sin fecha') + ' — ' + nom, 'eventos');
      document.getElementById('evNom').value = '';
    });
    const l = document.getElementById('evLista');
    l.innerHTML = '';
    d.eventos.forEach(p => { const div = document.createElement('div'); div.className = 'red-post'; div.innerHTML = '<b>📅 ' + mfEsc(p.texto) + '</b><small>' + p.fecha + ' · ✔ ' + String(p.huella || '').slice(0, 5) + '</small>'; const del = document.createElement('button'); del.className = 'nf-mini'; del.textContent = '🗑'; del.addEventListener('click', () => { const dd = redDatos(); dd.eventos = dd.eventos.filter(x => x.id !== p.id); redGuarda(dd); redPinta(); }); div.appendChild(del); l.appendChild(div); });
  }
  const mercado = document.getElementById('redMercado');
  if(mercado){
    mercado.innerHTML = '<div class="red-sub"><input id="mkArt" class="red-in" placeholder="Artículo o servicio"><input id="mkPrecio" type="number" placeholder="precio" class="red-in" style="flex:.4;min-width:80px"><button class="panel-btn primary" id="mkBtn" style="width:auto;padding:7px 12px">🛒 Publicar en Marketplace</button></div><div id="mkLista"></div>';
    document.getElementById('mkBtn').addEventListener('click', async () => {
      const art = document.getElementById('mkArt').value.trim();
      const precio = document.getElementById('mkPrecio').value || '0';
      if(!art){ toast('Describe el artículo', 'err'); return; }
      await redPublicar(art + ' — ' + precio + ' monedas', 'mercado');
      document.getElementById('mkArt').value = '';
    });
    const l = document.getElementById('mkLista');
    l.innerHTML = '';
    d.mercado.forEach(p => { const div = document.createElement('div'); div.className = 'red-post'; div.innerHTML = '<b>🛒 ' + mfEsc(p.texto) + '</b><small>' + p.fecha + ' · ✔ ' + String(p.huella || '').slice(0, 5) + '</small>'; const del = document.createElement('button'); del.className = 'nf-mini'; del.textContent = '🗑'; del.addEventListener('click', () => { const dd = redDatos(); dd.mercado = dd.mercado.filter(x => x.id !== p.id); redGuarda(dd); redPinta(); }); div.appendChild(del); l.appendChild(div); });
  }
  const foro = document.getElementById('redForo');
  if(foro){
    foro.innerHTML = '<div class="red-sub"><input id="foTema" class="red-in" placeholder="Tema del hilo"><select id="foEtq" class="red-in" style="flex:.4;min-width:110px"><option value="general">General</option><option value="proyecto">Proyecto</option><option value="duda">Duda</option><option value="logro">Logro</option></select><button class="panel-btn primary" id="foBtn" style="width:auto;padding:7px 12px">💬 Abrir hilo</button></div>'
      + '<div class="red-sub"><textarea id="foCuerpo" class="red-in" rows="2" placeholder="Cuenta el hilo (firmado con tu identidad y tu perfil activo)"></textarea><button class="panel-btn" id="foBtnPC" style="width:auto;padding:7px 12px" title="Guardar todos los hilos en mdv_foro/">🖥️ Foro → PC</button></div>'
      + '<div id="foLista"></div>';
    document.getElementById('foBtn').addEventListener('click', async () => {
      const tema = document.getElementById('foTema').value.trim();
      const cuerpo = document.getElementById('foCuerpo').value.trim();
      const etq = document.getElementById('foEtq').value;
      if(!tema){ toast('Pon un tema al hilo', 'err'); return; }
      const hilo = await redPublicar('HILO: ' + tema, 'foro', { cuerpo, etiqueta: etq });
      document.getElementById('foTema').value = '';
      document.getElementById('foCuerpo').value = '';
    });
    document.getElementById('foBtnPC').addEventListener('click', foroAPc);
    const l = document.getElementById('foLista');
    l.innerHTML = d.foro.length ? '' : '<div class="nf-vacio" style="font-size:12px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:10px;text-align:center">Todavía no hay hilos. Abre el primero para iniciar una conversación.</div>';
    d.foro.forEach(p => {
      const div = document.createElement('div'); div.className = 'red-post'; div.dataset.hilo = p.id;
      const tema = String(p.texto || '').replace(/^HILO:\s*/, '');
      const etq = p.etiqueta || (p.proyecto ? 'proyecto' : 'general');
      div.innerHTML = '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span class="tag">' + mfEsc(etq) + '</span><b>💬 ' + mfEsc(tema) + '</b><small>' + (p.autor ? mfEsc(p.autor) + ' · ' : '') + mfEsc(p.fecha || '') + ' · ✔ ' + String(p.huella || '').slice(0, 5) + '</small></div>'
        + (p.cuerpo ? '<div class="txt" style="margin-top:4px">' + mfEsc(p.cuerpo) + '</div>' : '')
        + (p.proyectoNombre ? '<div style="font-size:11px;color:var(--text-muted)">📦 ' + mfEsc(p.proyectoNombre) + '</div>' : '');
      const resps = document.createElement('div');
      (p.respuestas || []).forEach(r => {
        const rr = document.createElement('div');
        rr.style.cssText = 'font-size:11.5px;margin:4px 0 0 12px;padding-left:8px;border-left:2px solid var(--accent)';
        rr.innerHTML = '<b style="font-size:11px">' + mfEsc(r.autor || 'tú') + '</b>' + (r.huella ? ' <span style="color:#10b981;font-size:10px">✔ ' + String(r.huella).slice(0, 5) + '</span>' : '') + ' <small style="color:var(--text-muted)">' + mfEsc(r.fecha || '') + '</small><div>' + mfEsc(r.texto || '') + '</div>';
        resps.appendChild(rr);
      });
      div.appendChild(resps);
      const fila = document.createElement('div'); fila.className = 'red-sub'; fila.style.marginTop = '6px';
      const inp = document.createElement('input'); inp.className = 'red-in'; inp.placeholder = 'responder al hilo…';
      const btn = document.createElement('button'); btn.className = 'nf-mini'; btn.textContent = '↩ Responder';
      btn.addEventListener('click', async () => {
        const t = inp.value.trim(); if(!t) return;
        const dd = redDatos();
        const hilo = dd.foro.find(x => x.id === p.id);
        if(!hilo) return;
        const idn = await mdvIdentidad(redIdentidadQuien());
        const resp = { texto: t, fecha: new Date().toLocaleString(), autor: redQuien(), huella: idn.huella };
        hilo.respuestas = (hilo.respuestas || []).concat([resp]);
        redGuarda(dd); redPinta();
      });
      const del = document.createElement('button'); del.className = 'nf-mini'; del.textContent = '🗑'; del.title = 'Quitar este hilo';
      del.addEventListener('click', () => { const dd = redDatos(); dd.foro = dd.foro.filter(x => x.id !== p.id); redGuarda(dd); redPinta(); });
      const guardar=document.createElement('button');
      guardar.type='button';guardar.className='nf-mini';guardar.textContent='Guardar en Galería';
      guardar.addEventListener('click',async()=>{
        guardar.disabled=true;
        try{
          const hilo=redDatos().foro.find(x=>x.id===p.id);
          if(!hilo) return;
          const texto=[tema,hilo.cuerpo || '',...(hilo.respuestas || []).map(r=>(r.autor || 'Perfil')+': '+r.texto)].join('\n\n');
          await galGuardar({kind:'text',blob:new Blob([texto],{type:'text/plain'}),nombre:nfSlug(tema)+'.txt',prov:'Foro'});
          toast('Hilo guardado en Galería');
        }catch(e){toast('No se pudo guardar el hilo: '+e.message,'err');}
        finally{guardar.disabled=false;}
      });
      fila.append(inp,btn,guardar,del);
      div.appendChild(fila);
      l.appendChild(div);
    });
  }
}
function renderRedP2P(){
  const p2p = document.getElementById('redP2P');
  if(p2p && !document.getElementById('p2pBtn')){
    p2p.innerHTML = '<div class="red-room-form"><b>Entrar en una sala</b>'
      + '<div class="red-room-fields"><label>Nombre de la sala<input id="p2pSala" class="red-in" placeholder="Nombre compartido"></label>'
      + '<label>Frase de la sala<input id="p2pFrase" type="password" class="red-in" autocomplete="off" placeholder="Frase compartida"></label></div>'
      + '<p class="red-room-help">Usa el mismo nombre y la misma frase que las otras personas. La frase activa el cifrado de los mensajes de grupo.</p>'
      + '<button class="panel-btn primary" id="p2pBtn" style="width:auto;justify-self:start">Conectar a la sala</button></div>'
      + '<div id="p2pEstado" role="status"></div><div id="p2pPriv" hidden></div>';
    document.getElementById('p2pBtn').addEventListener('click', redConectar);
  }
  if(p2p){ redPintaP2P(); if(typeof mdvSesionCompartidaMontar==='function') mdvSesionCompartidaMontar(); }
}

let redTransporte = null;
async function redCargarTrystero(){
  try{return await import('../vendor/trystero/trystero.esm.js')}catch(_){try{return await import('./vendor/trystero/trystero.esm.js')}catch(__){}}
  if(typeof ensureNet==='function')await ensureNet('Trystero P2P (falta bundle local vendor/trystero/)');
  return import('https://cdn.jsdelivr.net/npm/trystero@0.21.6/+esm');
}
window.mdvRedP2PContext=()=>({transporte:redTransporte,sala:redSala,peers:redPeers,galeria:(typeof galeriaItems!=='undefined'?galeriaItems:[])});
async function redConectar(){
  const sala = document.getElementById('p2pSala').value.trim();
  const frase = document.getElementById('p2pFrase').value;
  if(!frase.trim()){
    toast('Introduce una frase compartida para cifrar los mensajes de la sala','err');
    return;
  }
  if(!sala){ toast('Pon el nombre de la sala', 'err'); return; }
  const st = document.getElementById('p2pEstado');
  st.textContent = 'Conectando a la sala…';
  try{
    const T = await redCargarTrystero();
    if(redTransporte){ try{ if(typeof mdvSesionCompartidaDesconectar==='function') mdvSesionCompartidaDesconectar(false); if(typeof mdvPlazaDesconectar==='function') mdvPlazaDesconectar(); redTransporte.room.leave(); }catch(_){} }
    const room = T.joinRoom({ appId: 'mar-de-vidrio-red' }, sala);
    redTransporte = { room, frase, enviar: null };
    redSala = sala;
    redVista = sala;
    room.onPeerJoin(id => { redPeers.add(id); redPintaP2P(); toast('📡 Un perfil entró en la sala (' + redPeers.size + ')'); });
    room.onPeerLeave(id => { redPeers.delete(id); redPintaP2P(); });
    const [redSend, redRecibir] = room.makeAction('publicacion');
    redTransporte.enviar = redSend;
    redRecibir(async (data, id) => {
      try{
        const plano = frase ? await mdvDescifrar(data, frase, sala) : data;
        const msg = JSON.parse(plano);
        const d = redDatos();
        const donde = ['muro','eventos','mercado','foro'].includes(msg.donde) ? msg.donde : 'muro';
        d[donde].unshift({ id: 'p' + Date.now().toString(36), texto: msg.texto, fecha: msg.fecha, huella: msg.huella, autor: msg.autor + ' (P2P)', firma: msg.sig });
        redGuarda(d);
        redPinta();
        redPintaP2P('📥 ' + msg.autor + ': ' + String(msg.texto).slice(0, 40));
      }catch(_){ /* sin la frase de la sala, es ruido — como debe ser */ }
    });
    const [redForoSend, redForoRecibir] = room.makeAction('foro');
    redTransporte.foro = redForoSend;
    redForoRecibir(async (data) => {
      try{
        const plano = frase ? await mdvDescifrar(data, frase, sala) : data;
        const m = JSON.parse(plano);
        if(!m || !m.tipo) return;
        if(m.tipo === 'hilo') foroFusionaHilo(m.hilo);
        else if(m.tipo === 'respuesta') foroFusionaRespuesta(m.hilo, m.respuesta);
      }catch(_){ /* sin la frase, ruido */ }
    });
    const [redClavesSend, redClavesRecibir] = room.makeAction('claves');
    redTransporte.claves = redClavesSend;
    const miIdent = await mdvIdentidad(redIdentidadQuien());
    redClavesSend({ huella: miIdent.huella, pubE: miIdent.pubE });
    redClavesRecibir(d => { try{ if(d && d.huella){ redPeersClaves[d.huella] = d.pubE; redPintaP2P(); } }catch(_){} });
    const [redPrivSend, redPrivRecibir] = room.makeAction('privado');
    redTransporte.priv = redPrivSend;
    redPrivRecibir(async (data, id) => {
      try{
        const yo = await mdvIdentidad(redIdentidadQuien());
        const clavePar = await crypto.subtle.importKey('jwk', yo.privE, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
        const suPub = await crypto.subtle.importKey('jwk', data.pubE, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
        const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: suPub }, clavePar, 256);
        const clave = await crypto.subtle.importKey('raw', bits, 'AES-GCM', false, ['decrypt']);
        const raw = Uint8Array.from(atob(String(data.b64 || '').replace(/^e1\./, '')), ch => ch.charCodeAt(0));
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw.slice(0, 12) }, clave, raw.slice(12));
        const msg = JSON.parse(new TextDecoder().decode(pt));
        redPrivGuarda(data.de, msg);
        redPintaP2P('🔒 privado de ' + data.de.slice(0, 5) + ': ' + String(msg.texto).slice(0, 30));
      }catch(_){ /* no es para mí o sin claves: ruido */ }
    });
    const [redChatSend, redChatRecibir] = room.makeAction('chat');
    redTransporte.chat = redChatSend;
    const trozosPend = {};
    redChatRecibir(async (data, id) => {
      try{
        const plano = frase ? await mdvDescifrar(data, frase, sala) : data;
        const msg = JSON.parse(plano);
        if(msg.tipo === 'trozo'){
          const t = trozosPend[msg.fid] || (trozosPend[msg.fid] = { recibidos: new Set(), n: msg.partes, fin: null, finalizando:false });
          await redChatChunkPut(msg.fid,msg.i,msg.data,msg.hash);
          t.recibidos.add(msg.i); t.n=msg.partes;
          const listos=t.recibidos.size;
          redPintaP2P('📥 ' + msg.nombre + ' ' + listos + '/' + msg.partes + ' trozos…');
          if(t.fin && await redChatFinalizarTrozos(sala,t)){
            delete trozosPend[msg.fid]; redPintaChat(sala); redPintaP2P('📥 ' + msg.nombre + ' completo ✓');
          }
          return;
        }
        if(msg.tipo === 'archivo' && msg.fid){
          const t = trozosPend[msg.fid] || (trozosPend[msg.fid]={recibidos:new Set(),n:Number(msg.partes)||0,fin:null,finalizando:false});
          t.fin=msg;
          if(t.n && await redChatFinalizarTrozos(sala,t)){delete trozosPend[msg.fid];redPintaChat(sala);redPintaP2P('📥 '+msg.nombre+' completo ✓');}
          return;
        }
        msg.p2p = true;
        redChatGuarda(sala, msg);
        // PubliForge escucha únicamente mensajes recibidos de la sala vinculada.
        if(typeof msg.texto==='string' && (!msg.tipo || msg.tipo==='texto')){
          window.dispatchEvent(new CustomEvent('mdv:audiencia-sala',{detail:{sala,peer:id,mensaje:{id:msg.id||crypto.randomUUID(),texto:msg.texto,autor:msg.autor||'',huella:msg.huella||'',fecha:msg.fecha||'',origen:msg.origen||''}}}));
        }
        redPintaChat(sala);
      }catch(_){ /* sin la frase, ruido */ }
    });
    if(typeof mdvSesionCompartidaConectar==='function') mdvSesionCompartidaConectar({room,frase,sala,transporte:redTransporte});
    if(typeof mdvPlazaConectar==='function') mdvPlazaConectar({room,frase,sala,transporte:redTransporte});
    redSalasRecuerda(sala, frase);
    redPintaChat(sala);
    redPintaP2P();
    toast('📡 Sala «' + sala + '» conectada');
  }catch(e){ st.textContent = 'Error P2P: ' + ((e && e.message) || e); }
}
// Adaptador de audiencia: utiliza el mismo transporte y cifrado de la sala.
function mdvAudienciaSalaActiva(){return redTransporte?.chat && redSala ? redSala : null;}
async function mdvAudienciaEnviarSala(sala,texto){
  texto=String(texto||'').trim();
  const transporte=redTransporte;
  if(!texto||!transporte?.chat||redSala!==sala)throw Error('Conecta la sala original para enviar la respuesta');
  const ident=await mdvIdentidad(redIdentidadQuien());
  const msg={tipo:'texto',id:crypto.randomUUID(),texto,autor:redQuien(),huella:ident.huella,fecha:new Date().toLocaleString(),origen:'publiforge'};
  const data=transporte.frase?await mdvCifrar(JSON.stringify(msg),transporte.frase,sala):JSON.stringify(msg);
  if(redTransporte!==transporte||redSala!==sala)throw Error('La sala cambió antes del envío');
  await transporte.chat(data);
  msg.p2p=true;try{redChatGuarda(sala,msg);redPintaChat(sala);}catch(e){msg.avisoLocal=String(e.message||e);}return msg;
}
async function redEnviarSala(texto){
  if(!redTransporte) return;
  const id = await mdvIdentidad(redIdentidadQuien());
  const sig = await mdvFirmar(texto, redIdentidadQuien());
  const msg = JSON.stringify({ autor: redQuien(), texto, fecha: new Date().toLocaleString(), huella: id.huella, sig });
  const cifrado = redTransporte.frase ? await mdvCifrar(msg, redTransporte.frase, redSala) : msg;
  await redTransporte.enviar(cifrado);
}
/* Binarios del chat P2P: IndexedDB evita Base64/LocalStorage y permite archivos grandes por bloques. */
let redChatBinDbPromise=null;
function redChatBinDb(){
  if(redChatBinDbPromise)return redChatBinDbPromise;
  redChatBinDbPromise=new Promise((resolve,reject)=>{
    const r=indexedDB.open('mdv_red_binarios',3);
    r.onupgradeneeded=()=>{const db=r.result;if(!db.objectStoreNames.contains('files'))db.createObjectStore('files',{keyPath:'id'});if(!db.objectStoreNames.contains('chunks'))db.createObjectStore('chunks',{keyPath:'id'});if(!db.objectStoreNames.contains('transfers'))db.createObjectStore('transfers',{keyPath:'id'});if(!db.objectStoreNames.contains('assets'))db.createObjectStore('assets',{keyPath:'id'})};
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error||new Error('IndexedDB de red no disponible'));
  });return redChatBinDbPromise;
}
function redChatReq(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function redChatPut(store,obj){const db=await redChatBinDb();const tx=db.transaction(store,'readwrite');await redChatReq(tx.objectStore(store).put(obj));await new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('Transacción abortada'))});return obj}
async function redChatGet(store,id){const db=await redChatBinDb();const tx=db.transaction(store,'readonly');return redChatReq(tx.objectStore(store).get(id))}
async function redChatAll(store){const db=await redChatBinDb();const tx=db.transaction(store,'readonly');return redChatReq(tx.objectStore(store).getAll())}
async function redChatDel(store,id){const db=await redChatBinDb();const tx=db.transaction(store,'readwrite');await redChatReq(tx.objectStore(store).delete(id));return true}
function redChatBytesAB64(buf){const a=buf instanceof Uint8Array?buf:new Uint8Array(buf);let out='';for(let i=0;i<a.length;i+=0x8000)out+=String.fromCharCode(...a.subarray(i,i+0x8000));return btoa(out)}
function redChatB64Bytes(b64){const bin=atob(b64),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return a}
function redChatChunkBytes(){return typeof mdvAdaptiveBlockSize==='function'?mdvAdaptiveBlockSize(128*1024,1024*1024):512*1024}
/* Hash fuera del hilo principal. El worker no conoce frases E2E ni estado social. */
const RED_HASH_SRC=(document.getElementById('srcHashWorker')||{}).textContent||'';
let redHashWorker=null,redHashUrl=null,redHashSeq=0;const redHashPend=new Map();
function redHashWorkerGet(){
  if(redHashWorker)return redHashWorker;
  if(!RED_HASH_SRC||typeof Worker==='undefined')return null;
  try{
    redHashUrl=URL.createObjectURL(new Blob([RED_HASH_SRC],{type:'text/javascript'}));
    const w=redHashWorker=new Worker(redHashUrl);
    w.onmessage=ev=>{const d=ev.data||{},p=redHashPend.get(d.id);if(!p)return;redHashPend.delete(d.id);d.ok?p.resolve(d):p.reject(new Error(d.error||'Hash fallido'))};
    w.onerror=()=>{for(const p of redHashPend.values())p.reject(new Error('Worker SHA-256 no disponible'));redHashPend.clear();try{w.terminate()}catch(_){};redHashWorker=null;if(redHashUrl)URL.revokeObjectURL(redHashUrl);redHashUrl=null};
    return w;
  }catch(_){return null}
}
function redHashWorkerCall(op,payload){const w=redHashWorkerGet();if(!w)return Promise.resolve(null);const id=++redHashSeq;return new Promise((resolve,reject)=>{redHashPend.set(id,{resolve,reject});try{w.postMessage({id,op,...payload})}catch(e){redHashPend.delete(id);reject(e)}})}
async function redChatSha256Hex(data){
  const value=data instanceof Blob?data:(data instanceof ArrayBuffer?data:(ArrayBuffer.isView(data)?new Blob([data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)]):data));
  const wr=await redHashWorkerCall('sha256',{value}).catch(()=>null);if(wr?.hash)return wr.hash;
  const buf=data instanceof ArrayBuffer?data:(ArrayBuffer.isView(data)?data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength):await data.arrayBuffer());
  const h=new Uint8Array(await crypto.subtle.digest('SHA-256',buf));return [...h].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function redChatSha256Batch(values){
  const wr=await redHashWorkerCall('sha256-batch',{values}).catch(()=>null);if(Array.isArray(wr?.hashes))return wr.hashes;
  const out=[];for(const v of values){out.push(await redChatSha256Hex(v));await new Promise(r=>setTimeout(r,0))}return out;
}
async function redChatManifestHash(hashes){return redChatSha256Hex(new TextEncoder().encode((hashes||[]).join('\n')))}
function redChatIndicesToRanges(indices){
  const a=[...new Set((indices||[]).filter(Number.isInteger).sort((x,y)=>x-y))],out=[];if(!a.length)return out;
  let ini=a[0],fin=a[0];for(let j=1;j<a.length;j++){if(a[j]===fin+1){fin=a[j];continue}out.push([ini,fin]);ini=fin=a[j]}out.push([ini,fin]);return out;
}
function redChatRangesToIndices(ranges,max=Number.MAX_SAFE_INTEGER){
  const out=[];for(const r of (ranges||[])){if(!Array.isArray(r)||r.length<2)continue;let a=Math.max(0,Number(r[0])|0),b=Math.min(max-1,Number(r[1])|0);if(b<a)continue;for(let i=a;i<=b;i++)out.push(i)}return out;
}
async function redChatChunkMark(fid,i,status,extra={}){
  const id=fid+':'+i,prev=await redChatGet('chunks',id).catch(()=>null);
  return redChatPut('chunks',{id,fid,i,size:Number(extra.size??prev?.size??0),hash:String(extra.hash??prev?.hash??''),expectedHash:String(extra.expectedHash??prev?.expectedHash??''),status,timestamp:Date.now(),...(status==='valid'&&extra.blob instanceof Blob?{blob:extra.blob}:{})});
}
async function redChatChunkPut(fid,i,b64,expectedHash){
  const bytes=redChatB64Bytes(b64),blob=new Blob([bytes]),size=bytes.byteLength;
  await redChatChunkMark(fid,i,'receiving',{size,expectedHash});
  await redChatChunkMark(fid,i,'hashing',{size,expectedHash});
  const hash=await redChatSha256Hex(blob);
  if(expectedHash&&hash!==expectedHash){await redChatChunkMark(fid,i,'corrupt',{size,hash,expectedHash});throw new Error('Integridad de bloque incorrecta: '+(i+1));}
  /* La única escritura que contiene el Blob lo marca valid en la misma transacción. */
  return redChatPut('chunks',{id:fid+':'+i,fid,i,size,hash,expectedHash:expectedHash||hash,status:'valid',timestamp:Date.now(),blob});
}
async function redChatChunkState(fid,n){
  const valid=[],missing=[],corrupt=[];const B=32;
  for(let base=0;base<n;base+=B){
    const end=Math.min(n,base+B),records=[];
    for(let i=base;i<end;i++)records.push(await redChatGet('chunks',fid+':'+i).catch(()=>null));
    const candidates=[],which=[];
    for(let j=0;j<records.length;j++){
      const i=base+j,c=records[j];
      if(!c){missing.push(i);continue}
      if(c.status!=='valid'||!(c.blob instanceof Blob)){if(c.status==='corrupt')corrupt.push(i);missing.push(i);continue}
      candidates.push(c.blob);which.push([i,c]);
    }
    if(candidates.length){
      const hashes=await redChatSha256Batch(candidates);
      for(let k=0;k<which.length;k++){
        const [i,c]=which[k],h=hashes[k],expected=c.expectedHash||c.hash;
        if(!h||!expected||h!==expected){corrupt.push(i);missing.push(i);await redChatChunkMark(fid,i,'corrupt',{size:c.size,hash:h||'',expectedHash:expected||''});}
        else valid.push(i);
      }
    }
    await new Promise(r=>setTimeout(r,0));
  }
  return {fid,total:n,valid,missing,corrupt,validRanges:redChatIndicesToRanges(valid),missingRanges:redChatIndicesToRanges(missing),corruptRanges:redChatIndicesToRanges(corrupt)};
}
async function redChatChunkHashes(fid,n){
  const hashes=[];for(let i=0;i<n;i++){const c=await redChatGet('chunks',fid+':'+i);if(!c||c.status!=='valid'||!(c.blob instanceof Blob))return null;hashes.push(c.hash||await redChatSha256Hex(c.blob));}return hashes;
}
async function redChatChunkMissing(fid,n){return (await redChatChunkState(fid,n)).missing}
async function redChatChunkAssemble(fid,n,mime){
  const parts=[];for(let i=0;i<n;i++){const c=await redChatGet('chunks',fid+':'+i);if(!c||c.status!=='valid'||!(c.blob instanceof Blob))throw new Error('Falta o no es válido el trozo '+(i+1)+'/'+n);parts.push(c.blob)}
  return new Blob(parts,{type:mime||'application/octet-stream'});
}
async function redChatChunkCleanup(fid,n){for(let i=0;i<n;i++)await redChatDel('chunks',fid+':'+i).catch(()=>{})}
async function redChatTransferPut(fid,status,meta={}){return redChatPut('transfers',{id:String(fid),fid:String(fid),status:String(status),timestamp:Date.now(),...meta})}
async function redChatTransferGet(fid){return redChatGet('transfers',String(fid)).catch(()=>null)}
async function redChatTransferDel(fid){return redChatDel('transfers',String(fid)).catch(()=>false)}
function redChatFinalManifest(meta,blob,fileHash){return{version:1,transferId:String(meta.fid||''),size:Number(blob.size||0),chunkCount:Number(meta.partes||0),chunkSize:Number(meta.chunk||0),rootHash:String(meta.rootHash||''),fileHash:String(fileHash||meta.fileHash||''),hashAlg:String(meta.hashAlg||'SHA-256-manifest-v1'),timestamp:Date.now()}}
async function redChatAssetPut(blob,fileHash){
  if(!(blob instanceof Blob)||!blob.size)throw new Error('Activo binario vacío');
  const hash=String(fileHash||await redChatSha256Hex(blob)),id='sha256:'+hash;
  const prev=await redChatGet('assets',id).catch(()=>null);
  if(prev?.blob instanceof Blob&&prev.blob.size===blob.size)return prev;
  const rec={id,hash,size:blob.size,mime:blob.type||'application/octet-stream',blob,timestamp:Date.now()};
  await redChatPut('assets',rec);return rec;
}
async function redChatGaleriaBlob(uid){
  if(!uid)return null;
  try{const db=await new Promise((res,rej)=>{const r=indexedDB.open('mdv_galeria',2);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
    try{const tx=db.transaction('piezas','readonly'),x=await redChatReq(tx.objectStore('piezas').get(uid));return x?.blob instanceof Blob?x.blob:null}finally{db.close()}
  }catch(_){return null}
}
async function redChatResolveRef(ref){
  if(!ref||typeof ref!=='object')return null;
  if(ref.kind==='gallery')return redChatGaleriaBlob(ref.uid);
  return null;
}
async function redChatFilePut(id,blob,meta={}){
  const fileHash=String(meta.fileHash||await redChatSha256Hex(blob)),manifest=redChatFinalManifest(meta,blob,fileHash);
  const rec={id,nombre:meta.nombre||'',mime:meta.mime||blob.type||'application/octet-stream',peso:blob.size,fecha:Date.now(),manifest};
  if(meta.sourceRef){const sourceBlob=await redChatResolveRef(meta.sourceRef);if(sourceBlob instanceof Blob&&sourceBlob.size===blob.size)rec.sourceRef={...meta.sourceRef};else rec.assetId=(await redChatAssetPut(blob,fileHash)).id}
  else rec.assetId=(await redChatAssetPut(blob,fileHash)).id;
  await redChatPut('files',rec);
  const chk=await redChatGet('files',id),resolved=await redChatFileGet(id);
  if(!chk||!(resolved instanceof Blob)||resolved.size!==blob.size||chk.manifest?.fileHash!==fileHash)throw new Error('Consolidación final no confirmada en IndexedDB');
  return chk;
}
async function redChatFileGet(id){
  const x=await redChatGet('files',id);if(!x)return null;
  if(x.blob instanceof Blob)return x.blob; /* migración v1/v2 */
  if(x.assetId){const a=await redChatGet('assets',x.assetId).catch(()=>null);if(a?.blob instanceof Blob)return a.blob}
  if(x.sourceRef)return redChatResolveRef(x.sourceRef);
  return null;
}
async function redChatFileRecordGet(id){return redChatGet('files',id).catch(()=>null)}
let redAssetSerial=Promise.resolve();
function redChatAssetCritical(task){
  if(typeof navigator!=='undefined'&&navigator.locks?.request){return navigator.locks.request('mdv-red-assets',{mode:'exclusive'},task)}
  const run=redAssetSerial.then(task,task);redAssetSerial=run.catch(()=>{});return run;
}
async function redChatWallAssetIds(){
  try{const db=await new Promise((res,rej)=>{const r=indexedDB.open('mdv_galeria',2);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
    try{const tx=db.transaction('adjuntosMuro','readonly'),rows=await redChatReq(tx.objectStore('adjuntosMuro').getAll());return rows.map(x=>x?.assetId).filter(Boolean)}finally{db.close()}
  }catch(_){return []}
}
async function redChatAssetRefsSnapshot(){
  const files=await redChatAll('files').catch(()=>[]),wallIds=await redChatWallAssetIds();
  return new Set([...files.map(x=>x?.assetId).filter(Boolean),...wallIds]);
}
async function redChatAssetGC(){return redChatAssetCritical(async()=>{
  const assets=await redChatAll('assets').catch(()=>[]);let used=await redChatAssetRefsSnapshot(),removed=0;
  for(const a of assets){
    if(!a?.id||used.has(a.id))continue;
    /* Segunda lectura dentro de la misma sección crítica: evita borrar un activo que acaba de ganar una referencia. */
    used=await redChatAssetRefsSnapshot();
    if(!used.has(a.id)){await redChatDel('assets',a.id).catch(()=>{});removed++}
  }
  return {assets:assets.length,used:used.size,removed};
})}
async function redChatMaterializeGalleryRefs(uid,blob){return redChatAssetCritical(async()=>{
  if(!uid||!(blob instanceof Blob))return {files:0,adjuntos:0};
  const refs=(await redChatAll('files').catch(()=>[])).filter(x=>x?.sourceRef?.kind==='gallery'&&x.sourceRef.uid===uid);
  let wall=[];
  try{const db=await new Promise((res,rej)=>{const r=indexedDB.open('mdv_galeria',2);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
    try{const tx=db.transaction('adjuntosMuro','readonly');wall=(await redChatReq(tx.objectStore('adjuntosMuro').getAll())).filter(x=>x?.sourceRef?.kind==='gallery'&&x.sourceRef.uid===uid)}finally{db.close()}
  }catch(_){}
  if(!refs.length&&!wall.length)return {files:0,adjuntos:0};
  const hinted=refs.find(x=>x?.manifest?.fileHash)?.manifest?.fileHash||'';
  const asset=await redChatAssetPut(blob,hinted);
  for(const rec of refs){const out={...rec,assetId:asset.id};delete out.sourceRef;delete out.blob;await redChatPut('files',out)}
  if(wall.length){const db=await new Promise((res,rej)=>{const r=indexedDB.open('mdv_galeria',2);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
    try{const tx=db.transaction('adjuntosMuro','readwrite'),st=tx.objectStore('adjuntosMuro');for(const rec of wall){const out={...rec,assetId:asset.id};delete out.sourceRef;delete out.blob;st.put(out)}await new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error||new Error('Materialización cancelada'))})}finally{db.close()}}
  return {files:refs.length,adjuntos:wall.length,assetId:asset.id};
})}
window.redChatChunkMissing=redChatChunkMissing;window.redChatChunkState=redChatChunkState;window.redChatFileGet=redChatFileGet;window.redChatFileRecordGet=redChatFileRecordGet;window.redChatGuardarArchivo=redChatGuardarArchivo;window.redChatChunkBytes=redChatChunkBytes;window.redChatBytesAB64=redChatBytesAB64;window.redChatSha256Hex=redChatSha256Hex;window.redChatSha256Batch=redChatSha256Batch;window.redChatManifestHash=redChatManifestHash;window.redChatIndicesToRanges=redChatIndicesToRanges;window.redChatRangesToIndices=redChatRangesToIndices;window.redChatTransferGet=redChatTransferGet;window.redChatAssetGC=redChatAssetGC;window.redChatMaterializeGalleryRefs=redChatMaterializeGalleryRefs;
async function redChatGuardarArchivo(sala,fin,blob,opts={}){const archivoId=(sala||'sala')+':'+fin.fid;const rec=await redChatFilePut(archivoId,blob,{...fin,sourceRef:opts.sourceRef});redChatGuarda(sala,Object.assign({},fin,{archivoId,b64:undefined,manifest:rec.manifest}));try{window.dispatchEvent(new CustomEvent('mdv:red-file-ready',{detail:{archivoId,fin:Object.assign({},fin,{manifest:rec.manifest})}}))}catch(_){}return archivoId}
function redChatRootMismatchEvent(sala,t,detail){const fingerprint=[detail.reason,detail.expectedRoot||'',detail.computedRoot||'',detail.expectedSize||'',detail.actualSize||''].join('|');if(t.rootIssue===fingerprint)return;t.rootIssue=fingerprint;try{window.dispatchEvent(new CustomEvent('mdv:red-file-root-mismatch',{detail:{sala,fid:t.fin.fid,partes:t.n,fin:t.fin,...detail}}))}catch(_){}}
async function redChatFinalizarTrozos(sala,t){if(!t||!t.fin||t.finalizando||!t.n)return false;t.finalizando=true;try{const fid=t.fin.fid;const state=await redChatChunkState(fid,t.n);if(state.missing.length){await redChatTransferPut(fid,'incomplete',{partes:t.n,missingRanges:state.missingRanges,corruptRanges:state.corruptRanges});try{window.dispatchEvent(new CustomEvent('mdv:red-file-incomplete',{detail:{sala,fid,partes:t.n,missing:state.missing,missingRanges:state.missingRanges,corrupt:state.corrupt,corruptRanges:state.corruptRanges,validRanges:state.validRanges,fin:t.fin}}))}catch(_){}return false}
const hashes=await redChatChunkHashes(fid,t.n);if(!hashes)return false;const computedRoot=await redChatManifestHash(hashes);if(t.fin.rootHash&&computedRoot!==t.fin.rootHash){await redChatTransferPut(fid,'root-mismatch',{partes:t.n,expectedRoot:t.fin.rootHash,computedRoot,reason:'manifest-root'});redChatRootMismatchEvent(sala,t,{reason:'manifest-root',expectedRoot:t.fin.rootHash,computedRoot});return false}
const blob=await redChatChunkAssemble(fid,t.n,t.fin.mime);if(Number.isFinite(Number(t.fin.peso))&&Number(t.fin.peso)>=0&&blob.size!==Number(t.fin.peso)){await redChatTransferPut(fid,'root-mismatch',{partes:t.n,expectedRoot:t.fin.rootHash||'',computedRoot,reason:'size',expectedSize:Number(t.fin.peso),actualSize:blob.size});redChatRootMismatchEvent(sala,t,{reason:'size',expectedRoot:t.fin.rootHash||'',computedRoot,expectedSize:Number(t.fin.peso),actualSize:blob.size});return false}
const fileHash=await redChatSha256Hex(blob);if(t.fin.fileHash&&fileHash!==t.fin.fileHash){await redChatTransferPut(fid,'root-mismatch',{partes:t.n,expectedRoot:t.fin.rootHash||'',computedRoot,reason:'file-hash',expectedFileHash:t.fin.fileHash,computedFileHash:fileHash});redChatRootMismatchEvent(sala,t,{reason:'file-hash',expectedRoot:t.fin.rootHash||'',computedRoot,expectedFileHash:t.fin.fileHash,computedFileHash:fileHash});return false}
const finalMeta={...t.fin,fileHash,rootHash:t.fin.rootHash||computedRoot};await redChatTransferPut(fid,'consolidating',{partes:t.n,rootHash:finalMeta.rootHash,fileHash,size:blob.size});const archivoId=await redChatGuardarArchivo(sala,finalMeta,blob);const rec=await redChatFileRecordGet(archivoId);if(!rec?.manifest||rec.manifest.fileHash!==fileHash||rec.manifest.rootHash!==finalMeta.rootHash)throw new Error('Manifiesto final no confirmado');await redChatTransferPut(fid,'complete',{archivoId,manifest:rec.manifest});await redChatChunkCleanup(fid,t.n);await redChatTransferDel(fid);t.rootIssue='';return true}finally{t.finalizando=false}}

/* chat de grupo: mensajes + archivos, todo cifrado y guardado por sala en cada PC */
function redChatLS(sala){ try{ return JSON.parse(casaTexto(localStorage.getItem('mdv_red_chat_v1')) || '{}')[sala] || { msgs: [] }; }catch(_){ return { msgs: [] }; } }
function redChatGuardaTroceado(sala, fin, b64){
  try{
    const todo = JSON.parse(casaTexto(localStorage.getItem('mdv_red_chat_v1')) || '{}');
    const caja = todo[sala] || { msgs: [] };
    caja.msgs.push(Object.assign({}, fin, { b64 }));
    todo[sala] = caja;
    guardarColeccionLocal('mdv_red_chat_v1',todo,'el chat de la sala');
  }catch(e){toast('Historial no guardado en este navegador: '+e.message,'err');throw e}
}
function redChatGuarda(sala, msg){
  try{
    const todo = JSON.parse(casaTexto(localStorage.getItem('mdv_red_chat_v1')) || '{}');
    const caja = todo[sala] || { msgs: [] };
    caja.msgs.push(msg);
    todo[sala] = caja;
    guardarColeccionLocal('mdv_red_chat_v1',todo,'el chat de la sala');
  }catch(e){toast('Historial no guardado en este navegador: '+e.message,'err');throw e}
}
function redSalasRecuerda(sala, frase){
  try{
    const lista = JSON.parse(localStorage.getItem('mdv_red_salas_v1') || '[]');
    const vieja = lista.find(x => x.sala === sala);
    if(vieja){ vieja.frase = frase; vieja.fecha = new Date().toLocaleDateString(); }
    else lista.unshift({ sala, frase, fecha: new Date().toLocaleDateString() });
    localStorage.setItem('mdv_red_salas_v1', JSON.stringify(lista));
  }catch(_){}
}
function redB64deBlob(blob){
  return new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1]); fr.readAsDataURL(blob); });
}
function redBlobdeB64(b64, mime){
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for(let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime || 'application/octet-stream' });
}
function redPintaChat(sala){
  if(redVista === null) redVista = sala;
  const caja = document.getElementById('p2pChat');
  if(!caja || redVista !== sala) return;
  const d = redChatLS(sala);
  const area = caja.querySelector('#p2pChatMsgs');
  if(!area) return;
  area.innerHTML = '';
  if(!d.msgs.length) area.innerHTML = '<div class="nf-vacio" style="font-size:12px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:10px;text-align:center">Sala vacía: el primer mensaje será el que estrene el chat.</div>';
  d.msgs.forEach(m => {
    const div = document.createElement('div'); div.className = 'red-post';
    if(m.tipo === 'archivo'){
      div.innerHTML = '<b>📎 ' + mfEsc(m.autor) + '</b> <span style="color:#10b981;font-size:10px">✔ ' + String(m.huella || '').slice(0, 5) + '</span><small>' + m.fecha + ' · ' + Math.round((m.peso || 0) / 1024) + ' KB</small>';
      const fila = document.createElement('div'); fila.className = 'red-sub';
      const chip = document.createElement('span'); chip.className = 'tag'; chip.textContent = m.nombre; chip.style.maxWidth = '200px';
      fila.appendChild(chip);
      const bajar=document.createElement('button');bajar.className='nf-mini';bajar.textContent='⬇ Guardar';
      const obtener=async()=>m.archivoId?await redChatFileGet(m.archivoId):(m.b64?redBlobdeB64(m.b64,m.mime):null);
      bajar.addEventListener('click',async()=>{const blob=await obtener();if(!blob)return toast('El archivo binario no está disponible en este equipo','err');downloadBlob(blob,m.nombre)});
      fila.appendChild(bajar);
      if(m.archivoId && typeof mdvSesionCompartidaAbrirArchivoId==='function'){ const juntos=document.createElement('button');juntos.className='nf-mini';juntos.textContent='👥 Ver juntos';juntos.addEventListener('click',()=>mdvSesionCompartidaAbrirArchivoId(m.archivoId,{nombre:m.nombre,mime:m.mime,peso:m.peso}).catch(e=>toast(e.message,'err')));fila.appendChild(juntos); }
      const pc = document.createElement('button'); pc.className = 'nf-mini'; pc.textContent = '🖥️';
      pc.title = 'Guardar en mdv_red/salas/' + sala + '/ de tu carpeta';
      pc.addEventListener('click', async () => {
        if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta primero', 'err'); return; }
        try{ const blob=await obtener();if(!blob)throw new Error('archivo no disponible');await wsRawWrite('mdv_red/salas/' + sala + '/archivos/' + m.nombre, blob); toast('Archivo → PC: mdv_red/salas/' + sala + '/'); }catch(e){ toast('No se pudo: ' + ((e && e.message) || e), 'err'); }
      });
      fila.appendChild(pc);
      div.appendChild(fila);
    } else {
      div.innerHTML = '<b>' + mfEsc(m.autor) + '</b> <span style="color:#10b981;font-size:10px">✔ ' + String(m.huella || '').slice(0, 5) + '</span><small>' + m.fecha + '</small><div class="txt">' + mfEsc(m.texto) + '</div>';
    }
    area.appendChild(div);
    area.scrollTop = area.scrollHeight;
  });
}
function redPintaP2P(estado){
  const p2p = document.getElementById('redP2P'); if(!p2p) return;
  const st = document.getElementById('p2pEstado');
  if(st){
    const count = redPeers.size;
    if(redSala) st.textContent = 'Sala activa: ' + redSala + ' · ' + count + (count === 1 ? ' participante remoto' : ' participantes remotos') +
      (redTransporte?.frase ? ' · mensajes de grupo cifrados' : ' · mensajes de grupo sin cifrar');
    else st.textContent = 'Sin conexión a una sala';
  }
  const salas = JSON.parse(localStorage.getItem('mdv_red_salas_v1') || '[]');
  let chips = document.getElementById('p2pSalas');
  if(!chips){
    chips = document.createElement('div'); chips.id = 'p2pSalas'; chips.className = 'red-sub';
    p2p.insertBefore(chips, p2p.querySelector('#p2pEstado'));
  }
  const vista = redVista || redSala || (salas[0] && salas[0].sala) || null;
  if(vista) redVista = vista;
  if(st && !redSala && vista) st.textContent = 'Sin conexión · historial local de ' + vista;
  chips.innerHTML = salas.length
    ? salas.map(x => '<button class="nf-mini" data-s="' + mfEsc(x.sala) + '" data-f="' + mfEsc(x.frase || '') + '" title="Abrir la sala ' + mfEsc(x.sala) + '">' + mfEsc(x.sala) + '</button>').join('')
    : '<span style="font-size:11px;color:var(--text-muted)">Aún no hay salas guardadas: escribe nombre y frase arriba y conecta; quedará aquí para volver a abrirla.</span>';
  chips.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    document.getElementById('p2pSala').value = b.dataset.s;
    document.getElementById('p2pFrase').value = b.dataset.f || '';
    redVista = b.dataset.s;
    redPintaP2P();
    redPintaChat(redVista);
  }));
  const conectada = !!(redTransporte && redSala === vista);
  let caja = document.getElementById('p2pChat');
  if(!caja && vista){
    const nueva = document.createElement('div'); nueva.id = 'p2pChat';
    nueva.innerHTML = '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:4px">'
      + '<b class="nf-h" style="margin:0">Sala <span id="p2pChatSala"></span></b>'
      + '<span id="p2pChatModo" style="font-size:10.5px;color:var(--text-muted)"></span>'
      + '<span style="flex:1"></span><button class="nf-mini" id="p2pChatPC" title="Guardar este historial en mdv_red/salas/ de tu carpeta">Guardar historial</button><button class="nf-mini" id="p2pVerConectar" hidden title="Conectar esta sala por Trystero">Conectar</button></div>'
      + '<div id="p2pChatMsgs" style="max-height:230px;overflow-y:auto;display:flex;flex-direction:column;gap:6px"></div>'
      + '<div class="red-sub" style="margin-top:6px"><textarea id="p2pTxt" class="red-in" rows="1"></textarea>'
      + '<input type="file" id="p2pFile" hidden=""><button class="nf-mini" id="p2pAttach" title="Pasar archivo, vídeo o foto al grupo" style="padding:7px 9px">Adjuntar</button>'
      + '<button class="panel-btn primary" id="p2pSend" style="width:auto;padding:7px 12px">Enviar</button></div>';
    p2p.insertBefore(nueva, document.getElementById('p2pEstado'));
    document.getElementById('p2pSend').addEventListener('click', async () => {
      const t = document.getElementById('p2pTxt').value.trim();
      if(!t || !redTransporte || redSala !== redVista) return;
      const id = await mdvIdentidad(redIdentidadQuien());
      const msg = { tipo: 'texto', id: crypto.randomUUID(), texto: t, autor: redQuien(), huella: id.huella, fecha: new Date().toLocaleString() };
      const cifrado = redTransporte.frase ? await mdvCifrar(JSON.stringify(msg), redTransporte.frase, redSala) : JSON.stringify(msg);
      await redTransporte.chat(cifrado);
      msg.p2p = true;
      redChatGuarda(redSala, msg);
      document.getElementById('p2pTxt').value = '';
      redPintaChat(redSala);
    });
    document.getElementById('p2pAttach').addEventListener('click', () => document.getElementById('p2pFile').click());
    document.getElementById('p2pFile').addEventListener('change', async (e) => {
      const f = e.target.files[0]; e.target.value = '';
      if(!f || !redTransporte || redSala !== redVista) return;
      try{
        st && (st.textContent='📎 preparando '+f.name+' con el transporte P2P/E2E compartido…');
        await mdvRedEnviarArchivoP2P(f,f.name,f.type||'application/octet-stream');
        redPintaChat(redSala);
        st && (st.textContent='📎 '+f.name+' entregado por bloques verificables y reanudables');
      }catch(err){
        st && (st.textContent='No se pudo enviar '+f.name+': '+(err?.message||err));
        toast('P2P: '+(err?.message||err),'err');
      }
    });
    document.getElementById('p2pVerConectar').addEventListener('click', () => {
      if(!redVista) return;
      const guardada = (JSON.parse(localStorage.getItem('mdv_red_salas_v1') || '[]')).find(x => x.sala === redVista) || {};
      document.getElementById('p2pSala').value = redVista;
      document.getElementById('p2pFrase').value = guardada.frase || '';
      redConectar();
    });
    document.getElementById('p2pChatPC').addEventListener('click', async () => {
      const s = redVista;
      if(!s) return;
      if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» primero', 'err'); return; }
      const d = redChatLS(s);
      const limpio = d.msgs.map(m => m.tipo === 'archivo' ? Object.assign({}, m, { b64: undefined }) : m);
      try{
        await wsWrite('mdv_red/salas/' + nfSlug(s) + '/chat.json', JSON.stringify({ sala: s, actualizado: new Date().toISOString(), mensajes: limpio }, null, 2));
        toast('Historial → PC: mdv_red/salas/' + nfSlug(s) + '/chat.json');
      }catch(e){ toast('No se pudo: ' + ((e && e.message) || e), 'err'); }
    });
  }
  caja = document.getElementById('p2pChat');
  if(caja){
    const sSpan = document.getElementById('p2pChatSala'); if(sSpan) sSpan.textContent = vista || '—';
    const modo = document.getElementById('p2pChatModo');
    if(modo) modo.textContent = conectada
      ? (redTransporte.frase ? 'En directo · grupo cifrado' : 'En directo · grupo sin cifrar')
      : 'Historial local · conecta para escribir';
    const bCon = document.getElementById('p2pVerConectar'); if(bCon) bCon.hidden = conectada || !vista;
    const txt = document.getElementById('p2pTxt'), send = document.getElementById('p2pSend'), att = document.getElementById('p2pAttach');
    [txt, send, att].forEach(el => { if(el) el.disabled = !conectada; });
    if(txt) txt.placeholder = conectada ? 'Escribe al grupo' : 'Conecta la sala para escribir';
    if(vista) redPintaChat(vista);
  }
  const priv = document.getElementById('p2pPriv');
  if(priv){
    const hilos = redPrivHilos();
    const claves = Object.keys(redPeersClaves);
    priv.hidden = false;
    const vistos = {};
    const filas = [];
    claves.forEach(h => { vistos[h] = 1; filas.push({h, n: null, on: true}); });
    hilos.forEach(t => { if(!vistos[t.huella]){ vistos[t.huella] = 1; filas.push({h: t.huella, n: t.msgs.length, on: false}); } });
    priv.innerHTML = '<b class="nf-h">🔒 Chats individuales (ECDH · ni la sala los lee)</b>'
      + '<div style="font-size:11px;color:var(--text-muted);margin-bottom:5px">'
      + (filas.length
        ? filas.map(x => '<b style="cursor:pointer;color:var(--accent)" data-h="' + mfEsc(x.h) + '">' + mfEsc(x.h.slice(0, 8)) + '</b> ' + (x.on ? '· en línea' : '· ' + x.n + ' mensaje(s) guardados')).join(' · ')
        : 'Sin conversaciones todavía: al conectar una sala, los perfiles intercambian claves y cada uno puede abrir un chat privado contigo.')
      + (redTransporte ? '' : '<br>Conecta una sala para enviar; el historial se lee sin conexión.')
      + '</div><div id="p2pPrivPanel"></div>';
    priv.querySelectorAll('[data-h]').forEach(b => b.addEventListener('click', () => redPrivPanel(b.dataset.h)));
    if(redPrivActual) redPrivPanel(redPrivActual);
  }
  if(estado){
    const area = document.getElementById('p2pChatMsgs');
    if(area){
      const e = document.createElement('div'); e.className = 'red-post';
      e.innerHTML = '<small>' + mfEsc(estado) + '</small>';
      area.insertBefore(e, area.firstChild);
    }
  }
}
let redPrivActual = null;
const redPeersClaves = {};
function redPrivClave(huella){
  return (async () => {
    const yo = await mdvIdentidad(redIdentidadQuien());
    const clavePar = await crypto.subtle.importKey('jwk', yo.privE, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
    const suPub = await crypto.subtle.importKey('jwk', redPeersClaves[huella], { name: 'ECDH', namedCurve: 'P-256' }, false, []);
    const bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: suPub }, clavePar, 256);
    return await crypto.subtle.importKey('raw', bits, 'AES-GCM', false, ['encrypt', 'decrypt']);
  })();
}
function redPrivClaveLS(a, b){ return 'priv_' + [a, b].sort().join('_').replace(/:/g, ''); }
function redPrivHilos(){
  const out = [];
  try{
    const mi = ((JSON.parse(localStorage.getItem('mdv_identidades') || '{}')[redIdentidadQuien()]) || {}).huella || '';
    const todo = JSON.parse(localStorage.getItem('mdv_red_priv_v1') || '{}');
    Object.keys(todo).forEach(k => {
      const msgs = Array.isArray(todo[k]) ? todo[k] : [];
      if(!msgs.length) return;
      const otro = msgs.map(m => m.de).find(d => d && d !== mi);
      out.push({ huella: otro || k.replace(/^priv_/, '').replace(new RegExp('_'+redQuien().replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$'), ''), msgs });
    });
  }catch(_){}
  return out;
}
function redPrivGuarda(huella, msg){
  try{
    const todo = JSON.parse(localStorage.getItem('mdv_red_priv_v1') || '{}');
    const k = redPrivClaveLS(huella, redQuien());
    const lista = todo[k] || [];
    lista.push(Object.assign({ de: huella }, msg));
    todo[k] = lista;
    localStorage.setItem('mdv_red_priv_v1', JSON.stringify(todo));
    if(redPrivActual === huella) redPrivPanel(huella);
  }catch(e){toast('Conversación privada sin guardar: '+e.message,'err');throw e}
}
async function redPrivExportarPC(huella){
  if(typeof wsHandle==='undefined'||!wsHandle)throw new Error('Abre «Archivos del PC» y elige una carpeta primero.');
  const k=redPrivClaveLS(huella,redQuien()),lista=(JSON.parse(localStorage.getItem('mdv_red_priv_v1')||'{}')[k])||[];
  const base='mdv_red/privados/'+huella.slice(0,16)+'/';
  await wsRawWrite(base+'chat.json',JSON.stringify({huella,exportado:new Date().toISOString(),mensajes:lista},null,2));
  await wsRawWrite(base+'chat.txt',lista.map(m=>'['+(m.fecha||'')+'] '+(m.de===huella?'recibido':'tú')+': '+(m.texto||'')).join('\n')+'\n');
  return base;
}
function redPrivPanel(huella){
  redPrivActual = huella;
  const panel = document.getElementById('p2pPrivPanel'); if(!panel) return;
  const k = redPrivClaveLS(huella, redQuien());
  const lista = (JSON.parse(localStorage.getItem('mdv_red_priv_v1') || '{}')[k]) || [];
  const vivo = !!redTransporte;
  try{const vistos=JSON.parse(localStorage.getItem('mdv_red_priv_vistos_v1')||'{}');vistos[huella]=Date.now();localStorage.setItem('mdv_red_priv_vistos_v1',JSON.stringify(vistos))}catch(_){}
  panel.innerHTML = '<div style="font-size:11.5px;color:var(--text-muted);margin-bottom:4px">🔒 conversación privada con <b>' + mfEsc(huella.slice(0, 8)) + '</b> · secreto ECDH compartido, la sala solo ve ruido' + (vivo ? '' : ' · solo lectura hasta conectar') + '</div>'
    + '<div style="max-height:150px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;margin-bottom:5px">'
    + (lista.length ? lista.map(m => '<div class="red-post" style="padding:6px 9px"><b style="font-size:11px">' + (m.de === huella ? '🔒 recibido' : '🔒 tú') + '</b> <small>' + mfEsc(m.fecha) + '</small><div class="txt" style="font-size:12px">' + mfEsc(m.texto) + '</div></div>').join('') : '<div class="nf-vacio" style="font-size:11.5px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:8px;text-align:center">Sin mensajes todavía.</div>')
    + '</div><div class="red-sub"><input id="p2pPrivTxt" class="red-in" placeholder="' + (vivo ? 'mensaje privado…' : 'conecta una sala para escribir') + '"' + (vivo ? '' : ' disabled') + '><button class="panel-btn primary" id="p2pPrivSend" style="width:auto;padding:7px 12px"' + (vivo ? '' : ' disabled') + '>🔒 Enviar privado</button><button class="mini-btn" id="p2pPrivGaleria" type="button">Galería</button><button class="mini-btn" id="p2pPrivP2P" type="button">P2P</button><button class="mini-btn" id="p2pPrivPC" type="button">PC / USB</button></div>';
  document.getElementById('p2pPrivGaleria')?.addEventListener('click',async()=>{try{await redPrivGaleria(huella);toast('Conversación → Galería')}catch(e){toast(e.message,'err')}});
  document.getElementById('p2pPrivP2P')?.addEventListener('click',async()=>{try{await redPrivP2P(huella);toast('Conversación → P2P')}catch(e){toast(e.message,'err')}});
  document.getElementById('p2pPrivPC')?.addEventListener('click',async()=>{const b=document.getElementById('p2pPrivPC');b.disabled=true;try{const ruta=await redPrivExportarPC(huella);toast('Conversación guardada en '+ruta)}catch(e){toast(e.message,'err')}finally{b.disabled=false}});
  document.getElementById('p2pPrivSend').addEventListener('click', async () => {
    const inp = document.getElementById('p2pPrivTxt');
    const texto = inp.value.trim();
    if(!texto) return;
    if(!redTransporte){ toast('Conecta una sala para enviar privados', 'err'); return; }
    const clave = await redPrivClave(huella);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, clave, new TextEncoder().encode(texto));
    const yo = await mdvIdentidad(redIdentidadQuien());
    const b64 = 'e1.' + btoa(String.fromCharCode(...iv) + String.fromCharCode(...new Uint8Array(ct)));
    await redTransporte.priv({ de: yo.huella, para: huella, pubE: yo.pubE, b64 });
    redPrivGuarda(huella, { texto, fecha: new Date().toLocaleString(), de: yo.huella });
    inp.value = '';
    redPrivPanel(huella);
  });
}
/* CHAT GRUPO FIN */
const RED_SOCIAL_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
let redSocialSala = null;
let redSocialEntrando = false;
function redSocialEstado(){
  const sala = redSocialSala;
  document.getElementById('redComunidadEstado').textContent = sala
    ? sala.nombre + ' · ' + sala.peers.size + ' otros miembros conectados'
    : 'Muro local';
  document.getElementById('redComunidadSalir').hidden = !sala;
  document.getElementById('redComunidadCopiar').hidden = !sala;
  if(sala) document.getElementById('redCanalEtiqueta').textContent=sala.nombre+' / '+sala.canal+' · '+sala.peers.size+' otros miembros conectados';
}
function redFirmaPerfil(p){
  return JSON.stringify(['mdv-autor-v1',p.id,p.comunidad || '',redNombreCanal(p.canal),p.autor,
    p.texto,p.fecha,p.tema || '',p.creacion?.kind || '',p.creacion?.nombre || '',
    p.permiteRemezcla===true,p.derivadaDe || '']);
}
async function redIdPerfil(key){
  const bytes=new TextEncoder().encode(JSON.stringify([key.x,key.y]));
  return redSocialHex(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
}
async function redVerificarPerfil(post,comunidad){
  try{
    const k=post?.perfilClave;
    if(!k || k.crv!=='P-256' || k.kty!=='EC' || !/^[\w-]{43}$/.test(k.x) || !/^[\w-]{43}$/.test(k.y) ||
       typeof post.perfilFirma!=='string' || post.perfilFirma.length>100 || post.comunidad!==comunidad) return null;
    const perfilClave={kty:'EC',crv:'P-256',x:k.x,y:k.y};
    if(!await mdvVerificarFirma(redFirmaPerfil(post),post.perfilFirma,perfilClave)) return null;
    return {perfilClave,perfilFirma:post.perfilFirma,perfilId:await redIdPerfil(perfilClave)};
  }catch(_){ return null; }
}
function redBotonAutor(post){
  const b=document.createElement('button');
  b.type='button';
  b.className='mini-btn red-autor';
  b.textContent=post.autor || 'Perfil sin nombre';
  b.addEventListener('click',()=>redPintarPerfil(post));
  return b;
}
function redObrasVisibles(){
  return redDatos().muro.filter(p=>(p.comunidad || '')===(redSocialSala?.id || ''));
}
function redPintarCatalogo(panel,posts,destino=panel){
  const grid=document.createElement('div');
  grid.className='red-catalogo';
  for(const p of posts){
    const ficha=document.createElement('article');
    ficha.className='red-post red-ficha-video';
    const abrir=document.createElement('button');
    abrir.type='button';
    abrir.className='red-portada';
    abrir.textContent=p.creacion.nombre;
    abrir.addEventListener('click',()=>redVerVideo(p,destino));
    ficha.append(abrir,destino.id==='redVideos' ? redBotonVideo(p.autor || 'Canal del autor',()=>redVerCanal(p,destino)) : redBotonAutor(p));
    grid.appendChild(ficha);
  }
  panel.appendChild(grid);
}
function redHistorialVideoClave(){
  return 'mdv_video_progreso_'+(currentProfileId||'local');
}
function redHistorialVideo(clave){
  try{return JSON.parse(localStorage.getItem(clave)||'{}')||{}}catch(_){return {}}
}
const redVideosActivos=new Map();
function redGuardarVideosActivos(){for(const [media,state] of redVideosActivos){if(!media.isConnected){state.cerrar();continue;}state.guardar(false);}}
window.addEventListener('pagehide',redGuardarVideosActivos);
document.addEventListener('visibilitychange',()=>{if(document.hidden)redGuardarVideosActivos();});
function redRetomarVideo(media,id){
  const clave=redHistorialVideoClave(),anterior=redHistorialVideo(clave)[id];
  let ultimo=0, listo=false, cerrado=false;
  function guardar(fin){
    if(!listo||cerrado)return;
    const t=media.currentTime;
    if(!Number.isFinite(t))return;
    const historial=redHistorialVideo(clave);
    if(fin||media.ended||t===0)delete historial[id];else historial[id]={t,fecha:Date.now()};
    try{localStorage.setItem(clave,JSON.stringify(historial))}catch(_){toast('No se pudo guardar el punto de reproducción')}
  }
  function cerrar(){if(cerrado)return;guardar(false);cerrado=true;redVideosActivos.delete(media);media.pause();media.removeAttribute('src');media.load();}
  redVideosActivos.set(media,{guardar,cerrar});
  media.addEventListener('loadedmetadata',()=>{if(anterior?.t>0&&(!Number.isFinite(media.duration)||anterior.t<media.duration))media.currentTime=anterior.t;listo=true},{once:true});
  media.addEventListener('timeupdate',()=>{if(!media.paused&&Date.now()-ultimo>5000){ultimo=Date.now();guardar(false)}});
  media.addEventListener('seeked',()=>guardar(false));
  media.addEventListener('pause',()=>{if(!media.ended)guardar(false)});
  media.addEventListener('ended',()=>guardar(true));
}
function redVerVideo(post,panel){
  redVaciarVista(panel);
  const volver=document.createElement('button');
  volver.type='button';
  volver.className='mini-btn';
  volver.textContent=panel.id==='redPerfilSocial'?'Volver al perfil':'Volver al catálogo';
  volver.addEventListener('click',()=>panel.id==='redPerfilSocial'?redPintarPerfil(post):redPintarVideos());
  const titulo=document.createElement('h3');
  titulo.textContent=post.creacion.nombre;
  const texto=document.createElement('p');
  texto.textContent=post.texto;
  const autor=panel.id==='redVideos' ? redBotonVideo(post.autor || 'Canal del autor',()=>redVerCanal(post,panel)) : redBotonAutor(post);
  panel.append(volver,titulo,autor,texto);
  if(panel.id==='redVideos'){ panel.appendChild(redControlColeccion(post)); panel.appendChild(redVideoAcciones(post,panel)); }
  if(post.comunidad) panel.appendChild(redIndicadorEntrega(post.id));
  const abrirAdjunto=redPintaAdjunto(post,panel);
  if(panel.id==='redVideos') abrirAdjunto?.click();
  const respuestas=redRespuestasMuro(post,panel);
  panel.appendChild(respuestas);
  respuestas.click();
}
function redVaciarVista(panel){
  panel.querySelectorAll('video').forEach(media=>redVideosActivos.get(media)?.cerrar());
  panel.querySelectorAll('[data-media-url]').forEach(el=>URL.revokeObjectURL(el.dataset.mediaUrl));
  panel.replaceChildren();
}
const RED_COLECCIONES_VIDEO='mdv_video_colecciones_v1';
let redVideoVista='todos', redVideoBusqueda='', redVideoColeccion='';
function redBotonVideo(texto,accion){
  const boton=document.createElement('button');
  boton.type='button';boton.className='mini-btn';boton.textContent=texto;
  boton.addEventListener('click',accion);return boton;
}
function redColeccionesVideo(){
  try{
    const datos=JSON.parse(localStorage.getItem(RED_COLECCIONES_VIDEO) || '[]');
    return Array.isArray(datos) ? datos.filter(x=>x && typeof x.id==='string' && typeof x.nombre==='string' && Array.isArray(x.videos)) : [];
  }catch(_){return [];}
}
function redCambiarColeccionVideo(id,nombre,video){
  const listas=redColeccionesVideo();
  const titulo=String(nombre || '').trim();
  let lista=listas.find(x=>x.id===id);
  if(titulo){
    lista=listas.find(x=>x.nombre.toLowerCase()===titulo.toLowerCase());
    if(!lista){lista={id:crypto.randomUUID(),nombre:titulo,videos:[]};listas.push(lista);}
  }
  if(!lista || !video) throw new Error('Elige o escribe el nombre de una lista.');
  const existe=lista.videos.includes(video);
  if(existe && !titulo) lista.videos=lista.videos.filter(v=>v!==video);
  else if(!existe) lista.videos.push(video);
  localStorage.setItem(RED_COLECCIONES_VIDEO,JSON.stringify(listas));
  return {id:lista.id,nombre:lista.nombre,guardado:!existe || !!titulo};
}
function redControlColeccion(post){
  const linea=document.createElement('div');
  linea.className='red-filtros';
  const selector=document.createElement('select');
  selector.className='red-in';selector.setAttribute('aria-label','Lista de vídeos');
  const nombre=document.createElement('input');
  nombre.className='red-in';nombre.placeholder='Nombre de una lista nueva';
  nombre.setAttribute('aria-label','Nombre de una lista nueva');
  const estado=document.createElement('span');
  estado.setAttribute('role','status');
  const boton=redBotonVideo('Guardar en lista',()=>{
    try{
      const r=redCambiarColeccionVideo(selector.value,nombre.value,post.id);
      nombre.value='';
      pintar(r.id);
      estado.textContent=r.guardado?'Guardado en '+r.nombre:'Quitado de '+r.nombre;
    }catch(e){estado.textContent=e.message;}
  });
  const etiqueta=()=>{
    const lista=redColeccionesVideo().find(x=>x.id===selector.value);
    boton.textContent=!nombre.value.trim() && lista?.videos.includes(post.id)?'Quitar de la lista':'Guardar en lista';
  };
  const pintar=id=>{
    selector.replaceChildren(new Option('Elegir lista',''),...redColeccionesVideo().map(x=>new Option(x.nombre,x.id)));
    if(id) selector.value=id;
    etiqueta();
  };
  selector.addEventListener('change',etiqueta);
  nombre.addEventListener('input',etiqueta);
  linea.append(selector,nombre,boton,estado);
  pintar();
  return linea;
}

function redVideoPortable(post){
  if(!post?.creacion || post.creacion.kind!=='video')throw Error('La publicación no contiene un vídeo.');
  return {schema:'mdv-video-social-v2',version:2,id:post.id,titulo:post.creacion.nombre||'Vídeo',descripcion:post.texto||'',autor:post.autor||'',perfilId:post.perfilId||'',comunidad:post.comunidad||'',canal:redNombreCanal(post.canal),fecha:post.fecha||'',respuestas:Array.isArray(post.respuestas)?post.respuestas.map(r=>({id:r.id||'',autor:r.autor||'',perfilId:r.perfilId||'',fecha:r.fecha||'',texto:r.texto||''})):[],creacion:{...post.creacion},originRef:post.creacion.originRef||null,originMeta:{...(post.creacion.originMeta||{})},sourceRef:{kind:'red-video',id:post.id,perfilId:post.perfilId||'',comunidad:post.comunidad||''},exportado:new Date().toISOString()};
}
async function redVideoArchivo(post){
  const rec=await redAdjuntoGet(post.id)||await redSocialPedirArchivo(post);
  if(!rec?.blob)throw Error('El vídeo no está disponible en este dispositivo ni en los pares conectados.');
  return rec;
}
async function redVideoP2P(post){
  const rec=await redVideoArchivo(post);if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');
  return mdvRedEnviarArchivoP2P(rec.blob,post.creacion.nombre||('video-'+post.id),rec.mime||rec.blob.type||'video/webm',{sourceRef:post.creacion.originRef||{kind:'red-video',id:post.id}});
}
async function redVideoPC(post){
  const rec=await redVideoArchivo(post);const base='mdv_red/videos/'+(post.id||crypto.randomUUID())+'/';
  if(typeof wsRawWrite==='function'){
    await wsRawWrite(base+'video.json',JSON.stringify(redVideoPortable(post),null,2));
    const ext=(post.creacion.nombre||'video.webm').split('.').pop();await wsRawWrite(base+'media.'+ext,new Uint8Array(await rec.blob.arrayBuffer()));
    toast('Vídeo y ficha guardados en PC/USB.');return true;
  }
  downloadBlob(rec.blob,post.creacion.nombre||'video.webm');return true;
}
async function redVideoGaleria(post){
  const rec=await redVideoArchivo(post);if(typeof galGuardar!=='function')throw Error('Galería no disponible.');
  return galGuardar({kind:'video',blob:rec.blob,nombre:post.creacion.nombre||'video.webm',prov:'Red · Vídeos',schema:post.creacion.originMeta?.schema||'mdv-video-social-v1',sourceRef:post.creacion.originRef||{kind:'red-video',id:post.id},montajeRef:post.creacion.originMeta?.montajeRef||'',proyectoNombre:post.creacion.originMeta?.proyectoNombre||'',revisionMontaje:post.creacion.originMeta?.revisionMontaje||''});
}
function redVideoAcciones(post,panel){
  const linea=document.createElement('div');linea.className='red-filtros';
  const add=(txt,fn)=>linea.append(redBotonVideo(txt,()=>Promise.resolve(fn()).catch(e=>toast(e.message,'err'))));
  add('Guardar en Galería',()=>redVideoGaleria(post));
  add('PC/USB',()=>redVideoPC(post));
  if(typeof mdvRedEnviarArchivoP2P==='function')add('Enviar P2P/E2E',()=>redVideoP2P(post));
  if(post.creacion.originRef) add(post.creacion.originRef.kind==='montaje'?'Abrir proyecto de montaje':'Abrir origen',async()=>{const rec=await redVideoArchivo(post);await mdvAbrirSourceRef(post.creacion.originRef,rec.blob,{...post.creacion.originMeta,nombre:post.creacion.nombre,kind:'video',prov:post.creacion.origen})});
  return linea;
}
function redCanalPortable(post){
  const perfilId=String(post?.perfilId||''),autor=String(post?.autor||'Canal');
  const obras=redObrasVisibles().filter(p=>p.creacion?.kind==='video'&&(perfilId?p.perfilId===perfilId:p.id===post.id));
  const ids=new Set(obras.map(p=>p.id));
  const listas=redColeccionesVideo().map(x=>({id:x.id,nombre:x.nombre,videos:x.videos.filter(id=>ids.has(id))})).filter(x=>x.videos.length);
  return {schema:'mdv-video-canal-v1',version:1,id:perfilId||('canal:'+post.id),autor,perfilId,comunidad:post?.comunidad||'',videos:obras.map(redVideoPortable),listas,sourceRef:{kind:'video-canal',perfilId,comunidad:post?.comunidad||''},exportado:new Date().toISOString()};
}
async function redCanalPC(post){
  const d=redCanalPortable(post),nombre='canal-'+(d.perfilId||post.id).slice(0,16)+'.mdvcanal.json';
  if(typeof wsRawWrite==='function'){await wsRawWrite('mdv_red/canales/'+nombre,JSON.stringify(d,null,2));return d;}
  downloadBlob(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre);return d;
}
async function redCanalGaleria(post){
  const d=redCanalPortable(post);if(typeof galGuardar!=='function')throw Error('Galería no disponible.');
  return galGuardar({kind:'text',blob:new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre:'canal-'+(d.perfilId||post.id).slice(0,16)+'.mdvcanal.json',prov:'Red · Canal de vídeo',schema:d.schema,sourceRef:d.sourceRef});
}
async function redCanalP2P(post){
  const d=redCanalPortable(post);if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');
  return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),'canal-'+(d.perfilId||post.id).slice(0,16)+'.mdvcanal.json','application/json',{sourceRef:d.sourceRef});
}
window.redVideoPortable=redVideoPortable;window.redVideoP2P=redVideoP2P;window.redVideoPC=redVideoPC;window.redVideoGaleria=redVideoGaleria;
function redAbrirCanalRef(ref){
  const post=redDatos().muro.find(p=>p.creacion?.kind==='video'&&(!ref?.perfilId||p.perfilId===ref.perfilId)&&(!ref?.comunidad||(p.comunidad||'')===ref.comunidad));
  if(!post)throw Error('El canal no tiene todavía vídeos locales en este dispositivo. Conserva el manifiesto o importa sus vídeos.');
  if(typeof abrirModuloSocial==='function')abrirModuloSocial('videos');
  const panel=document.getElementById('redVideos');if(!panel)throw Error('La vista de Vídeos no está disponible.');
  panel.hidden=false;redVerCanal(post,panel);return post;
}
window.redCanalPortable=redCanalPortable;window.redCanalPC=redCanalPC;window.redCanalGaleria=redCanalGaleria;window.redCanalP2P=redCanalP2P;window.redAbrirCanalRef=redAbrirCanalRef;
function redVerCanal(post,panel){
  redVaciarVista(panel);
  const h=document.createElement('h3');
  h.textContent=post.autor || 'Canal del autor';
  panel.append(redBotonVideo('Volver a Vídeos',redPintarVideos),h);
  if(post.perfilId){
    const actualizar=()=>{
      seguir.textContent=redSeguidos().has(post.perfilId)?'Anular suscripción':'Suscribirse';
      seguir.setAttribute('aria-pressed',String(redSeguidos().has(post.perfilId)));
    };
    const seguir=redBotonVideo('',()=>{
      try{redCambiarSeguido(post.perfilId);actualizar();}
      catch(e){toast('No se pudo guardar la suscripción: '+e.message,'err');}
    });
    actualizar();
    panel.appendChild(seguir);
  }
  const acciones=document.createElement('div');acciones.className='red-filtros';
  acciones.append(redBotonVideo('Canal → Galería',()=>redCanalGaleria(post).then(()=>toast('Canal guardado en Galería')).catch(e=>toast(e.message,'err'))));
  acciones.append(redBotonVideo('Canal → PC/USB',()=>redCanalPC(post).then(()=>toast('Canal guardado en PC/USB')).catch(e=>toast(e.message,'err'))));
  if(typeof mdvRedEnviarArchivoP2P==='function')acciones.append(redBotonVideo('Canal → P2P/E2E',()=>redCanalP2P(post).then(()=>toast('Canal enviado por P2P/E2E')).catch(e=>toast(e.message,'err'))));
  panel.appendChild(acciones);
  const posts=redObrasVisibles().filter(p=>p.creacion?.kind==='video' && (post.perfilId ? p.perfilId===post.perfilId : p.id===post.id));
  redPintarCatalogo(panel,posts,panel);
}
function redFormularioSubidaVideo(panel,uidInicial){
  redVaciarVista(panel);
  const form=document.createElement('form');form.className='red-composer';
  const titulo=document.createElement('input');titulo.className='red-in';titulo.required=true;
  const descripcion=document.createElement('textarea');descripcion.className='red-in';
  const archivo=document.createElement('input');archivo.type='file';archivo.accept='video/*';archivo.required=true;
  const galeria=document.createElement('select');galeria.className='red-in';
  galeria.append(new Option('Elegir archivo del equipo',''));
  for(const item of galeriaItems.filter(g=>g.kind==='video' && redPiezaPublicable(g))){
    galeria.append(new Option(item.nombre,item.uid));
  }
  const fuente=()=>galeriaItems.find(g=>g.uid===galeria.value && g.kind==='video' && redPiezaPublicable(g));
  function seleccionar(){
    archivo.required=!galeria.value;archivo.disabled=!!galeria.value;
    if(galeria.value)archivo.value='';
    sugerirTitulo(fuente()?.nombre || archivo.files[0]?.name);
  }
  let sugerido='';
  function sugerirTitulo(nombre){
    if(!titulo.value || titulo.value===sugerido){
      sugerido=String(nombre||'').replace(/\.[^.]+$/,'');
      titulo.value=sugerido;
    }
  }
  galeria.onchange=seleccionar;
  const permiso=document.createElement('input');permiso.type='checkbox';
  const campo=(texto,input)=>{
    const label=document.createElement('label');label.append(texto,input);return label;
  };
  const publicar=document.createElement('button');publicar.type='submit';publicar.className='mini-btn';
  publicar.textContent='Publicar vídeo';
  const cancelar=redBotonVideo('Volver al catálogo',redPintarVideos);
  const destino=document.createElement('p');
  const sala=redSocialSala;
  const canal=sala?.canal || '';
  destino.textContent=sala?'Destino: '+sala.nombre+' / '+canal:'Destino: muro local de este navegador';
  const estado=document.createElement('span');estado.setAttribute('role','status');
  form.append(campo('Título ',titulo),campo('Descripción ',descripcion),campo('Origen del vídeo ',galeria),campo('Archivo de vídeo ',archivo),
    campo('Permitir remezclas ',permiso),destino,publicar,cancelar,estado);
  panel.appendChild(form);
  if(uidInicial)galeria.value=uidInicial;
  seleccionar();
  archivo.onchange=()=>sugerirTitulo(archivo.files[0]?.name);
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(publicar.disabled) return;
    const original=fuente();const blob=galeria.value?original?.blob:archivo.files[0];const nombre=titulo.value.trim();
    if(!nombre || !blob?.size || !blob.type.startsWith('video/')){estado.textContent='Introduce un título y elige un archivo de vídeo válido.';return;}
    if(redSocialSala!==sala || (sala && sala.canal!==canal)){
      estado.textContent='El destino ha cambiado. Vuelve al catálogo y abre la subida desde el canal correcto.';return;
    }
    publicar.disabled=true;cancelar.disabled=true;estado.textContent='Guardando vídeo…';
    try{
      const ext=/\.[a-z0-9]{2,8}$/i.exec(original?.nombre || blob.name || '')?.[0] || '';
      const pieza={...original,kind:'video',blob,nombre:ext && !nombre.toLowerCase().endsWith(ext.toLowerCase())?nombre+ext:nombre,prov:original?.prov || 'Vídeos'};
      const post=await redPublicarCreacion(descripcion.value.trim(),pieza,'Vídeo',sala?.id || '',permiso.checked,'',canal);
      redSocialDifundir(post);
      redPinta();
      if(form.isConnected) redVerVideo(post,panel);
    }catch(e){estado.textContent='No se pudo publicar: '+e.message;}
    finally{publicar.disabled=false;cancelar.disabled=false;}
  });
}

function redListasVideoPortable(){
  return {schema:'mdv-video-listas-v1',version:1,perfilId:currentProfileId||'local',listas:redColeccionesVideo(),exportado:new Date().toISOString()};
}
async function redListasVideoPC(){
  const d=redListasVideoPortable(),nombre='listas-video-'+new Date().toISOString().slice(0,10)+'.mdvlistas.json';
  if(typeof wsRawWrite==='function'){await wsRawWrite('mdv_red/videos/'+nombre,JSON.stringify(d,null,2));toast('Listas de vídeo guardadas en PC/USB.');return d;}
  downloadBlob(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre);return d;
}
async function redListasVideoGaleria(){
  const d=redListasVideoPortable();if(typeof galGuardar!=='function')throw Error('Galería no disponible.');
  return galGuardar({kind:'text',blob:new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre:'listas-video.mdvlistas.json',prov:'Red · Vídeos',schema:d.schema,sourceRef:{kind:'video-listas',perfilId:d.perfilId}});
}
async function redListasVideoP2P(){
  const d=redListasVideoPortable();if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');
  return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),'listas-video.mdvlistas.json','application/json',{sourceRef:{kind:'video-listas',perfilId:d.perfilId}});
}
function redListasVideoImportar(d){
  if(!d||d.schema!=='mdv-video-listas-v1'||!Array.isArray(d.listas))throw Error('Archivo de listas de vídeo no válido.');
  const actuales=redColeccionesVideo(),map=new Map(actuales.map(x=>[x.nombre.toLowerCase(),x]));
  for(const x of d.listas){if(!x||typeof x.nombre!=='string'||!Array.isArray(x.videos))continue;const k=x.nombre.toLowerCase();const dst=map.get(k)||{id:x.id||crypto.randomUUID(),nombre:x.nombre,videos:[]};dst.videos=[...new Set([...dst.videos,...x.videos.filter(v=>typeof v==='string')])];map.set(k,dst)}
  const out=[...map.values()];localStorage.setItem(RED_COLECCIONES_VIDEO,JSON.stringify(out));return out;
}
function redListasVideoElegir(){
  const i=document.createElement('input');i.type='file';i.accept='.json,.mdvlistas.json,application/json';i.hidden=true;document.body.appendChild(i);
  i.onchange=async()=>{try{const f=i.files?.[0];if(!f)return;redListasVideoImportar(JSON.parse(await f.text()));redPintarVideos();toast('Listas de vídeo importadas.')}catch(e){toast(e.message,'err')}finally{i.remove()}};i.click();
}
window.redListasVideoPortable=redListasVideoPortable;window.redListasVideoImportar=redListasVideoImportar;window.redListasVideoP2P=redListasVideoP2P;
function redPintarVideos(){
  const panel=document.getElementById('redVideos');
  if(panel.hidden) return;
  redVaciarVista(panel);
  const acciones=document.createElement('div');acciones.className='red-filtros';
  const filtro=document.createElement('input');filtro.type='search';filtro.className='red-in';filtro.value=redVideoBusqueda;
  filtro.placeholder='Buscar por vídeo, descripción o autor';filtro.setAttribute('aria-label','Buscar vídeos');
  const listas=document.createElement('select');listas.className='red-in';listas.setAttribute('aria-label','Elegir lista');
  listas.append(new Option('Elegir lista',''),...redColeccionesVideo().map(x=>new Option(x.nombre,x.id)));
  listas.value=redVideoColeccion;
  const resultados=document.createElement('div');resultados.className='red-video-resultados';
  const botones=new Map();
  const pintar=()=>{
    listas.hidden=redVideoVista!=='listas';
    for(const [id,b] of botones) b.setAttribute('aria-pressed',String(id===redVideoVista));
    const seguidos=redSeguidos();
    const lista=redColeccionesVideo().find(x=>x.id===redVideoColeccion);
    const orden=new Map((lista?.videos || []).map((id,i)=>[id,i]));
    const q=redNormalizaBusqueda(filtro.value);
    let obras=redObrasVisibles().filter(p=>p.creacion?.kind==='video');
    if(redVideoVista==='continuar'){const vistos=redHistorialVideo(redHistorialVideoClave());obras=obras.filter(p=>vistos[p.id]).sort((a,b)=>vistos[b.id].fecha-vistos[a.id].fecha)}
    if(redVideoVista==='listas') obras=obras.filter(p=>orden.has(p.id)).sort((a,b)=>orden.get(a.id)-orden.get(b.id));
    if(redVideoVista==='suscripciones') obras=obras.filter(p=>seguidos.has(p.perfilId));
    if(redVideoVista==='todos' && redSocialSala) obras=obras.filter(p=>redNombreCanal(p.canal)===redSocialSala.canal);
    const visibles=obras.filter(p=>redNormalizaBusqueda([p.creacion.nombre,p.autor,p.texto].join(' ')).includes(q));
    resultados.replaceChildren();
    if(visibles.length) redPintarCatalogo(resultados,visibles,panel);
    else resultados.textContent=redVideoVista==='listas' && !lista?'Elige una lista. Puedes crear una desde cualquier vídeo.':'No hay vídeos que coincidan.';
  };
  for(const [id,label] of [['todos','Catálogo'],['suscripciones','Suscripciones'],['continuar','Seguir viendo'],['listas','Mis listas']]){
    const b=redBotonVideo(label,()=>{redVideoVista=id;pintar();});
    botones.set(id,b);acciones.appendChild(b);
  }
  acciones.appendChild(redBotonVideo('Subir vídeo',()=>redFormularioSubidaVideo(panel)));
  acciones.appendChild(redBotonVideo('Guardar listas',()=>redListasVideoPC().catch(e=>toast(e.message,'err'))));
  acciones.appendChild(redBotonVideo('Listas a Galería',()=>redListasVideoGaleria().catch(e=>toast(e.message,'err'))));
  if(typeof mdvRedEnviarArchivoP2P==='function')acciones.appendChild(redBotonVideo('Listas → P2P/E2E',()=>redListasVideoP2P().then(()=>toast('Listas enviadas por P2P/E2E')).catch(e=>toast(e.message,'err'))));
  acciones.appendChild(redBotonVideo('Importar listas',redListasVideoElegir));
  filtro.addEventListener('input',()=>{redVideoBusqueda=filtro.value;pintar();});
  listas.addEventListener('change',()=>{redVideoColeccion=listas.value;pintar();});
  resultados.actualizar=pintar;
  panel.append(acciones,filtro,listas,resultados);
  pintar();
}
let redSoloSeguidos=false;
const RED_SEGUIDOS='mdv_red_seguidos_v1';
function redSeguidos(){
  try{
    const datos=JSON.parse(localStorage.getItem(RED_SEGUIDOS) || '[]');
    return new Set(Array.isArray(datos) ? datos.filter(id=>typeof id==='string' && /^[a-f0-9]{64}$/.test(id)) : []);
  }catch(_){ return new Set(); }
}
function redCambiarSeguido(id){
  if(typeof id!=='string' || !/^[a-f0-9]{64}$/.test(id)) return false;
  const ids=redSeguidos();
  if(ids.has(id)) ids.delete(id);
  else ids.add(id);
  localStorage.setItem(RED_SEGUIDOS,JSON.stringify([...ids]));
  return ids.has(id);
}
function redPintarAutores(){
  const panel=document.getElementById('redAutores');
  if(panel.hidden) return;
  redVaciarVista(panel);
  const titulo=document.createElement('h3');
  titulo.textContent='Perfiles sociales';
  const input=document.createElement('input');
  input.type='search';
  input.className='red-in';
  input.placeholder='Buscar autor';
  input.setAttribute('aria-label','Buscar autor');
  const resultados=document.createElement('div');
  resultados.className='red-catalogo';
  const pintar=()=>{
    const perfiles=new Map();
    for(const p of redObrasVisibles()){
      if(p.perfilId && !perfiles.has(p.perfilId)) perfiles.set(p.perfilId,p);
    }
    const q=redNormalizaBusqueda(input.value);
    const visibles=[...perfiles.values()].filter(p=>redNormalizaBusqueda(p.autor).includes(q));
    resultados.replaceChildren(...visibles.map(p=>{
      const ficha=document.createElement('article');
      ficha.className='red-post red-ficha-video';
      const detalle=document.createElement('small');
      detalle.textContent='Identidad · '+p.perfilId.slice(0,12);
      ficha.append(redBotonAutor(p),detalle);
      return ficha;
    }));
    if(!visibles.length) resultados.textContent='No hay perfiles que coincidan en este muro.';
  };
  input.addEventListener('input',pintar);
  panel.append(titulo,input,resultados);
  pintar();
}
function redPerfilPortable(post){
  const perfilId=String(post?.perfilId||''),autor=String(post?.autor||'Perfil');
  const obras=redObrasVisibles().filter(p=>perfilId?p.perfilId===perfilId:p.id===post.id).map(p=>({id:p.id,tema:p.tema||'',texto:p.texto||'',fecha:p.fecha||'',comunidad:p.comunidad||'',canal:redNombreCanal(p.canal),creacion:p.creacion?{uid:p.creacion.uid,nombre:p.creacion.nombre,kind:p.creacion.kind,origen:p.creacion.origen||'',originRef:p.creacion.originRef||null,originMeta:p.creacion.originMeta||null}:null}));
  return {schema:'mdv-perfil-social-v1',version:1,id:perfilId||('perfil:'+post.id),autor,perfilId,comunidad:post?.comunidad||'',obras,sourceRef:{kind:'perfil-social',perfilId,comunidad:post?.comunidad||''},exportado:new Date().toISOString()};
}
async function redPerfilPC(post){const d=redPerfilPortable(post),n='perfil-'+(d.perfilId||post.id).slice(0,16)+'.mdvperfil.json';if(typeof wsRawWrite==='function'){await wsRawWrite('mdv_red/perfiles/'+n,JSON.stringify(d,null,2));return d;}downloadBlob(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),n);return d;}
async function redPerfilGaleria(post){const d=redPerfilPortable(post);if(typeof galGuardar!=='function')throw Error('Galería no disponible.');return galGuardar({kind:'text',blob:new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre:'perfil-'+(d.perfilId||post.id).slice(0,16)+'.mdvperfil.json',prov:'Red · Perfil',schema:d.schema,sourceRef:d.sourceRef});}
async function redPerfilP2P(post){const d=redPerfilPortable(post);if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),'perfil-'+(d.perfilId||post.id).slice(0,16)+'.mdvperfil.json','application/json',{sourceRef:d.sourceRef});}
function redAbrirPerfilRef(ref){const post=redDatos().muro.find(p=>(!ref?.perfilId||p.perfilId===ref.perfilId)&&(!ref?.comunidad||(p.comunidad||'')===ref.comunidad));if(!post)throw Error('Este perfil no tiene publicaciones locales disponibles en este dispositivo.');redPintarPerfil(post);return post;}
window.redPerfilPortable=redPerfilPortable;window.redPerfilPC=redPerfilPC;window.redPerfilGaleria=redPerfilGaleria;window.redPerfilP2P=redPerfilP2P;window.redAbrirPerfilRef=redAbrirPerfilRef;
function redPintarPerfil(post){
  abrirModuloSocial('perfil');
  const panel=document.getElementById('redPerfilSocial');
  panel.hidden=false;
  redVaciarVista(panel);
  const h=document.createElement('h3');
  h.textContent=post.autor || 'Perfil sin nombre';
  const estado=document.createElement('p');
  estado.textContent=post.perfilId ? 'Identidad · '+post.perfilId.slice(0,12) : 'Publicación anterior sin identidad vinculada';
  const volver=document.createElement('button');
  volver.type='button';
  volver.className='mini-btn';
  volver.textContent='Volver';
  volver.addEventListener('click',()=>redAbrirModuloInterno('autores'));
  panel.append(volver,h,estado);
  if(post.perfilId){
    const seguir=document.createElement('button');
    seguir.type='button';
    seguir.className='mini-btn';
    const estadoSeguir=activo=>{
      seguir.textContent=activo?'Dejar de seguir':'Seguir';
      seguir.setAttribute('aria-pressed',String(activo));
    };
    estadoSeguir(redSeguidos().has(post.perfilId));
    seguir.addEventListener('click',()=>{
      try{ estadoSeguir(redCambiarSeguido(post.perfilId)); }
      catch(e){ toast('No se pudo guardar el seguimiento: '+e.message,'err'); }
    });
    panel.appendChild(seguir);
  }
  const obras=redObrasVisibles().filter(p=>post.perfilId ? p.perfilId===post.perfilId : p.id===post.id);
  const resumen=document.createElement('p');resumen.className='hint';resumen.textContent=obras.length+' publicación(es) · '+obras.filter(x=>x.creacion).length+' creación(es)';panel.appendChild(resumen);
  if(post.perfilId){
    const compartir=document.createElement('button');compartir.type='button';compartir.className='mini-btn';compartir.textContent='Compartir perfil';
    compartir.onclick=async()=>{const txt='Mar de Vidrio · '+(post.autor||'Perfil')+' · '+post.perfilId;try{if(navigator.share)await navigator.share({title:post.autor||'Perfil',text:txt});else{await navigator.clipboard.writeText(txt);toast('Identidad del perfil copiada')}}catch(e){if(e?.name!=='AbortError')toast('No se pudo compartir el perfil: '+e.message,'err')}};panel.appendChild(compartir);
  }
  const accionesPerfil=document.createElement('div');accionesPerfil.className='red-filtros';
  accionesPerfil.append(redBotonVideo('Perfil → Galería',()=>redPerfilGaleria(post).then(()=>toast('Perfil guardado en Galería')).catch(e=>toast(e.message,'err'))));
  accionesPerfil.append(redBotonVideo('Perfil → PC/USB',()=>redPerfilPC(post).then(()=>toast('Perfil guardado en PC/USB')).catch(e=>toast(e.message,'err'))));
  if(typeof mdvRedEnviarArchivoP2P==='function')accionesPerfil.append(redBotonVideo('Perfil → P2P/E2E',()=>redPerfilP2P(post).then(()=>toast('Perfil enviado por P2P/E2E')).catch(e=>toast(e.message,'err'))));
  panel.appendChild(accionesPerfil);
  const filtros=document.createElement('div');filtros.className='red-filtros';
  const contenido=document.createElement('section');
  const categoria=p=>{const k=p.creacion?.originRef?.kind||'';if(k==='videojuego')return'juego';if(k==='narraforge')return'historia';if(k==='curso')return'curso';if(['mundo','motorforge','oficio','tiempoforge','ojos'].includes(k))return'forja';return p.creacion?.kind||'texto'};
  function mostrar(tipo){
    redVaciarVista(contenido);
    for(const boton of filtros.children)boton.setAttribute('aria-pressed',String(boton.dataset.tipo===tipo));
    const visibles=obras.filter(p=>tipo==='todas'||categoria(p)===tipo);
    for(const obra of visibles){
      if(categoria(obra)==='video'){redPintarCatalogo(contenido,[obra],panel);continue}
      const ficha=document.createElement('article');ficha.className='red-post';
      const texto=document.createElement('p');texto.textContent=obra.texto||obra.creacion?.nombre||'';
      ficha.append(texto);redPintaAdjunto(obra,ficha);ficha.append(redRespuestasMuro(obra,ficha));contenido.append(ficha);
    }
    if(!visibles.length)contenido.textContent='Todavía no hay publicaciones en esta vista.';
  }
  for(const [tipo,nombre] of [['todas','Publicaciones'],['juego','Juegos'],['historia','Historias'],['curso','Cursos'],['forja','Forjas'],['video','Vídeos'],['image','Fotos'],['audio','Audio'],['texto','Textos']]){
    if(tipo!=='todas'&&!obras.some(p=>categoria(p)===tipo))continue;
    const boton=redBotonVideo(nombre,()=>mostrar(tipo));boton.dataset.tipo=tipo;filtros.append(boton);
  }
  panel.append(filtros,contenido);mostrar('todas');
}
async function redSocialMezclar(nombre, entradas){
  entradas=Array.isArray(entradas)?entradas:[];
  const perfiles=await Promise.all(entradas.map(p=>redVerificarPerfil(p,nombre)));
  const d = redDatos();
  const aceptadas=[];
  let nuevas=false;
  for(const [i,p] of entradas.entries()){
    if(!p || !RED_SOCIAL_ID.test(p.id || '')) continue;
    const previo = d.muro.find(x=>x.id===p.id);
    if(previo && (previo.comunidad!==nombre || (previo.perfilId && previo.perfilId!==perfiles[i]?.perfilId))) continue;
    if(p.perfilFirma && !perfiles[i]) continue;
    const respuestas = new Map((previo?.respuestas || []).map(r=>[r.id,r]));
    for(const r of (Array.isArray(p.respuestas) ? p.respuestas : [])){
      if(r && RED_SOCIAL_ID.test(r.id || '') && !respuestas.has(r.id) && typeof r.texto==='string'){
        respuestas.set(r.id,{id:r.id, autor:String(r.autor || ''), perfilId:String(r.perfilId || ''), fecha:String(r.fecha || ''), texto:String(r.texto || '')});
      }
    }
    if(previo){ previo.respuestas=[...respuestas.values()]; aceptadas.push(previo); continue; }
    const nuevo={id:p.id, comunidad:nombre, canal:redNombreCanal(p.canal), texto:String(p.texto || ''),
      autor:String(p.autor || 'Perfil'), fecha:String(p.fecha || ''),
      tema:RED_TEMAS.includes(p.tema) ? p.tema : '', respuestas:[...respuestas.values()]};
    if(p.creacion?.uid===p.id && ['image','audio','video'].includes(p.creacion.kind)){
      nuevo.creacion={uid:p.id, kind:p.creacion.kind, nombre:String(p.creacion.nombre || 'Creación')};
      nuevo.permiteRemezcla=p.permiteRemezcla===true;
      if(typeof p.derivadaDe==='string' && RED_SOCIAL_ID.test(p.derivadaDe) && p.derivadaDe!==p.id){
        nuevo.derivadaDe=p.derivadaDe;
      }
    }
    Object.assign(nuevo,perfiles[i] || {});
    d.muro.unshift(nuevo);
    aceptadas.push(nuevo);
    nuevas=true;
  }
  if(aceptadas.length) localStorage.setItem(RED_LS,JSON.stringify(d));
  return {aceptadas,nuevas};
}
const redSocialUtf8 = new TextEncoder();
function redSocialHex(bytes){
  return Array.from(bytes, b=>b.toString(16).padStart(2,'0')).join('');
}
async function redSocialCredenciales(invitacion){
  const hex=String(invitacion || '').trim().toLowerCase();
  if(!/^[a-f0-9]{64}$/.test(hex)) throw new Error('Usa la invitación secreta de 64 caracteres');
  const secreto=Uint8Array.from(hex.match(/../g), x=>parseInt(x,16));
  const semilla=await crypto.subtle.importKey('raw',secreto,'HKDF',false,['deriveBits','deriveKey']);
  const params=info=>({name:'HKDF',hash:'SHA-256',salt:redSocialUtf8.encode('Mar de Vidrio · comunidades v2'),info:redSocialUtf8.encode(info)});
  const id=redSocialHex(new Uint8Array(await crypto.subtle.deriveBits(params('sala'),semilla,256)));
  const key=await crypto.subtle.deriveKey(params('contenido'),semilla,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  return {id,key};
}
async function redSocialCifrar(key, tipo, datos){
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const cifrado=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:redSocialUtf8.encode(tipo)},key,datos);
  return new Blob([iv,cifrado]);
}
async function redSocialDescifrar(key,tipo,bytes,max){
  if(bytes instanceof ArrayBuffer)bytes=new Uint8Array(bytes);
  if(!ArrayBuffer.isView(bytes) || bytes.byteLength<29 || (Number.isFinite(max)&&bytes.byteLength>max+28)) throw new Error('Mensaje inválido');
  return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12),additionalData:redSocialUtf8.encode(tipo)},key,bytes.subarray(12));
}
async function redSocialBytes(data){if(data instanceof Uint8Array)return data;if(data instanceof ArrayBuffer)return new Uint8Array(data);if(data instanceof Blob)return new Uint8Array(await data.arrayBuffer());if(ArrayBuffer.isView(data))return new Uint8Array(data.buffer,data.byteOffset,data.byteLength);throw new Error('Paquete binario no reconocido')}
function redSocialBatchPosts(posts){const target=typeof mdvAdaptiveBlockSize==='function'?mdvAdaptiveBlockSize(64*1024,1024*1024):256*1024,out=[];let cur=[],bytes=2;for(const p of posts){const n=JSON.stringify(p).length+1;if(cur.length&&bytes+n>target){out.push(cur);cur=[];bytes=2}cur.push(p);bytes+=n}if(cur.length)out.push(cur);return out}
async function redSocialPacket(uid,i,total,mime,buf,key){const enc=await redSocialCifrar(key,'archivo:'+uid+':'+i,buf);const meta=JSON.stringify({v:2,uid,i,total,mime})+'\n';return new Blob([meta,enc])}
async function redSocialParsePacket(data){const raw=await redSocialBytes(data);const lim=Math.min(raw.length,4096);let cut=-1;for(let i=0;i<lim;i++){if(raw[i]===10){cut=i;break}}if(cut<0)return {legacy:true,raw};const meta=JSON.parse(new TextDecoder().decode(raw.subarray(0,cut)));return {legacy:false,meta,raw:raw.subarray(cut+1)}}

function redMostrarRespuestas(post){
  for(const hilo of document.querySelectorAll('[data-red-respuestas]')){
    if(hilo.dataset.redRespuestas===post.id) hilo.dispatchEvent(new CustomEvent('mdv-respuestas',{detail:post.respuestas || []}));
  }
}
function redIndicadorEntrega(id){
  const texto=document.createElement('small');
  texto.dataset.redEntrega=id;
  texto.setAttribute('role','status');
  texto.textContent=redSocialSala?.entregas.get(id)?.texto || '';
  if(!texto.textContent) texto.hidden=true;
  return texto;
}
function redEstadoLimpiaConfirmados(sala){
  if(!sala?.entregas?.size)return;
  const perfil=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile():null;
  if(perfil?.cachePressure){
    for(const [id,e] of sala.entregas){
      if(e?.confirmada)sala.entregas.delete(id);
      if(typeof mdvSupervisorRelievePressure==='function')mdvSupervisorRelievePressure();
      const p=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile():null;
      if(!p?.cachePressure)break;
    }
  }
}
function redEstadoEnvio(sala,id,operacion,texto){
  if(redSocialSala!==sala) return;
  sala.entregas.set(id,{operacion,texto});
  redEstadoLimpiaConfirmados(sala);
  for(const el of document.querySelectorAll('[data-red-entrega]')){
    if(el.dataset.redEntrega===id){ el.textContent=texto; el.hidden=false; }
  }
}
function redSocialDifundir(post,operacion=post.id){
  const sala=redSocialSala;
  if(!sala || post.comunidad!==sala.id) return;
  redEstadoEnvio(sala,post.id,operacion,sala.peers.size?'Enviando · pendiente de confirmación':'Guardado aquí · se enviará al conectar otro miembro');
  if(sala.peers.size) sala.enviar([post]).catch(()=>{
    if(sala.entregas.get(post.id)?.operacion===operacion && !sala.entregas.get(post.id).confirmada){
      redEstadoEnvio(sala,post.id,operacion,'Guardado aquí · no se confirmó el envío');
    }
  });
}
async function redSocialEntrar(nombre,invitacion){
  nombre=String(nombre || '').normalize('NFC').trim();
  if(!nombre || redSocialEntrando) return;
  redSocialEntrando=true;
  const estado=document.getElementById('redComunidadEstado');
  estado.textContent='Conectando…';
  try{
    const {id:comunidad,key}=await redSocialCredenciales(invitacion);
    if(redSocialSala?.id===comunidad){ redSocialEstado(); return; }
    const T=await redCargarTrystero();
    const room=T.joinRoom({appId:'mar-de-vidrio-comunidades-v2'},comunidad);
    const [envMuro,recibir]=room.makeAction('muro');
    const [envPedir,alPedir]=room.makeAction('archivoReq');
    const [enviarArchivo,alArchivo]=room.makeAction('archivo');
    const [enviarAcuse,alAcuse]=room.makeAction('acuse');
    const enviarJSON=async (tipo,env,data,peer)=>env(await redSocialCifrar(key,tipo,redSocialUtf8.encode(JSON.stringify(data))),peer);
    const leerJSON=async (tipo,bytes)=>JSON.parse(new TextDecoder().decode(await redSocialDescifrar(key,tipo,bytes)));
    const sala={room,nombre,id:comunidad,invitacion,canal:'general',peers:new Set(),entregas:new Map(),esperas:new Map(),envioCola:Promise.resolve(),recibiendo:false,
      enviar:(posts,peer)=>enviarJSON('muro',envMuro,posts,peer),
      pedir:uid=>enviarJSON('pedido',envPedir,uid)};
    redSocialSalir();
    redSocialSala=sala;
    room.onPeerJoin(id=>{
      if(redSocialSala!==sala) return;
      sala.peers.add(id);
      redSocialEstado();
      const posts=redDatos().muro.filter(p=>p.comunidad===comunidad);
      (async()=>{for(const lote of redSocialBatchPosts(posts)){if(redSocialSala!==sala)break;await sala.enviar(lote,id)}})().catch(()=>{});
    });
    room.onPeerLeave(id=>{
      sala.peers.delete(id);
      if(redSocialSala===sala) redSocialEstado();
    });
    recibir(async (bytes,peer)=>{
      if(redSocialSala!==sala) return;
      let posts;
      try{ posts=await leerJSON('muro',bytes); }catch(_){ return; }
      if(redSocialSala!==sala || !Array.isArray(posts) || !posts.length) return;
      try{
        const resultado=await redSocialMezclar(comunidad,posts);
        if(redSocialSala!==sala) return;
        if(resultado.nuevas) redPinta();
        else resultado.aceptadas.forEach(redMostrarRespuestas);
        if(resultado.aceptadas.length && peer){
          const acuses=resultado.aceptadas.map(p=>[p.id,(p.respuestas || []).map(r=>r.id).filter(Boolean)]);
          await enviarJSON('acuse',enviarAcuse,acuses,peer).catch(()=>{});
        }
      }
      catch(e){ toast('No se guardaron las publicaciones: '+e.message,'err'); }
    });
    alAcuse(async (bytes,peer)=>{
      if(redSocialSala!==sala || !sala.peers.has(peer)) return;
      let acuses;
      try{ acuses=await leerJSON('acuse',bytes); }catch(_){return;}
      if(redSocialSala!==sala || !Array.isArray(acuses)) return;
      for(const dato of acuses){
        if(!Array.isArray(dato)) continue;
        const [id,respuestas]=dato;
        const entrega=sala.entregas.get(id);
        if(!entrega || entrega.confirmada || (entrega.operacion!==id && (!Array.isArray(respuestas) || !respuestas.includes(entrega.operacion)))) continue;
        redEstadoEnvio(sala,id,entrega.operacion,'Recibido y guardado por otro miembro');
        sala.entregas.get(id).confirmada=true;
      }
    });
    alPedir(async (bytes,id)=>{
      if(redSocialSala!==sala) return;
      let uid;
      try{ uid=await leerJSON('pedido',bytes); }catch(_){ return; }
      if(redSocialSala!==sala || typeof uid!=='string' || !RED_SOCIAL_ID.test(uid)) return;
      const tarea=async()=>{
        const post=redDatos().muro.find(p=>p.id===uid && p.comunidad===comunidad && p.creacion?.uid===uid);
        if(!post || redSocialSala!==sala)return;
        try{
          const file=await redAdjuntoGet(uid);
          if(redSocialSala===sala && redPiezaPublicable(file)){
            const block=redChatChunkBytes(),total=Math.max(1,Math.ceil(file.blob.size/block));
            for(let i=0;i<total;i++){
              if(redSocialSala!==sala)break;
              const buf=await file.blob.slice(i*block,Math.min(file.blob.size,(i+1)*block)).arrayBuffer();
              await enviarArchivo(await redSocialPacket(uid,i,total,file.blob.type,buf,key),id);
              if(typeof mdvSupervisorRelievePressure==='function')mdvSupervisorRelievePressure();
              await new Promise(r=>setTimeout(r,0));
            }
          }
        }catch(_){}
      };
      sala.envioCola=sala.envioCola.then(tarea,tarea);
      await sala.envioCola;
    });
    alArchivo(async bytes=>{
      if(redSocialSala!==sala) return;
      try{
        const paquete=await redSocialParsePacket(bytes);
        if(paquete.legacy){
          const datos=new Uint8Array(await redSocialDescifrar(key,'archivo',paquete.raw));
          const fin=datos.subarray(0,4096).indexOf(10);if(fin<0)return;
          const meta=JSON.parse(new TextDecoder().decode(datos.subarray(0,fin)));
          const espera=sala.esperas.get(meta.uid);if(!espera)return;
          const file={...espera.meta,blob:new Blob([datos.subarray(fin+1)],{type:meta.tipo})};
          if(!redPiezaPublicable(file))return;
          sala.esperas.delete(meta.uid);
          try{await redAdjuntoPutBlob(file)}catch(e){espera.reject(e);return}
          espera.resolve(file);return;
        }
        const m=paquete.meta;if(!m||!Number.isInteger(m.i)||!Number.isInteger(m.total)||m.total<1)return;
        const espera=sala.esperas.get(m.uid);if(!espera)return;
        const plano=await redSocialDescifrar(key,'archivo:'+m.uid+':'+m.i,paquete.raw);
        const fid='social:'+m.uid;await redChatChunkPut(fid,m.i,redChatBytesAB64(plano),'');
        espera.recibidos.add(m.i);espera.total=m.total;espera.mime=m.mime||espera.meta?.tipo||'application/octet-stream';
        redSocialEstado();
        if(espera.recibidos.size===espera.total){
          const blob=await redChatChunkAssemble(fid,espera.total,espera.mime),file={...espera.meta,blob};
          if(!redPiezaPublicable(file))throw new Error('Archivo recibido no válido');
          sala.esperas.delete(m.uid);await redAdjuntoPutBlob(file);espera.resolve(file);
        }
      }catch(e){
        // Un paquete roto no cancela otras transferencias activas. La espera concreta se conserva para reintento.
        try{if(typeof toast==='function')toast('Bloque de archivo no aplicado: '+(e.message||e),'err')}catch(_){}
      }
    });
    document.getElementById('redComunidadClave').value='';
    redSocialEstado();
    redPinta();
  }catch(e){ estado.textContent='No se pudo conectar: '+e.message; }
  finally{ redSocialEntrando=false; }
}

function redComunidadPortable(incluirSecreto=false){
  const sala=redSocialSala;if(!sala)throw Error('Entra en una comunidad primero.');
  const posts=redDatos().muro.filter(p=>p.comunidad===sala.id),canales=[...new Set(['general',sala.canal,...posts.map(p=>redNombreCanal(p.canal))])];
  const obra=p=>({id:p.id,tipo:p.creacion?.kind||'texto',titulo:p.creacion?.nombre||String(p.texto||'Publicación').slice(0,120),perfilId:p.perfilId||'',autor:p.autor||'',canal:redNombreCanal(p.canal),fecha:p.fecha||'',sourceRef:p.creacion?.originRef||{kind:'red-post',id:p.id,comunidad:sala.id},originMeta:{...(p.creacion?.originMeta||{})}});
  const obras=posts.filter(p=>p.creacion||p.texto).map(obra);
  const multimedia=obras.filter(x=>['video','audio','image'].includes(x.tipo));
  const d={schema:'mdv-comunidad-v2',version:2,id:sala.id,nombre:sala.nombre,canalActual:sala.canal,canales,publicaciones:posts.length,obras,multimedia,exportado:new Date().toISOString(),sourceRef:{kind:'comunidad',id:sala.id}};
  if(incluirSecreto)d.invitacion=sala.invitacion;
  return d;
}
function redComunidadImportarPortable(data){
  const d=typeof data==='string'?JSON.parse(data):data;if(!d||!['mdv-comunidad-v1','mdv-comunidad-v2'].includes(d.schema)||!d.id)throw Error('Comunidad portable no válida.');
  try{localStorage.setItem('mdv_red_comunidad_ref_'+d.id,JSON.stringify({...d,invitacion:undefined}))}catch(_){ }
  if(typeof abrirModuloSocial==='function')abrirModuloSocial('comunidades');
  const estado=document.getElementById('redComunidadEstado');if(estado)estado.textContent='Comunidad recuperada: '+(d.nombre||d.id)+' · '+Number(d.publicaciones||d.obras?.length||0)+' publicaciones referenciadas. Para reconectar P2P/E2E hace falta su invitación privada.';
  return d;
}
window.redComunidadImportarPortable=redComunidadImportarPortable;
async function redComunidadGaleria(){const d=redComunidadPortable(false);if(typeof galGuardar!=='function')throw Error('Galería no disponible.');return galGuardar({kind:'text',blob:new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre:nfSlug(d.nombre)+'.mdvcomunidad.json',prov:'Red · Comunidad',schema:d.schema,sourceRef:d.sourceRef,comunidadRef:d.id});}
async function redComunidadPC(){if(typeof wsHandle==='undefined'||!wsHandle||typeof wsRawWrite!=='function')throw Error('Abre «Archivos del PC» y elige una carpeta primero.');const d=redComunidadPortable(false),ruta='mdv_red/comunidades/'+nfSlug(d.nombre)+'.mdvcomunidad.json';await wsRawWrite(ruta,JSON.stringify(d,null,2));return ruta;}
async function redComunidadP2P(){const d=redComunidadPortable(false);if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nfSlug(d.nombre)+'.mdvcomunidad.json','application/json',{sourceRef:d.sourceRef});}
async function redPrivPortable(huella){
  const k=redPrivClaveLS(huella,redQuien()),lista=(JSON.parse(localStorage.getItem('mdv_red_priv_v1')||'{}')[k])||[];
  const yo=(await mdvIdentidad(redIdentidadQuien()).catch(()=>null))?.huella||redQuien();
  const participantes=[String(yo||''),String(huella||'')].filter(Boolean).sort();
  const id='chat:'+participantes.join(':');
  return {schema:'mdv-chat-privado-v2',version:2,id,huella,participantes,exportado:new Date().toISOString(),mensajes:lista.map(m=>({de:m.de||'',fecha:m.fecha||'',texto:m.texto||''})),sourceRef:{kind:'chat-privado',id,huella}};
}
function redPrivImportarPortable(data){
  const d=typeof data==='string'?JSON.parse(data):data;
  if(!d||!['mdv-chat-privado-v1','mdv-chat-privado-v2'].includes(d.schema)||!Array.isArray(d.mensajes))throw Error('Conversación privada portable no válida.');
  const huella=String(d.huella||d.sourceRef?.huella||'').trim();if(!huella)throw Error('La conversación no identifica al otro perfil.');
  const todo=JSON.parse(localStorage.getItem('mdv_red_priv_v1')||'{}'),k=redPrivClaveLS(huella,redQuien()),actual=Array.isArray(todo[k])?todo[k]:[];
  const firma=m=>[m.de||'',m.fecha||'',m.texto||''].join('\u241f'),vistas=new Set(actual.map(firma));
  for(const m of d.mensajes){const limpio={de:String(m.de||huella),fecha:String(m.fecha||''),texto:String(m.texto||'')};if(limpio.texto&&!vistas.has(firma(limpio))){actual.push(limpio);vistas.add(firma(limpio));}}
  todo[k]=actual;localStorage.setItem('mdv_red_priv_v1',JSON.stringify(todo));redPrivActual=huella;
  if(typeof abrirModuloSocial==='function')abrirModuloSocial('mensajes');setTimeout(()=>{try{redPrivPanel(huella)}catch(_){ }},0);return {huella,mensajes:actual.length};
}
window.redPrivImportarPortable=redPrivImportarPortable;
async function redPrivGaleria(huella){const d=await redPrivPortable(huella);if(typeof galGuardar!=='function')throw Error('Galería no disponible.');return galGuardar({kind:'text',blob:new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre:'chat-'+huella.slice(0,12)+'.mdvchat.json',prov:'Red · Chat privado',schema:d.schema,sourceRef:d.sourceRef});}
async function redPrivP2P(huella){const d=await redPrivPortable(huella);if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),'chat-'+huella.slice(0,12)+'.mdvchat.json','application/json',{sourceRef:d.sourceRef});}

function redSocialSalir(){
  const sala=redSocialSala;
  redSocialSala=null;
  if(!sala) return;
  if(sala.esperas){
    for(const espera of sala.esperas.values())espera.reject(new Error('Se cerró la comunidad'));
    sala.esperas.clear();
  }
  sala.room.leave();
}
function redSocialPedirArchivo(post){
  const sala=redSocialSala;
  if(!sala?.peers.size || post.comunidad!==sala.id) throw new Error('El archivo requiere un miembro conectado que conserve una copia.');
  if(sala.esperas.has(post.id))return sala.esperas.get(post.id).promise;
  let resolve,reject;const promise=new Promise((res,rej)=>{resolve=res;reject=rej});
  const espera={uid:post.id,meta:post.creacion,resolve,reject,promise,recibidos:new Set(),total:0};
  sala.esperas.set(post.id,espera);
  sala.pedir(post.id).catch(e=>{sala.esperas.delete(post.id);reject(e)});
  return promise;
}
function redNombreCanal(nombre){
  return typeof nombre==='string' ? nombre.normalize('NFC').trim().toLowerCase() || 'general' : 'general';
}
function redPintarCanales(obras){
  const sala=redSocialSala;
  document.getElementById('redCanalForm').hidden=!sala;
  const indicador=document.getElementById('redCanalActual');
  indicador.hidden=!sala;
  if(sala) document.getElementById('redCanalEtiqueta').textContent=sala.nombre+' / '+sala.canal+' · '+sala.peers.size+' otros miembros conectados';
  if(!sala) return;
  const select=document.getElementById('redCanalLista');
  const canales=new Set(['general',sala.canal,...obras.map(p=>redNombreCanal(p.canal))]);
  select.replaceChildren(...[...canales].map(n=>new Option(n,n)));
  select.value=sala.canal;
}
function abrirAutoresSociales(){
  abrirVentana('red');
  document.querySelector('#redBar [data-r="autores"]')?.click();
}
function renderRed(){
  const community = document.getElementById('corCommunity');
  if(!community) return;
  if(redInit) return;
  redInit = true;
  document.getElementById('redCambiarCanal').addEventListener('click',()=>{
    abrirModuloSocial('comunidades');
    document.getElementById('redCanalLista').focus();
  });
  document.getElementById('redCanalLista').addEventListener('change',e=>{
    if(!redSocialSala) return;
    redSocialSala.canal=redNombreCanal(e.target.value);
    redPinta();
  });
  document.getElementById('redCanalForm').addEventListener('submit',e=>{
    e.preventDefault();
    if(!redSocialSala) return;
    const nombre=document.getElementById('redCanalNombre');
    redSocialSala.canal=redNombreCanal(nombre.value);
    nombre.value='';
    document.querySelector('#redBar [data-r="muro"]').click();
    document.getElementById('redTxt').focus();
  });
  document.getElementById('redComunidadCrear').addEventListener('click', () => {
    const campo=document.getElementById('redComunidadClave');
    campo.value=redSocialHex(crypto.getRandomValues(new Uint8Array(32)));
    document.getElementById('redComunidadEstado').textContent='Invitación generada. Entra y cópiala para compartirla por un canal privado.';
  });
  document.getElementById('redComunidadCopiar').addEventListener('click',async () => {
    if(!redSocialSala) return;
    try{ await navigator.clipboard.writeText(redSocialSala.invitacion); toast('Invitación copiada'); }
    catch(_){ toast('El navegador bloqueó el portapapeles','err'); }
  });
  document.getElementById('redComunidadForm').addEventListener('submit', e => {
    e.preventDefault();
    redSocialEntrar(document.getElementById('redComunidadNombre').value,document.getElementById('redComunidadClave').value);
  });
  document.getElementById('redComunidadSalir').addEventListener('click', () => {
    redSocialSalir();
    redSocialEstado();
    redPinta();
  });
  document.getElementById('redComunidadGaleria')?.addEventListener('click',async()=>{try{await redComunidadGaleria();toast('Comunidad → Galería')}catch(e){toast(e.message,'err')}});
  document.getElementById('redComunidadPC')?.addEventListener('click',async()=>{try{const r=await redComunidadPC();toast('Comunidad → '+r)}catch(e){toast(e.message,'err')}});
  document.getElementById('redComunidadP2P')?.addEventListener('click',async()=>{try{await redComunidadP2P();toast('Comunidad → P2P')}catch(e){toast(e.message,'err')}});
  document.querySelectorAll('#redBar [data-modulo-social]').forEach(b=>b.addEventListener('click',()=>redAbrirModuloInterno(b.dataset.moduloSocial)));
  document.querySelectorAll('#redBar button[data-r]').forEach(b=>b.addEventListener('click',()=>redAbrirModuloInterno(b.dataset.r)));
  redPinta();
}

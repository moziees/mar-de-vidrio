/* Nexo · puente bidireccional entre Mar de Vidrio, P2P/E2E y redes exteriores.
   No sustituye Muro, Perfil, Mensajes, Galería ni P2P: conserva origen y referencia. */
(function(W){
 'use strict';
 const LS='mdv_nexo_v1';
 const HOME={instagram:'https://www.instagram.com/',tiktok:'https://www.tiktok.com/',youtube:'https://www.youtube.com/',discord:'https://discord.com/app'};
 function el(id){return document.getElementById(id)}
 function estado(msg,err=false){
   const a=el('nexoCompartirEstado'); if(a){a.textContent=String(msg||'');a.style.color=err?'var(--danger,#d55)':'var(--text-muted)'}
   try{if(typeof W.mdvNexoEstado==='function'&&W.mdvNexoEstado!==estado)W.mdvNexoEstado(msg)}catch(_){}
 }
 function urlValida(raw){const s=String(raw||'').trim();if(!s)return '';let u;try{u=new URL(s)}catch(_){throw Error('Enlace no válido.')}if(!/^https?:$/.test(u.protocol))throw Error('Nexo solo abre enlaces http/https.');return u.href}
 function redExterior(url){try{const h=new URL(url).hostname.toLowerCase();if(h.includes('youtube')||h==='youtu.be')return'youtube';if(h.includes('instagram'))return'instagram';if(h.includes('tiktok'))return'tiktok';if(h.includes('facebook')||h==='fb.watch')return'facebook';if(h.includes('linkedin'))return'linkedin';if(h.includes('twitter')||h==='x.com'||h.endsWith('.x.com'))return'x';if(h.includes('telegram')||h==='t.me')return'telegram';if(h.includes('discord'))return'discord';if(h.includes('whatsapp')||h==='wa.me')return'whatsapp';return h}catch(_){return'exterior'}}
 function id(){return W.crypto?.randomUUID?.()||('nexo-'+Date.now()+'-'+Math.random().toString(36).slice(2))}
 function current(extra={}){
   const texto=(el('nexoTexto')?.value||'').trim(),enlace=(el('nexoEnlace')?.value||'').trim();
   const link=enlace?urlValida(enlace):'';
   return Object.assign({formato:'mdv-nexo-2',version:2,id:id(),creado:new Date().toISOString(),texto,enlace:link,perfil:(typeof W.redQuien==='function'?W.redQuien():''),workspace:(W.wsName||''),sourceRef:W._mdvNexoSourceRef||null,origen:link?redExterior(link):'mar-de-vidrio'},extra||{});
 }
 function payload(d=current()){return [d.texto,d.enlace].filter(Boolean).join('\n')}
 function descargarBlob(blob,nombre){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 function download(){const data=current(),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});descargarBlob(blob,'nexo_'+Date.now()+'.mdvnexo.json');estado('Paquete Nexo exportado.')}
 function aplicar(d){
   if(!d||!['mdv-nexo-1','mdv-nexo-2'].includes(d.formato))throw Error('Paquete Nexo no reconocido.');
   if(el('nexoTexto'))el('nexoTexto').value=String(d.texto||''); if(el('nexoEnlace'))el('nexoEnlace').value=String(d.enlace||'');
   W._mdvNexoSourceRef=d.sourceRef||null;estado('Paquete Nexo cargado.');
 }
 async function importFile(file){if(!file)return;try{aplicar(JSON.parse(await file.text()))}catch(e){estado('No se pudo importar: '+e.message,true)}}
 function leer(){try{const x=JSON.parse(localStorage.getItem(LS)||'[]');return Array.isArray(x)?x:[]}catch(_){return[]}}
 function escribir(a){localStorage.setItem(LS,JSON.stringify(a));render()}
 function guardar(){
   const url=urlValida(el('nexoUrl')?.value||''),nota=(el('nexoNota')?.value||'').trim();
   const r={id:id(),formato:'mdv-nexo-ref-1',creado:new Date().toISOString(),url,nota,origen:redExterior(url),perfil:(typeof W.redQuien==='function'?W.redQuien():''),sourceRef:{kind:'external',url,provider:redExterior(url)}};
   const a=leer().filter(x=>x.url!==url);a.unshift(r);escribir(a.slice(0,500));estado('Referencia exterior guardada en Nexo.');return r;
 }
 function abrirUrl(raw){const u=urlValida(raw);const w=W.open(u,'_blank','noopener,noreferrer');if(w)try{w.opener=null}catch(_){}return u}
 function abrirPegado(){return abrirUrl(el('nexoUrl')?.value||'')}
 async function copiarTexto(text){const t=String(text||'');if(!t)throw Error('No hay nada que copiar.');if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(t);else{const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove()}estado('Copiado al portapapeles.');return t}
 function copiar(){return copiarTexto(payload())}
 function shareUrl(servicio,d){
   const txt=encodeURIComponent(d.texto||''),url=encodeURIComponent(d.enlace||''),amb=encodeURIComponent(payload(d));
   const map={
     x:'https://twitter.com/intent/tweet?text='+txt+(d.enlace?'&url='+url:''),
     facebook:'https://www.facebook.com/sharer/sharer.php?u='+url,
     linkedin:'https://www.linkedin.com/sharing/share-offsite/?url='+url,
     telegram:'https://t.me/share/url?url='+url+'&text='+txt,
     whatsapp:'https://wa.me/?text='+amb
   };
   return map[servicio]||HOME[servicio]||'';
 }
 async function compartir(servicio){
   const d=current();if(!payload(d))throw Error('Escribe texto o un enlace antes de compartir.');
   servicio=String(servicio||'').toLowerCase();
   if(['instagram','tiktok','youtube','discord'].includes(servicio)){await copiarTexto(payload(d));abrirUrl(HOME[servicio]);estado('Texto copiado · '+servicio+' abierto para que tú decidas qué publicar.');return}
   const u=shareUrl(servicio,d);if(!u)throw Error('Red exterior no reconocida.');abrirUrl(u);estado('Abierta '+servicio+' con el contenido preparado. Nada se publica automáticamente.');
 }
 async function compartirSistema(){const d=current();if(!payload(d))throw Error('Nexo está vacío.');if(navigator.share){await navigator.share({title:'Mar de Vidrio · Nexo',text:d.texto||'',url:d.enlace||undefined});estado('Compartido mediante el sistema.');return}await copiarTexto(payload(d));estado('Tu navegador no ofrece compartir del sistema; contenido copiado.')}
 function toChat(){const p=payload(),input=el('chatInput');if(!input||!p)throw Error('Chat no disponible o Nexo vacío.');input.value=(input.value?input.value+'\n\n':'')+'[Nexo]\n'+p;input.dispatchEvent(new Event('input',{bubbles:true}));input.focus();estado('Contenido pasado al chat activo.')}
 async function toRed(){const d=current(),p=payload(d);if(!p)throw Error('Nexo está vacío.');if(typeof W.redPublicar!=='function')throw Error('Redes no disponibles.');const extra={tema:d.enlace?'Nexo · enlace':'Nexo · texto',enlace:d.enlace||'',sourceRef:d.sourceRef||{kind:'nexo',id:d.id},externalOrigin:d.enlace?redExterior(d.enlace):'',comunidad:W.redSocialSala?.id||'',canal:W.redSocialSala?.canal||''};const post=await W.redPublicar(p,'muro',extra,crypto.randomUUID());W.redPinta?.();W.redSocialDifundir?.(post);W.abrirVentana?.('red');document.querySelector('#redBar [data-r="muro"]')?.click();estado('Enviado al Muro con tu perfil activo.');return post}
 async function toP2P(obj){const d=obj||current(),p=payload(d);if(!p&&!d.url)throw Error('Nexo está vacío.');if(typeof W.mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');const blob=new Blob([JSON.stringify(d,null,2)],{type:'application/json'});await W.mdvRedEnviarArchivoP2P(blob,'nexo_'+Date.now()+'.mdvnexo.json','application/json',{sourceRef:d.sourceRef||{kind:'nexo',id:d.id}});estado('Paquete enviado por el transporte P2P/E2E compartido.');return d}
 async function toGallery(obj){const d=obj||current();if(typeof W.galGuardar!=='function')throw Error('Galería no disponible.');const blob=new Blob([JSON.stringify(d,null,2)],{type:'application/json'});const r=await W.galGuardar({kind:'text',blob,nombre:'nexo_'+Date.now()+'.mdvnexo.json',prov:'Nexo',sourceRef:d.sourceRef||{kind:'nexo',id:d.id},schema:d.formato||'mdv-nexo-2'});estado('Guardado en Galería conservando procedencia.');return r}
 async function importarContenidoURL(raw){
   const url=urlValida(raw||el('nexoUrl')?.value||'');if(typeof W.galGuardar!=='function')throw Error('Galería no disponible.');
   if(typeof W.ensureNet==='function')await W.ensureNet('Nexo · importar contenido exterior');
   estado('Intentando importar el contenido exterior…');
   let r;try{r=await fetch(url,{mode:'cors',cache:'no-store',signal:AbortSignal.timeout?AbortSignal.timeout(20000):undefined})}catch(e){throw Error('La red exterior no permite importar el contenido directamente. Guarda la referencia en Nexo. '+e.message)}
   if(!r.ok)throw Error('La URL respondió HTTP '+r.status+'. Puedes conservarla como referencia.');
   const blob=await r.blob();if(!blob.size)throw Error('La URL no devolvió contenido.');
   const mime=(blob.type||r.headers.get('content-type')||'application/octet-stream').split(';')[0],kind=mime.startsWith('image/')?'image':mime.startsWith('video/')?'video':mime.startsWith('audio/')?'audio':mime==='application/pdf'?'pdf':'file';
   const u=new URL(url),base=decodeURIComponent(u.pathname.split('/').filter(Boolean).pop()||('externo-'+Date.now())),nombre=base.includes('.')?base:(base+'.'+(mime.split('/')[1]||'bin').replace(/[^a-z0-9.+-]/ig,''));
   const pieza=await W.galGuardar({kind,blob,nombre,prov:'Nexo · '+redExterior(url),sourceRef:{kind:'external',url,provider:redExterior(url)},externalUrl:url});estado('Contenido exterior importado a Galería con su procedencia.');return pieza
 }
 async function toPC(obj){const d=obj||current();if(typeof W.wsHandle==='undefined'||!W.wsHandle||typeof W.wsRawWrite!=='function')throw Error('Conecta «Archivos del PC» primero.');const name='mdv_nexo/nexo_'+Date.now()+'.json';await W.wsRawWrite(name,JSON.stringify(d,null,2));estado('Guardado en '+name+'.');return name}
 function desdeRed(){if(typeof W.redDatos!=='function')throw Error('Redes no disponibles.');const p=W.redDatos().muro?.[0];if(!p)throw Error('No hay publicaciones en el Muro.');if(el('nexoTexto'))el('nexoTexto').value=String(p.texto||'');if(el('nexoEnlace'))el('nexoEnlace').value=String(p.enlace||'');W._mdvNexoSourceRef={kind:'red',id:p.id||'',perfilId:p.perfilId||''};estado('Última publicación cargada en Nexo sin duplicarla.');return p}
 function usarRef(r){if(el('nexoTexto'))el('nexoTexto').value=r.nota||'';if(el('nexoEnlace'))el('nexoEnlace').value=r.url||'';W._mdvNexoSourceRef=r.sourceRef||{kind:'external',url:r.url};estado('Referencia exterior preparada para compartir o trabajar.')}
 function render(){
   const host=el('nexoLista');if(!host)return;host.replaceChildren();const a=leer();
   if(!a.length){const p=document.createElement('p');p.className='nexo-note';p.textContent='Todavía no hay referencias exteriores guardadas.';host.appendChild(p);return}
   for(const r of a){const card=document.createElement('div');card.className='red-post';const h=document.createElement('b');h.textContent=(r.origen||'exterior')+' · '+r.url;const n=document.createElement('div');n.className='red-sub';n.textContent=r.nota||'Sin nota';const bar=document.createElement('div');bar.className='nexo-btns';const b=(t,fn)=>{const x=document.createElement('button');x.type='button';x.className='nf-mini';x.textContent=t;x.onclick=()=>Promise.resolve(fn()).catch(e=>estado(e.message,true));return x};bar.append(b('Usar',()=>usarRef(r)),b('Abrir',()=>abrirUrl(r.url)),b('Galería',()=>toGallery(r)),b('P2P',()=>toP2P(Object.assign({formato:'mdv-nexo-2',texto:r.nota||'',enlace:r.url},r))),b('Eliminar',()=>(W.mdvBorrarSeguro?W.mdvBorrarSeguro({que:'la referencia de Nexo «'+(r.url||'')+'»',hace:'Se quita de tu lista de Nexo. El contenido exterior no se toca y lo que guardaste en Galería sigue allí.',hacer:()=>{escribir(leer().filter(x=>x.id!==r.id));estado('Referencia eliminada de Nexo.')}}):Promise.resolve(confirm('¿Estás seguro? Se quita la referencia de Nexo.')&&confirm('¿Realmente estás seguro?')&&(escribir(leer().filter(x=>x.id!==r.id)),estado('Referencia eliminada de Nexo.'))))));card.append(h,n,bar);host.appendChild(card)}
 }
 function mount(){
   render();
   const traer=el('nexoTraer');if(traer&&!el('nexoImportarContenido')){const fila=traer.querySelector('.nexo-btns');if(fila){const b=document.createElement('button');b.id='nexoImportarContenido';b.type='button';b.className='nexo-btn';b.textContent='⬇ Importar contenido';b.title='Intenta descargar una URL directa accesible y guardarla en Galería conservando su origen';b.onclick=()=>importarContenidoURL().catch(e=>estado(e.message,true));fila.appendChild(b)}}
   const host=el('nexoCompartir');if(!host||el('nexoPortable'))return;const box=document.createElement('div');box.id='nexoPortable';box.className='nexo-btns';box.style.marginTop='10px';
   const button=(txt,fn)=>{const b=document.createElement('button');b.className='nexo-btn';b.type='button';b.textContent=txt;b.onclick=()=>Promise.resolve(fn()).catch(e=>estado(e.message,true));return b};
   const imp=document.createElement('label');imp.className='nexo-btn';imp.textContent='Importar Nexo';imp.style.cursor='pointer';const file=document.createElement('input');file.type='file';file.accept='.json,.mdvnexo.json,application/json';file.hidden=true;file.onchange=()=>{importFile(file.files&&file.files[0]);file.value=''};imp.appendChild(file);
   box.append(button('🎮 Mundos (juegos)',()=>{if(typeof W.mdvAbrirMundos!=='function')throw Error('Mundos no está cargado.');W.mdvAbrirMundos();estado('Mundos abierto: tus juegos y piezas viven en tu carpeta «ver».')}),button('Exportar Nexo',download),imp,button('Compartir del sistema',compartirSistema),button('Enviar al chat',toChat),button('Enviar a Redes',toRed),button('Guardar en Galería',toGallery),button('Enviar P2P/E2E',toP2P),button('Guardar en PC/USB',toPC));host.appendChild(box)
 }
 W.mdvNexoCompartir=compartir;W.mdvNexoCopiar=copiar;W.mdvNexoGuardar=guardar;W.mdvNexoAbrirPegado=abrirPegado;W.mdvNexoDesdeRed=desdeRed;
 W.mdvNexoExportar=download;W.mdvNexoImportar=importFile;W.mdvNexoAlChat=toChat;W.mdvNexoARedes=toRed;W.mdvNexoAP2P=toP2P;W.mdvNexoAGaleria=toGallery;W.mdvNexoAPC=toPC;W.mdvNexoCompartirSistema=compartirSistema;W.mdvNexoRender=render;W.mdvNexoImportarContenidoURL=importarContenidoURL;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})(globalThis);

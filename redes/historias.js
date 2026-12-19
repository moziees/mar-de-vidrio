
/* ═══ HISTORIAS estilo IG · efímeras 24 h, visor con círculos ═══ */
const RED_HIST_LS = 'mdv_red_historias_v1';
function redHistLeer(){
  try{
    const ahora = Date.now();
    const lista = JSON.parse(localStorage.getItem(RED_HIST_LS) || '[]').filter(h => h.expira > ahora);
    localStorage.setItem(RED_HIST_LS, JSON.stringify(lista));
    return lista;
  }catch(_){ return []; }
}
function redHistGuardar(lista){ try{ localStorage.setItem(RED_HIST_LS, JSON.stringify(lista)); }catch(e){ if(typeof guardarColeccionLocal==='function')guardarColeccionLocal(RED_HIST_LS,lista,'historias'); } }
function redHistNueva(contenido, esImagen){
  const lista = redHistLeer();
  lista.push({ id: 'h' + Date.now().toString(36), texto: esImagen ? '' : String(contenido), img: esImagen ? contenido : '', fecha: new Date().toLocaleString(), expira: Date.now() + 24 * 3600 * 1000 });
  redHistGuardar(lista);
}
const FORJAS_VENTANAS={
  ...Object.fromEntries((globalThis.MDVMotorForjas?.specs||[]).map(spec=>[spec.slug,{titulo:spec.title,contenido:"motor-forja-"+spec.slug,montar:panel=>globalThis.MDVMotorForjas.mount(spec.slug,panel)}])),
  vjuegos:{titulo:"Forja de Videojuegos",contenido:"vgRaiz",montar:()=>initVg()},
  'narra':{titulo:'NarraForge',contenido:'nfRaiz'},
  'tiempo':{titulo:'TiempoForge',contenido:'tfRaiz'},
  'motor':{titulo:'MotorForge',contenido:'mfRaiz'},
  'oficio':{titulo:'OficioForge',contenido:'ofRaiz'},
  'mundo':{titulo:'MundoForge',contenido:'mdRaiz'},
  'ojos':{titulo:'Ojos',contenido:'ojosRaiz'},
  'git':{titulo:'GitForge',contenido:'fgRaiz'},
  'pixel':{titulo:'ArtForge',contenido:'pxRaiz'},
  'musica':{titulo:'Música',contenido:'mzRaiz'},
  'pixelforge':{titulo:'PixelForge',contenido:'pfRaiz',montar:panel=>pfMontar(panel)},
  'ultraforge':{titulo:'UltraForge',contenido:'ufRaiz',montar:panel=>ufMontar(panel)},
};
const MDV_MODULOS_SOCIALES={
  videos:{titulo:'Vídeos',contenido:'redVideos',montar:()=>redPintarVideos()},
  mensajes:{titulo:'Mensajes',contenido:'redP2P',montar:()=>renderRedP2P()},
  comunidades:{titulo:'Comunidades',contenido:'redComunidad',montar:()=>redPintarCanales(redObrasVisibles())},
  plaza:{titulo:'La Plaza',contenido:'redPlaza',montar:()=>window.mdvPlazaPintar?.()},
  foro:{titulo:'Foro',contenido:'redForo',montar:()=>redPinta()},
  perfil:{titulo:'Perfil social',contenido:'redPerfilSocial'},
  galeria:{titulo:'Galería Multimedia',montar:panel=>montarGaleriaVentana(panel,'galeria',['image','video','audio','text'])}
};

function mdvRedAbrirEscuela(modo){
  if(typeof abrirVentana==='function') abrirVentana('escuela');
  const destino=modo==='taller'?'taller':'cursos';
  requestAnimationFrame(()=>{
    const b=document.querySelector('#escBar [data-e="'+destino+'"]');
    if(b) b.click();
  });
}
window.mdvRedAbrirEscuela=mdvRedAbrirEscuela;

function redAbrirModuloInterno(nombre){
  const root=document.getElementById('sec-red');
  if(!root) return;
  const paneles={muro:'redMuroSlot',videos:'redVideos',mensajes:'redP2P',autores:'redAutores',perfil:'redPerfilSocial',comunidades:'redComunidad',plaza:'redPlaza',foro:'redForo',eventos:'redEventos',mercado:'redMercado',nexo:'nexoEnRed'};
  if(!Object.prototype.hasOwnProperty.call(paneles,nombre))return;
  if(root.hidden && typeof openPanel==='function') openPanel('red');
  for(const id of Object.values(paneles)){const el=document.getElementById(id);if(el)el.hidden=id!==paneles[nombre];}
  const muro=document.getElementById('redMuro');if(muro)muro.hidden=false;
  document.querySelectorAll('#redBar button').forEach(b=>{
    const active=b.dataset.moduloSocial===nombre || b.dataset.r===nombre || (nombre==='perfil'&&b.dataset.r==='autores');
    b.classList.toggle('on',active);
    if(b.dataset.moduloSocial||b.dataset.r)b.setAttribute('aria-pressed',String(active));
  });
  if(nombre==='videos') redPintarVideos?.();
  else if(nombre==='mensajes') renderRedP2P?.();
  else if(nombre==='comunidades') redPintarCanales?.(redObrasVisibles?.());
  else if(nombre==='plaza') window.mdvPlazaPintar?.();
  else if(nombre==='autores') {redPinta?.();redPintarAutores?.();}
  else if(nombre==='nexo') {window.mdvNexoRender?.();document.getElementById('nexoEnRed')?.scrollIntoView({behavior:'smooth',block:'start'});}
  else if(nombre!=='perfil') redPinta?.();
}

var mdvModulosAbiertos=new Map();
let mdvNivelModulo=5100;
function ocultarModuloSocial(nombre,contraer){
  const m=mdvModulosAbiertos.get(nombre);
  if(!m) return;
  if(nombre.startsWith('forja-pf-')&&typeof mdvForjaCasaPausar==='function')mdvForjaCasaPausar(nombre.slice(9));
  if(nombre==='forja-vjuegos'){document.getElementById('catFrame')?.contentWindow?.postMessage('aldea-pausar','*');const taller=document.getElementById('aldeaVista');if(taller&&!taller.hidden)taller.contentWindow?.postMessage('aldea-pausar','*');}
  m.ventana.hidden=true;
  if(nombre==='forja-vjuegos')vgParar();
  if(nombre==='forja-musica' && mzT!==null)mzPlayStop();
  if(nombre.startsWith('forja-')){
    const tab=document.querySelector(':is(#forjaBar,#motorForjaBar) [aria-controls="'+FORJAS_VENTANAS[nombre.slice(6)].contenido+'"]');
    if(tab){tab.classList.remove('on');tab.setAttribute('aria-pressed','false');}
  }
  m.restaurar.hidden=!contraer;
  m.ventana.querySelectorAll('audio,video').forEach(media=>media.pause());
  document.getElementById('mdvVentanasContraidas').hidden=![...mdvModulosAbiertos.values()].some(x=>!x.restaurar.hidden);
}
function montarIntercambioForja(panel, clave, titulo){
  const group=document.createElement('fieldset');group.className='mdv-recursos';
  const legend=document.createElement('legend');legend.textContent='Recursos compartidos';
  const picker=document.createElement('input');
  picker.type='file';picker.multiple=true;picker.hidden=true;
  picker.setAttribute('aria-label','Añadir archivos desde '+titulo);
  const anadir=document.createElement('button');anadir.type='button';anadir.className='mini-btn';anadir.textContent='Añadir archivos';
  anadir.onclick=()=>picker.click();
  const select=document.createElement('select');
  select.setAttribute('aria-label','Recursos de las Forjas');
  const refresh=document.createElement('button');
  refresh.type='button';refresh.className='mini-btn';refresh.textContent='Actualizar recursos';
  const download=document.createElement('button');
  download.type='button';download.className='mini-btn';download.textContent='Descargar recurso';
  const status=document.createElement('output');status.setAttribute('aria-live','polite');
  let listedRoot=null;
  let resources=new Map();
  async function load(){
    const root=wsHandle;
    listedRoot=root;
    resources=new Map();
    select.replaceChildren();
    if(!root || root.snapshot){status.textContent='Abre un proyecto con escritura en Archivos del PC.';return;}
    try{
      const dir=await root.getDirectoryHandle('recursos-forjas');
      const entries=[];
      for await(const [source,child] of dir.entries()){
        if(child.kind!=='directory')continue;
        for await(const [name,handle] of child.entries()){
          if(handle.kind==='file')entries.push([source+'/'+name,handle]);
        }
      }
      if(root!==wsHandle || root!==listedRoot)return;
      for(const [name,handle] of entries.sort(([a],[b])=>a.localeCompare(b))){
        resources.set(name,handle);select.add(new Option(name,name));
      }
      status.textContent=entries.length+' recursos en el proyecto.';
    }catch(e){
      if(root!==listedRoot)return;
      status.textContent=e.name==='NotFoundError'?'El proyecto todavía no tiene recursos compartidos.':e.message;
    }
  }
  refresh.onclick=load;
  picker.onchange=async()=>{
    const root=wsHandle;
    const files=Array.from(picker.files);
    picker.value='';
    if(!root || root.snapshot || wsMode==='read'){
      status.textContent='Abre un proyecto con permiso de escritura.';return;
    }
    picker.disabled=true;
    let saved=0;
    try{
      const dir=await root.getDirectoryHandle('recursos-forjas',{create:true});
      const folder=await dir.getDirectoryHandle(clave,{create:true});
      for(const file of files){
        if(root!==wsHandle)throw Error('Cambió el proyecto.');
        const target=await folder.getFileHandle(crypto.randomUUID()+'-'+file.name,{create:true});
        const writer=await target.createWritable();
        await file.stream().pipeTo(writer);
        saved++;
      }
      await load();
      status.textContent=saved+' recursos añadidos desde '+titulo+'.';
    }catch(e){status.textContent=saved+' recursos guardados. '+e.message;}
    finally{picker.disabled=false;}
  };
  download.onclick=async()=>{
    try{
      const file=resources.get(select.value);
      if(listedRoot!==wsHandle || !file)throw Error('Actualiza y selecciona un recurso del proyecto actual.');
      const blob=await file.getFile();
      if(listedRoot!==wsHandle)throw Error('Cambió el proyecto.');
      downloadBlob(blob,blob.name.replace(/^[0-9a-f-]{36}-/i,''));
    }catch(e){status.textContent=e.message;}
  };
  select.className='mini-btn';
  group.append(legend,anadir,picker,select,refresh,download,status);
  panel.appendChild(group);
  return load;
}
function abrirModuloSocial(nombre){
  /* Las forjas de la casa viven ya dentro de su forja nueva: misma ventana, pestaña «Herramientas de la casa». */
  const unida=nombre.startsWith('forja-')&&globalThis.MDV_FORJA_DE_CASA?.[nombre.slice(6)];
  if(unida&&typeof mdvAbrirForjaPC==='function'){mdvAbrirForjaPC(unida,{casa:true});return;}
  const galeriaFiltro={'galeria-imagenes':'image','galeria-videos':'video'}[nombre]||'';
  const interno=nombre==='nexo' || (Object.prototype.hasOwnProperty.call(MDV_MODULOS_SOCIALES,nombre) && nombre!=='galeria');
  if(interno){
    if(typeof openPanel==='function') openPanel('red');
    redAbrirModuloInterno(nombre);
    return;
  }
  if(galeriaFiltro)nombre='galeria';
  const forja=nombre.startsWith('forja-') && FORJAS_VENTANAS[nombre.slice(6)];
  const spec=forja || MDV_MODULOS_SOCIALES[nombre];
  if(!spec) return;
  if(forja){renderForjas();if(nombre==='forja-musica')initMz();}else if(!redInit)renderRed();
  let m=mdvModulosAbiertos.get(nombre);
  const subir=()=>{m.ventana.style.zIndex=String(++mdvNivelModulo);};
  if(!m){
    let base=document.getElementById('mdvVentanasContraidas');
    if(!base){
      base=document.createElement('nav');
      base.id='mdvVentanasContraidas';
      base.setAttribute('aria-label','Ventanas contraídas');
      base.hidden=true;
      document.body.appendChild(base);
    }
    const ventana=document.createElement('section');
    ventana.className='mdv-win normal mdv-modulo';
    ventana.setAttribute('aria-label',spec.titulo);
    ventana.hidden=true;
    const cabecera=document.createElement('header');
    cabecera.className='mdv-win-head';
    const titulo=document.createElement('b');
    titulo.textContent=spec.titulo;
    titulo.style.flex='1';
    const boton=(texto,etiqueta,accion)=>{
      const b=document.createElement('button');
      b.type='button'; b.className='mini-btn'; b.textContent=texto;
      const icono={'−':'min','□':'max','×':'close'}[texto];
      if(icono){b.className='icon-btn mdv-control';b.innerHTML=mdvIconosVentana[icono]}
      else b.insertAdjacentHTML('afterbegin',mdvIconosVentana.restore);
      b.title=etiqueta; b.setAttribute('aria-label',etiqueta);
      b.addEventListener('click',accion);
      return b;
    };
    const restaurar=boton(spec.titulo,'Restaurar '+spec.titulo,()=>abrirModuloSocial(nombre));
    restaurar.hidden=true;
    base.appendChild(restaurar);
    const ampliar=boton('□','Ampliar',()=>{
      const max=ventana.classList.toggle('max');
      ventana.classList.toggle('normal',!max);
      if(max){
        m.pos=[ventana.style.left,ventana.style.top,ventana.style.transform];
        ventana.style.left=ventana.style.top=ventana.style.transform='';
      }else [ventana.style.left,ventana.style.top,ventana.style.transform]=m.pos;
      ampliar.innerHTML=mdvIconosVentana[max?'restore':'max'];
      ampliar.title=max?'Volver a tamaño normal':'Ampliar';
      ampliar.setAttribute('aria-label',ampliar.title);
    });
    cabecera.append(titulo,boton('−','Contraer '+spec.titulo,()=>ocultarModuloSocial(nombre,true)),ampliar,
      boton('×','Cerrar '+spec.titulo,()=>ocultarModuloSocial(nombre,false)));
    const panel=document.createElement('div');
    panel.className='mdv-win-body';
    if(forja){
      panel.classList.add('forja-workspace');ventana.id=nombre;
      const proyecto=document.createElement('button');
      proyecto.type='button';proyecto.className='mini-btn';
      proyecto.textContent='Archivos del proyecto';
      proyecto.onclick=()=>{ocultarModuloSocial(nombre,false);openPanel('workspace');};
      const galeria=document.createElement('button');
      galeria.type='button';galeria.className='mini-btn';
      galeria.textContent='Galería Multimedia';
      galeria.onclick=()=>{ocultarModuloSocial(nombre,false);abrirModuloSocial('galeria');};
      const fila=document.createElement('div');fila.className='mdv-forja-fila';
      fila.append(proyecto,galeria);panel.append(fila);
    }
    const refrescarIntercambio=forja?montarIntercambioForja(panel,nombre.slice(6),spec.titulo):null;
    ventana.append(cabecera,panel);
    document.body.appendChild(ventana);
    m={ventana,panel,restaurar,montado:false,refrescarIntercambio};
    mdvModulosAbiertos.set(nombre,m);
    ventana.addEventListener('pointerdown',subir);
    ventana.addEventListener('focusin',subir);
    let arrastre=null;
    cabecera.addEventListener('pointerdown',e=>{
      if(e.button!==0 || e.target.closest('button') || ventana.classList.contains('max')) return;
      const rect=ventana.getBoundingClientRect();
      arrastre={id:e.pointerId,x:e.clientX-rect.left,y:e.clientY-rect.top};
      cabecera.setPointerCapture(e.pointerId);
    });
    cabecera.addEventListener('pointermove',e=>{
      if(arrastre?.id!==e.pointerId) return;
      ventana.style.transform='none';
      ventana.style.left=Math.max(0,Math.min(innerWidth-ventana.offsetWidth,e.clientX-arrastre.x))+'px';
      ventana.style.top=Math.max(0,Math.min(innerHeight-44,e.clientY-arrastre.y))+'px';
    });
    cabecera.addEventListener('lostpointercapture',()=>{arrastre=null;});
  }
  m.ventana.hidden=false;
  if(forja){
    for(const tab of document.querySelectorAll(':is(#forjaBar,#motorForjaBar) button[aria-controls]')){
      const actual=tab.getAttribute('aria-controls')===forja.contenido;
      tab.classList.toggle('on',actual);tab.setAttribute('aria-pressed',String(actual));
    }
  }
  m.restaurar.hidden=true;
  subir();
  document.getElementById('mdvVentanasContraidas').hidden=![...mdvModulosAbiertos.values()].some(x=>!x.restaurar.hidden);
  if(spec.contenido){
    const contenido=document.getElementById(spec.contenido);
    if(contenido.parentElement!==m.panel) m.panel.appendChild(contenido);
    contenido.hidden=false;
  }
  if(!m.montado){ spec.montar?.(m.panel); m.montado=true; }
  if(nombre==='galeria'&&m.setTipo)m.setTipo(galeriaFiltro);else m.refrescar?.();
  m.refrescarIntercambio?.();
  if(nombre==='mensajes' && !$('#redCentro').hidden) cerrarRedCentro();
}
const MDV_ESTILOS_IMAGEN=[
  ['Fotografía realista','photorealistic photography, natural lighting'],
  ['Retrato de estudio','studio portrait photography, soft lighting'],
  ['Cinematográfico','cinematic still, expressive lighting'],
  ['Documental','documentary photography, natural colors'],
  ['Editorial','editorial photography, carefully arranged composition'],
  ['Analógico','35mm film photography, subtle grain'],
  ['Blanco y negro','black and white, rich tonal contrast'],
  ['Acuarela','watercolor painting, transparent washes'],
  ['Óleo','oil painting, textured brushstrokes'],
  ['Acrílico','acrylic painting, saturated colors'],
  ['Pastel','soft pastel illustration, textured paper'],
  ['Tinta','ink drawing, expressive linework'],
  ['Lápiz','graphite pencil drawing, delicate shading'],
  ['Grabado','woodcut print, carved lines'],
  ['Cómic','comic illustration, bold outlines'],
  ['Anime','anime illustration, clean cel shading'],
  ['Libro ilustrado','picture book illustration'],
  ['Pixel art','pixel art, limited color palette'],
  ['Arte vectorial','flat vector illustration, clean shapes'],
  ['Isométrico','isometric illustration'],
  ['3D estilizado','stylized 3D render'],
  ['Arcilla','clay miniature, handmade texture'],
  ['Collage','paper collage, layered cutouts'],
  ['Vidriera','stained glass, colored panes and leadwork'],
  ['Surrealista','surrealist art, dreamlike composition'],
  ['Fantasía','fantasy concept art'],
  ['Ciencia ficción','science fiction concept art'],
  ['Retro futurista','retrofuturistic illustration'],
  ['Minimalista','minimal composition, generous negative space']
];
async function mdvImagenRaster(blob){
  if(mdvImageExt(blob)){
    const bitmap=await createImageBitmap(blob);
    bitmap.close();
    return blob;
  }
  if(blob.type!=='image/svg+xml' || !blob.size || blob.size>2*1024*1024) throw new Error('El proveedor no devolvió una imagen válida');
  const url=URL.createObjectURL(blob);
  try{
    const img=new Image();img.src=url;await img.decode();
    if(!img.naturalWidth || !img.naturalHeight) throw new Error('Imagen vectorial vacía');
    const escala=Math.min(1,1536/Math.max(img.naturalWidth,img.naturalHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(img.naturalWidth*escala));canvas.height=Math.max(1,Math.round(img.naturalHeight*escala));
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
    return await new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(new Error('No se pudo guardar como PNG')),'image/png'));
  }finally{URL.revokeObjectURL(url);}
}
function montarGeneradorGaleria(panel){
  const form=document.createElement('form');
  form.className='red-composer';
  form.style.flexBasis='100%';
  const etiqueta=document.createElement('label');
  etiqueta.textContent='Descripción de la imagen';
  const campo=document.createElement('textarea');
  campo.className='red-in';campo.rows=2;campo.required=true;
  etiqueta.appendChild(campo);
  const acciones=document.createElement('div');
  acciones.className='red-composer-actions';
  const agrupar=(texto,campo)=>{
    const label=document.createElement('label');label.append(texto,campo);return label;
  };
  const proveedorCampo=document.createElement('select');proveedorCampo.className='red-in';
  proveedorCampo.append(...MDV_IMAGEN_MOTORES.map(m=>new Option(m.nombre,m.id)));
  const inicial=mdvLeerAjustesImagen();
  proveedorCampo.value=inicial.proveedor;
  const direccion=document.createElement('input');direccion.className='red-in';direccion.size=22;
  direccion.setAttribute('aria-label','Dirección del motor en este equipo');
  direccion.value=inicial.url||mdvImagenMotor(inicial.proveedor).url;
  const modelo=document.createElement('select');modelo.className='red-in';
  const estilo=document.createElement('select');estilo.className='red-in';
  estilo.append(new Option('Según la descripción',''),...MDV_ESTILOS_IMAGEN.map(([nombre,prompt])=>new Option(nombre,prompt)));
  estilo.value=inicial.estilo;
  const resumen=document.createElement('span');resumen.className='hint';resumen.dataset.mdvAjustesImagen='1';
  const guardarAjustes=()=>{
    localStorage.setItem('mdv_ajustes_imagen_v1',JSON.stringify({
      proveedor:proveedorCampo.value,url:mdvUrlLocal(direccion.value)||mdvImagenMotor(proveedorCampo.value).url,modelo:modelo.value,estilo:estilo.value,
      nombreEstilo:MDV_ESTILOS_IMAGEN.find(x=>x[1]===estilo.value)?.[0] || ''
    }));
    mdvMostrarAjustesImagen();
  };
  modelo.addEventListener('change',guardarAjustes);
  estilo.addEventListener('change',guardarAjustes);
  direccion.addEventListener('change',()=>{ if(!mdvUrlLocal(direccion.value)) direccion.value=mdvImagenMotor(proveedorCampo.value).url; guardarAjustes(); cargarModelos(); });
  const catalogo=document.createElement('span');catalogo.setAttribute('role','status');
  let consulta=0;
  const cargarModelos=async()=>{
    const turno=++consulta;
    const proveedor=proveedorCampo.value;
    const guardado=mdvLeerAjustesImagen();
    const anterior=guardado.proveedor===proveedor ? guardado.modelo : '';
    direccion.hidden=proveedor==='casa';
    modelo.replaceChildren(new Option(proveedor==='casa'?'Pintor de la casa':'Modelo predeterminado',''));
    if(proveedor==='casa'){ modelo.disabled=true; catalogo.textContent='Pinta en tu equipo, sin red ni instalar nada. Para imágenes de IA, arranca un motor de imagen en tu PC.'; return; }
    modelo.disabled=false;
    catalogo.textContent='Buscando modelos en '+direccion.value+'…';
    try{
      const lista=await mdvImagenModelos(proveedor,direccion.value,AbortSignal.timeout(6000));
      if(turno!==consulta) return;
      modelo.append(...lista.map(([id,nombre])=>new Option(nombre===id?id:nombre+' · '+id,id)));
      if(lista.some(([id])=>id===anterior)) modelo.value=anterior;
      guardarAjustes();
      catalogo.textContent=lista.length?lista.length+' modelos en tu PC.':'El motor responde pero no tiene modelos instalados.';
    }catch(_){
      if(turno===consulta) catalogo.textContent='No responde en '+direccion.value+'. '+(mdvImagenMotor(proveedor).ayuda||'');
    }
  };
  proveedorCampo.addEventListener('change',()=>{direccion.value=mdvImagenMotor(proveedorCampo.value).url;modelo.value='';guardarAjustes();cargarModelos();});
  const actualizar=document.createElement('button');actualizar.type='button';actualizar.className='mini-btn';actualizar.textContent='Buscar modelos';
  actualizar.addEventListener('click',cargarModelos);
  const generar=document.createElement('button');
  generar.type='submit';generar.className='mini-btn';generar.textContent='Generar imagen';
  const cancelar=document.createElement('button');
  cancelar.type='button';cancelar.className='mini-btn';cancelar.textContent='Cancelar';cancelar.hidden=true;
  const estado=document.createElement('p');
  estado.className='hint';estado.setAttribute('role','status');
  let control=null;
  cancelar.addEventListener('click',()=>control?.abort());
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const descripcion=campo.value.trim();
    if(!descripcion || control) return;
    guardarAjustes();
    const ajustes=mdvLeerAjustesImagen();
    const nombre=mdvImagenMotor(ajustes.proveedor).nombre;
    const prompt=estilo.value ? descripcion+'\nEstilo visual: '+estilo.value : descripcion;
    control=new AbortController();
    generar.disabled=true;cancelar.hidden=false;
    estado.textContent='Generando con '+nombre+'…';
    try{
      const signal=control.signal;
      let blob=await mdvPedirImagenDesdeAjustes(prompt,ajustes,'',signal);
      if(!blob.size) throw new Error('El motor no devolvió una imagen válida');
      blob=await mdvImagenRaster(blob);
      const ext=mdvImageExt(blob);
      signal.throwIfAborted();
      const pieza=await galGuardar({kind:'image',blob,nombre:(mdvSlug(descripcion)||'imagen')+'-'+Date.now()+'.'+ext,prov:nombre+(ajustes.modelo?' · '+ajustes.modelo:'')});
      estado.textContent=pieza.temporal?'Imagen temporal. Descárgala antes de cerrar.':'Imagen guardada en esta galería.';
    }catch(e){
      estado.textContent=control.signal.aborted?'Generación cancelada.':'No se pudo generar: '+e.message;
    }finally{control=null;generar.disabled=false;cancelar.hidden=true;}
  });
  acciones.append(generar,cancelar);
  const opciones=document.createElement('div');opciones.className='red-composer-options';
  opciones.append(agrupar('Motor ',proveedorCampo),direccion,agrupar('Modelo ',modelo),agrupar('Estilo ',estilo),actualizar,catalogo);
  form.append(etiqueta,opciones,acciones,resumen,estado);
  panel.appendChild(form);
  mdvMostrarAjustesImagen();
  cargarModelos();
}

async function mdvGaleriaAbrirOrigen(p){
  const kind=p?.sourceRef?.kind||'';
  if(!kind)throw Error('Este recurso no conserva un origen reabrible.');
  if(kind==='mundo'){
    const d=JSON.parse(await p.blob.text());abrirModuloSocial('forja-mundo');setTimeout(()=>window.mdImportarObjeto?.(d),0);return;
  }
  if(kind==='motorforge'){
    const b=p.motorBrief||{};const d={schema:'mdv-motorforge-v1',id:p.motorRef||p.sourceRef.id,tema:b.tema||p.nombre,publico:b.publico||'',pasos:b.pasos||[],creado:b.creado||'',html:await p.blob.text()};abrirModuloSocial('forja-motor');setTimeout(()=>window.mfImportarPortable?.(d),0);return;
  }
  if(kind==='oficio'){
    const d=JSON.parse(await p.blob.text());abrirModuloSocial('forja-oficio');setTimeout(()=>window.ofImportarPortable?.(d),0);return;
  }
  if(kind==='tiempoforge'){
    const d=JSON.parse(await p.blob.text());abrirModuloSocial('forja-tiempo');setTimeout(()=>window.tfImportarPortable?.(d),0);return;
  }
  if(kind==='ojos'){
    const d=JSON.parse(await p.blob.text());abrirModuloSocial('forja-ojos');setTimeout(()=>window.ojImportarAnalisis?.(d),0);return;
  }
  if(kind==='videojuego'){
    const d=JSON.parse(await p.blob.text());abrirModuloSocial('forja-vjuegos');setTimeout(()=>window.vgImportarProyectoPortable?.(d),0);return;
  }
  if(kind==='curso'){
    const d=JSON.parse(await p.blob.text());if(typeof abrirVentana==='function')abrirVentana('escuela');setTimeout(()=>window.esImportarCurso?.(d),0);return;
  }
  if(kind==='taller'){
    const d=JSON.parse(await p.blob.text());if(typeof abrirVentana==='function')abrirVentana('escuela');setTimeout(()=>window.esImportarTaller?.(d),0);return;
  }
  if(kind==='oficio-vivo'){
    const d=JSON.parse(await p.blob.text());window.mdvTradeImportar?.(d);if(typeof abrirVentana==='function')abrirVentana('trabajo');return;
  }
  if(kind==='chat-privado'){
    const d=JSON.parse(await p.blob.text());window.redPrivImportarPortable?.(d);return;
  }
  if(kind==='video-listas'){
    const d=JSON.parse(await p.blob.text());if(typeof window.redListasVideoImportar!=='function')throw Error('La vista de Vídeos no está disponible.');window.redListasVideoImportar(d);if(typeof abrirModuloSocial==='function')abrirModuloSocial('videos');setTimeout(()=>window.redPintarVideos?.(),0);return;
  }
  if(kind==='video-canal'){
    if(typeof window.redAbrirCanalRef!=='function')throw Error('La vista de canales no está disponible.');window.redAbrirCanalRef(p.sourceRef);return;
  }
  if(kind==='perfil-social'){
    if(typeof window.redAbrirPerfilRef!=='function')throw Error('La vista de perfiles no está disponible.');window.redAbrirPerfilRef(p.sourceRef);return;
  }
  if(kind==='comunidad'){
    if(!p.blob)throw Error('La ficha de comunidad no está disponible.');const d=JSON.parse(await p.blob.text());if(typeof window.redComunidadImportarPortable!=='function')throw Error('La vista de Comunidades no está disponible.');window.redComunidadImportarPortable(d);return;
  }
  if(kind==='montaje'){
    if(p.revisionMontaje&&typeof window.abrirRevisionMontaje==='function'){if(typeof openPanel==='function')openPanel('estudio');await window.abrirRevisionMontaje(p.revisionMontaje);return;}
    if(p.kind==='video'&&p.blob){const pieza=p.uid?p:await galGuardar({kind:'video',blob:p.blob,nombre:p.nombre||'video',prov:p.prov||'Vídeo recuperado',schema:p.schema||'mdv-video-obra-v1',sourceRef:p.sourceRef,montajeRef:p.montajeRef||p.sourceRef?.id||''});if(typeof openPanel==='function')openPanel('estudio');setTimeout(()=>window.montarDesdeGaleria?.(pieza.uid),0);return;}
    throw Error('El proyecto de montaje no está disponible en este navegador; conserva el vídeo pero falta su edición local.');
  }
  if(kind==='narraforge'||p.narrativaId){const texto=await p.blob.text();abrirModuloSocial('forja-narra');setTimeout(()=>window.nfImportarTexto?.(texto,p.nombre),0);return;}
  throw Error('Origen '+kind+' todavía no tiene editor asociado.');
}
function mdvGaleriaOrigenReabrible(p){return ['mundo','motorforge','oficio','tiempoforge','ojos','videojuego','curso','taller','oficio-vivo','chat-privado','video-listas','video-canal','perfil-social','comunidad','montaje','narraforge'].includes(p?.sourceRef?.kind)||!!p?.narrativaId}
window.mdvAbrirSourceRef=async function(ref,blob,meta={}){if(!ref?.kind)throw Error('Referencia de origen inválida.');return mdvGaleriaAbrirOrigen({sourceRef:ref,blob,nombre:meta.nombre||'recurso',kind:meta.kind||'file',prov:meta.prov||'',schema:meta.schema||'',narrativaId:meta.narrativaId||'',mundoRef:meta.mundoRef||'',motorRef:meta.motorRef||'',motorBrief:meta.motorBrief||null,oficioRef:meta.oficioRef||'',montajeRef:meta.montajeRef||'',proyectoNombre:meta.proyectoNombre||'',revisionMontaje:meta.revisionMontaje||'',sourceRefs:meta.sourceRefs||[]})};

function montarGaleriaVentana(panel,nombreModulo,formatos){
  const filtros=document.createElement('div');
  filtros.className='red-sub';
  const busqueda=document.createElement('input');
  busqueda.type='search'; busqueda.placeholder='Buscar en la galería';
  busqueda.setAttribute('aria-label','Buscar en la galería'); busqueda.className='red-in';
  const tipo=document.createElement('select');
  tipo.className='red-in'; tipo.setAttribute('aria-label','Tipo de archivo');
  const tipos={image:'Imágenes',video:'Vídeos',audio:'Audio',text:'Textos'};
  if(formatos.length>1) tipo.appendChild(new Option('Todo',''));
  for(const id of formatos) tipo.appendChild(new Option(tipos[id],id));
  const etiqueta=document.createElement('label');
  etiqueta.textContent='Importar archivos ';
  const importar=document.createElement('input');
  importar.type='file'; importar.multiple=true;
  importar.accept=formatos.map(k=>k==='text'?'text/plain,.txt,.md':k+'/*').join(',');
  etiqueta.appendChild(importar);
  const piezas=document.createElement('div');
  piezas.className='mdv-galeria-piezas';
  const vista=document.createElement('article');
  vista.className='mdv-galeria-vista';
  vista.hidden=true;
  const pintar=()=>{
    const q=redNormalizaBusqueda(busqueda.value);
    const datos=galeriaItems.filter(p=>formatos.includes(p.kind) && (!tipo.value || p.kind===tipo.value) && redNormalizaBusqueda(p.nombre).includes(q));
    piezas.replaceChildren(...datos.map(p=>{
      const ficha=document.createElement('button');
      ficha.type='button'; ficha.className='mdv-galeria-pieza';
      const nombre=document.createElement('strong');
      nombre.textContent=p.nombre || 'Sin nombre';
      const detalle=document.createElement('small');
      detalle.textContent=galTamano(p.blob)+(p.temporal?' · temporal':'');
      /* Miniatura: se ve qué es cada imagen o vídeo sin abrirlo (al pulsar se abre como siempre). */
      const fuente=p.url||(p.blob instanceof Blob?(p.url=URL.createObjectURL(p.blob)):'');
      if(fuente&&(p.kind==='image'||p.kind==='video')){
        const mini=document.createElement(p.kind==='image'?'img':'video');
        mini.src=fuente; mini.className='mdv-galeria-mini';
        if(p.kind==='image'){mini.alt=p.nombre||'Imagen';mini.loading='lazy';}
        else{mini.muted=true;mini.preload='metadata';mini.setAttribute('aria-label',p.nombre||'Vídeo');}
        mini.style.cssText='width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;background:var(--bg-hover)';
        ficha.append(mini);
      }
      ficha.append(nombre,detalle);
      ficha.addEventListener('click',async()=>{
        vista.hidden=false;
        piezas.hidden=true;
        filtros.hidden=true;
        vista.replaceChildren();
        const volver=document.createElement('button');
        volver.type='button';volver.className='mini-btn';volver.textContent='Volver a la galería';
        volver.addEventListener('click',()=>{
          vista.hidden=true;vista.replaceChildren();piezas.hidden=false;filtros.hidden=false;ficha.focus();
        });
        const titulo=document.createElement('h3');
        titulo.textContent=nombre.textContent;
        const descargar=document.createElement('button');
        descargar.type='button';descargar.className='mini-btn';descargar.textContent='Descargar';
        descargar.addEventListener('click',()=>galDescargar(p));
        vista.append(volver,titulo,descargar);
        if(mdvGaleriaOrigenReabrible(p))vista.append(redBotonVideo('Abrir origen',()=>mdvGaleriaAbrirOrigen(p).catch(e=>toast(e.message,'err'))));
        vista.append(redBotonVideo('Guardar en PC/USB',()=>galAlPC(p)));
        if(typeof mdvRedEnviarArchivoP2P==='function')vista.append(redBotonVideo('Enviar P2P/E2E',()=>mdvRedEnviarArchivoP2P(p.blob,p.nombre||('pieza-'+p.uid),p.blob?.type||'application/octet-stream',{sourceRef:p.sourceRef||{kind:'gallery',uid:p.uid}})));
        if(['image','audio','video'].includes(p.kind)){
          vista.append(redBotonVideo(p.kind==='audio'?'Añadir pista al compositor':'Añadir al compositor',()=>montarDesdeGaleria(p.uid)));
        }
        if(p.kind==='text' && (p.narrativaId||p.sourceRef?.kind==='narraforge')){
          vista.append(redBotonVideo('Abrir en NarraForge',async()=>{try{const texto=await p.blob.text();abrirModuloSocial('forja-narra');setTimeout(()=>window.nfImportarTexto?.(texto,p.nombre),0)}catch(e){toast(e.message,'err')}}));
        }
        if(p.kind==='video' && redPiezaPublicable(p)){
          vista.append(redBotonVideo('Preparar publicación de vídeo',()=>{
            abrirModuloSocial('videos');
            redFormularioSubidaVideo(document.getElementById('redVideos'),p.uid);
          }));
          if(p.revisionMontaje)vista.append(redBotonVideo('Abrir edición del vídeo',()=>abrirRevisionMontaje(p.revisionMontaje)));
        }else if(redPiezaPublicable(p)){
          vista.append(redBotonVideo('Preparar publicación',()=>redAbrirConPieza(p.uid)));
        }
        const contenido=document.createElement(({image:'img',audio:'audio',video:'video'})[p.kind] || 'pre');
        vista.appendChild(contenido);
        if(p.kind==='image'){ contenido.src=p.url;contenido.alt=titulo.textContent; }
        else if(p.kind==='audio' || p.kind==='video'){ contenido.src=p.url;contenido.controls=true;contenido.preload='metadata'; }
        else try{contenido.textContent=await p.blob.slice(0,250000).text();}
        catch(_){contenido.textContent='No se pudo leer el texto.';}
        volver.focus();
      });
      return ficha;
    }));
    if(!datos.length) piezas.textContent='No hay archivos que coincidan.';
  };
  importar.addEventListener('change',async()=>{
    importar.disabled=true;
    try{
      for(const blob of importar.files){
        const kind=blob.type.startsWith('text/') || /\.(txt|md)$/i.test(blob.name) ? 'text' : blob.type.split('/')[0];
        if(blob.size && formatos.includes(kind)) await galGuardar({kind,blob,nombre:blob.name,prov:'Archivo importado'});
        else toast('El archivo no corresponde a esta galería: '+blob.name,'err');
      }
      pintar();
    }catch(e){toast('No se pudo importar: '+e.message,'err');}
    finally{importar.value='';importar.disabled=false;}
  });
  busqueda.addEventListener('input',pintar);
  tipo.addEventListener('change',pintar);
  filtros.appendChild(busqueda);
  if(formatos.length>1) filtros.appendChild(tipo);
  filtros.appendChild(etiqueta);
  if(formatos[0]==='image') montarGeneradorGaleria(filtros);
  panel.append(filtros,piezas,vista);
  const modulo=mdvModulosAbiertos.get(nombreModulo);modulo.refrescar=pintar;modulo.setTipo=v=>{if([...tipo.options].some(o=>o.value===v))tipo.value=v||'';else tipo.value='';pintar()};
  pintar();
}
function redHistPinta(){
  const caja = document.getElementById('redHistorias'); if(!caja) return;
  const lista = redHistLeer();
  caja.innerHTML = '';
  const subida = document.createElement('div');
  subida.style.cssText = 'width:56px;height:56px;border-radius:50%;border:2px dashed var(--accent);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:20px;color:var(--accent);flex-shrink:0';
  subida.textContent = '＋'; subida.title = 'Añadir historia de imagen (dura 24 h)';
  subida.addEventListener('click', () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = async () => {
      const f = inp.files[0]; if(!f) return;
      if(f.size > 900 * 1024){ toast('Historia de imagen: máx ~900 KB (reduce antes)', 'err'); return; }
      const b64 = await redB64deBlob(f);
      redHistNueva(b64, true); redHistPinta(); toast('Historia publicada (24 h)');
    };
    inp.click();
  });
  caja.appendChild(subida);
  lista.forEach(h => {
    const anillo = document.createElement('div');
    anillo.style.cssText = 'width:56px;height:56px;border-radius:50%;border:3px solid var(--accent);display:flex;align-items:center;justify-content:center;cursor:pointer;overflow:hidden;flex-shrink:0;font-size:10px;color:var(--accent);padding:2px;text-align:center';
    if(h.img){ const im = document.createElement('img'); im.src = h.img; im.style.cssText = 'width:100%;height:100%;object-fit:cover'; anillo.appendChild(im); }
    else anillo.textContent = String(h.texto).slice(0, 14) + '…';
    anillo.title = 'Historia de ' + h.fecha + ' (24 h)';
    anillo.addEventListener('click', () => redHistVer(h));
    caja.appendChild(anillo);
  });
  if(!lista.length) caja.insertAdjacentHTML('beforeend', '<span style="font-size:11px;color:var(--text-muted);align-self:center">Tus historias duran 24 h y desaparecen solas</span>');
  const botonTexto = document.createElement('button');
  botonTexto.type='button';
  botonTexto.className='mini-btn';
  botonTexto.textContent='Historia de texto';
  botonTexto.addEventListener('click', () => {
    const visor=redHistAbrir();
    if(!visor) return;
    const form=document.createElement('form');
    form.className='red-composer';
    const campo=document.createElement('textarea');
    campo.className='red-in';
    campo.setAttribute('aria-label','Texto de la historia');
    campo.required=true;
    const publicar=document.createElement('button');
    publicar.type='submit';
    publicar.className='mini-btn';
    publicar.textContent='Publicar historia local';
    form.append(campo,publicar);
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const texto=campo.value.trim();
      if(!texto) return;
      redHistNueva(texto,false);
      visor.hidden=true;
      visor.replaceChildren();
      redHistPinta();
    });
    visor.appendChild(form);
    campo.focus();
  });
  caja.appendChild(botonTexto);
}
function redHistAbrir(){
  const visor=document.getElementById('redHistVisor');
  if(!visor) return null;
  const cerrar=document.createElement('button');
  cerrar.type='button';
  cerrar.className='mini-btn';
  cerrar.textContent='Cerrar historia';
  cerrar.addEventListener('click',()=>{
    visor.hidden=true;
    visor.replaceChildren();
  });
  visor.replaceChildren(cerrar);
  visor.hidden=false;
  return visor;
}
function redHistVer(h){
  const visor=redHistAbrir();
  if(!visor) return;
  const contenido=document.createElement(h.img?'img':'p');
  if(h.img){
    contenido.src=h.img;
    contenido.alt='Historia de imagen';
    contenido.style.cssText='max-width:100%;max-height:55vh;object-fit:contain';
  }else{
    contenido.textContent=String(h.texto || '');
    contenido.style.whiteSpace='pre-wrap';
  }
  const fecha=document.createElement('small');
  fecha.textContent='Historia local · '+h.fecha;
  visor.append(contenido,fecha);
  visor.scrollIntoView({block:'nearest'});
}


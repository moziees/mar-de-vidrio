/* Mar de Vidrio · Bloque 7 · Contrato Forja Oro
   Registro común, invocación por capacidades y evidencia verificable.
   No sustituye las Forjas existentes: las describe y las vuelve interoperables. */
(function(g){
  'use strict';
  const REG = new Map();
  const VERSION = 1;
  const now = ()=>Date.now();
  const norm = s=>String(s||'').trim();
  const arr = x=>Array.isArray(x)?x:(x==null?[]:[x]);
  const uniq = a=>[...new Set(arr(a).filter(Boolean).map(String))];
  const fn = name=>{let v=g;for(const part of String(name||'').split('.').filter(Boolean)){v=v?.[part]}return typeof v==='function'?v:null};

  function normalizeCapability(c, owner){
    if(typeof c==='string') c={id:c,label:c};
    if(!c||!c.id) throw Error('Capacidad de Forja sin id');
    return {
      id:String(c.id), label:String(c.label||c.name||c.id), owner,
      tags:uniq(c.tags||[]), inputs:arr(c.inputs||[]), outputs:arr(c.outputs||[]),
      cost:String(c.cost||'adaptive'), async:c.async!==false,
      handler:c.handler?String(c.handler):'', verifier:c.verifier?String(c.verifier):'',
      pure:!!c.pure, worker:!!c.worker, meta:c.meta||{}
    };
  }
  function normalizeManifest(m){
    if(!m||!m.id||!m.name) throw Error('Manifiesto Forja Oro inválido');
    const id=String(m.id);
    return {
      schema:'mdv.forja.oro/'+VERSION, id, name:String(m.name), version:String(m.version||'1.0.0'),
      file:String(m.file||''), description:String(m.description||''),
      offline:m.offline!==false, compatible:m.compatible!==false,
      capabilities:arr(m.capabilities).map(c=>normalizeCapability(c,id)),
      verify:m.verify?String(m.verify):'', meta:m.meta||{}
    };
  }
  function register(m){
    const x=normalizeManifest(m); REG.set(x.id,x); syncCapabilityEngine(x); return x;
  }
  function unregister(id){return REG.delete(String(id))}
  function list(){return [...REG.values()].map(x=>({...x,capabilities:x.capabilities.map(c=>({...c}))}))}
  function get(id){return REG.get(String(id))||null}
  function capability(id){
    id=String(id); for(const m of REG.values()){const c=m.capabilities.find(x=>x.id===id);if(c)return {manifest:m,capability:c}}
    return null;
  }
  function find(query){
    const q=String(query||'').toLowerCase();
    return list().flatMap(m=>m.capabilities.map(c=>({manifest:m,capability:c}))).filter(x=>{
      const hay=[x.capability.id,x.capability.label,...x.capability.tags,x.manifest.name].join(' ').toLowerCase();
      return !q||hay.includes(q);
    });
  }
  function available(c){
    if(c.id==='terminal.ejecutar'&&!g.mdvTerminal?.puedeEjecutar?.())return false;
    return !c.handler || !!fn(c.handler);
  }
  // evidence: solo registra si existe el sistema de capability, sin bloquear nada
  async function evidence(capId,result){
    try{if(typeof g.mdvCapabilityRecord==='function') g.mdvCapabilityRecord('forja.'+capId,{ok:result.ok!==false,ms:result.ms||0});}catch(_){}
    return result;
  }
  // Adaptadores JSON: no pasar el contexto como segundo argumento de funciones
  // que esperan datos posicionales. Las APIs históricas conservan su entrada.
  const directSpecs={
    'ultraforge.crear': ['idea'],
    'narrativa.generar': ['brief'],
    'narrativa.pulir': ['texto'],
    'musica.generar': ['largo','estilo'],
    'videojuegos.validar': ['spec'],
    'videojuegos.fisica.aabb': ['a','b'],
    'videojuegos.ia.astar': ['grid','start','goal'],
    'videojuegos.pack.html': ['spec'],
    'pixel.normalmap': ['height','width','heightPixels','strength?'],
    'pixel.atlas': ['frames','options?'],
    'audio.mix': ['tracks','length?'],
    'audio.wav': ['samples','sampleRate?','channels?'],
    'ocr.validar': ['text'],
    'ocr.tabla': ['text'],
    'narrativa.grafo': ['graph'],
    'escuela.evaluar': ['questions','answers'],
    'motor.webapp': ['tema','publico','pasos'],
    'voz.narrar': ['texto','voz?'],
    'animacion.crear': ['idea','frases?'],
    'plaza.grupos': [],
    'plaza.charla.leer': ['ultimos?'],
    'plaza.charla.enviar': ['texto'],
    'plaza.pizarra.leer': [],
    'plaza.pizarra.nota': ['texto','color?'],
    'plaza.archivos.listar': [],
    'terminal.ejecutar': ['cmd'],
    'terminal.estado': [],
    'galeria.alpc': ['uid','ruta?'],
    'memoria.actualizar': [],
    'memoria.compactar': [],
    'memoria.guardar': ['texto','titulo?'],
    'memoria.buscar': ['consulta'],
    'biblioteca.buscar': ['consulta','n?'],
    'biblioteca.estado': [],
    'biblioteca.construir': []
  };
  // positional: mapea args por nombre si vienen como objeto, sin bloquear
  function positional(id,input,context,direct=false){
    const spec=directSpecs[id];
    if(!spec)return [input,context||{}];
    const named=input&&typeof input==='object'&&!Array.isArray(input)&&spec.some(k=>Object.prototype.hasOwnProperty.call(input,k.replace(/\?$/,'')));
    if(!named){
      if(!direct&&context!==undefined)return [input,context||{}];
      if(Array.isArray(input)&&spec.length>1&&id==='videojuegos.fisica.aabb')return input;
      return [input];
    }
    const args=spec.map(k=>input[k.replace(/\?$/,'')]);
    if(id==='videojuegos.ia.astar'){
      const [grid,start,goal]=args;
      if(!Array.isArray(grid)||!start||!goal)throw Error('A* necesita grid, start y goal');
      const ok=n=>n&&Number.isInteger(n.x)&&Number.isInteger(n.y)&&n.x>=0&&n.y>=0&&Array.isArray(grid[n.y])&&n.x<grid[n.y].length;
      if(!ok(start)||!ok(goal))throw Error('A* start/goal fuera de la cuadrícula');
      return [start,goal,n=>g.MDVGameAI.gridNeighbors(grid,n)];
    }
    if(id==='pixel.normalmap'){
      const [data,w,h]=args;
      if(Number.isSafeInteger(w)&&Number.isSafeInteger(h)&&w>0&&h>0&&(data?.data||data)?.length!==w*h*4)throw Error('Normal map: dimensiones y RGBA incompatibles');
    }
    return args;
  }
  const directAdapters={
    'narrativa.generar': async input=>{
      const brief=String(input?.brief??input?.premisa??input??'').trim();
      if(!brief)throw Error('NarraForge necesita brief o premisa');
      const h=fn('nfIA');if(!h)throw Error('NarraForge no está cargada en esta sesión');
      const out=await h([{role:'user',content:'Escribe una narración completa en español a partir de este encargo. Devuelve solo la narración, sin explicar el proceso.\n\n'+brief}]);
      if(!String(out||'').trim())throw Error('NarraForge no devolvió texto');
      return String(out).trim();
    },
    'narrativa.pulir': async input=>{
      const texto=String(input?.texto??input??'').trim();
      if(!texto)throw Error('NarraForge necesita texto para pulir');
      const h=fn('nfIA');if(!h)throw Error('NarraForge no está cargada en esta sesión');
      const out=await h([{role:'user',content:'Pulir este texto sin cambiar su historia ni su intención. Devuelve solo el texto revisado.\n\n'+texto}]);
      if(!String(out||'').trim())throw Error('NarraForge no devolvió texto');
      return String(out).trim();
    },
    'musica.generar': async input=>{
      const largo=Number(input?.largo)||32, estilo=String(input?.estilo||'Mar de Vidrio');
      const h=fn('mzGenerarLectura');if(!h)throw Error('MúsicaForge no está cargada');
      const notas=h(largo,estilo);
      return {notas, instrucciones:'Resultado: array de pares [posición, índice_nota]. Para convertir a audio WAV reproducible usa: ```forja:{"id":"audio.wav","input":{"samples":<muestras>}}``` o pasa estas notas al sintetizador de MúsicaForge. Estilos disponibles: Mar de Vidrio, batalla, calma, templo, minuet, danza.'};
    },
    'escuela.evaluar': async input=>{
      const h=fn('MDVEscuelaPro.grade');
      if(!h)throw Error('EscuelaForge no está cargada');
      if(!input?.questions||!input?.answers)throw Error('escuela.evaluar necesita {questions:[{q:"pregunta",correct:"respuesta correcta"},...], answers:["respuesta del alumno",...]}. Ambos arrays deben tener la misma longitud.');
      // grade(questions, answers) donde questions=[{id,answer,points?}] y answers={id:valor}
      // El adapter acepta el formato simple {questions:[{q,correct}], answers:["resp"]}
      const qs=input.questions.map((q,i)=>({id:q.id||String(i),answer:q.correct||q.answer||q.a,points:q.points||1,...q}));
      const ans={};
      if(Array.isArray(input.answers)){
        input.answers.forEach((a,i)=>{ans[qs[i]?.id||String(i)]=a;});
      }else if(typeof input.answers==='object'){
        Object.assign(ans,input.answers);
      }
      return h(qs,ans);
    },
    'motor.webapp': async input=>{
      const h=fn('mfGenerarHtml');if(!h)throw Error('MotorForge no está cargada en esta sesión');
      const tema=String(input?.tema||input?.nombre||input?.html||'herramienta').trim();
      const publico=String(input?.publico||'').trim();
      const pasos=Array.isArray(input?.pasos)?input.pasos:String(input?.pasos||'').split('\n').filter(Boolean);
      return h(tema,publico,pasos);
    },
    'audio.mix': async input=>{
      const h=fn('MDVAudioPro.mix');if(!h)throw Error('AudioPro no está cargada en esta sesión');
      const lista=Array.isArray(input?.tracks)?input.tracks:Array.isArray(input?.pistas)?input.pistas:Array.isArray(input)?input:null;
      if(!lista)throw Error('audio.mix necesita tracks (o pistas): array de {samples:[…]} o {galeria:"nombre del audio"}, con gain? y offset? (en muestras o segundos)');
      /* Las pistas pueden ser audios de la Galería por su nombre: se decodifican a 44,1 kHz mono. */
      const sr=44100,tracks=[];
      for(const t of lista){
        let samples=t?.samples||(Array.isArray(t)?t:null);
        const nombre=t?.galeria||t?.audio||t?.nombre;
        if(!samples&&nombre){
          const it=(typeof galeriaItems!=='undefined'?galeriaItems:[]).find(x=>x.kind==='audio'&&String(x.nombre||'').toLowerCase().includes(String(nombre).toLowerCase()));
          if(!it)throw Error('No encuentro en la Galería el audio «'+nombre+'»');
          const buf=await new OfflineAudioContext(1,1,sr).decodeAudioData(await it.blob.arrayBuffer());
          const c=new OfflineAudioContext(1,Math.ceil(buf.duration*sr),sr),src=c.createBufferSource();src.buffer=buf;src.connect(c.destination);src.start();
          samples=(await c.startRendering()).getChannelData(0);
        }
        if(!samples)throw Error('Cada pista necesita samples o galeria');
        const offset=t?.segundos!=null?Math.round(Number(t.segundos)*sr):Number(t?.offset||0);
        tracks.push({samples,gain:t?.gain??t?.volumen??1,offset});
      }
      /* Lo bastante larga para que quepa entera la pista que empieza más tarde. */
      const length=Number(input?.length||input?.largo||0)||Math.max(...tracks.map(t=>t.offset+t.samples.length));
      const mezcla=h(tracks,length);
      /* La mezcla sale como WAV a la Galería (antes se quedaba en números sin oírse ni guardarse). */
      const wav=fn('MDVAudioPro.wav');
      if(wav&&typeof globalThis.galGuardar==='function'){
        const blob=new Blob([wav(mezcla,sr,1)],{type:'audio/wav'});
        const nombre=String(input?.nombreArchivo||'mezcla-'+Date.now())+'.wav';
        await globalThis.galGuardar({kind:'audio',blob,nombre,prov:'Audio Pro · mezcla de '+tracks.length+' pistas',t:Date.now()});
        return {ok:true,nombre,pistas:tracks.length,segundos:+(mezcla.length/sr).toFixed(2),bytes:blob.size};
      }
      return mezcla;
    },
    'pixel.atlas': input=>{
      const h=fn('MDVPixelPro.atlas');if(!h)throw Error('PixelPro no está cargada en esta sesión');
      const frames=Array.isArray(input?.frames)?input.frames:Array.isArray(input?.cuadros)?input.cuadros:Array.isArray(input)?input:null;
      if(!frames)throw Error('pixel.atlas necesita frames (o cuadros): array de {name?, w, h} con las dimensiones de cada sprite');
      const opts={};if(input?.padding!=null)opts.padding=Number(input.padding);if(input?.maxWidth!=null)opts.maxWidth=Number(input.maxWidth);if(input?.ancho!=null)opts.maxWidth=Number(input.ancho);
      return h(frames,opts);
    },
    'biblioteca.buscar': async input=>{
      const h=fn('MDVBiblioteca.buscar');if(!h)throw Error('Biblioteca no disponible');
      const q=String(input?.consulta??input?.q??input??'').trim();
      if(!q)throw Error('Falta la consulta para la biblioteca');
      return await h(q, Number(input?.n)||5);
    },
    'biblioteca.estado': ()=>{
      const h=fn('MDVBiblioteca.estado');if(!h)throw Error('Biblioteca no disponible');
      return h();
    },
    'biblioteca.construir': async ()=>{
      const h=fn('MDVBiblioteca.construir');if(!h)throw Error('Biblioteca no disponible');
      return await h();
    }
  };
  function directList(){
    const rows=[];
    const seen=new Set();
    for(const m of REG.values()) for(const c of m.capabilities){
      const spec=directSpecs[c.id]||c.inputs||[];
      rows.push({id:c.id,args:arr(spec).map(String),available:available(c),forja:m.id,label:c.label,direct:!!directSpecs[c.id]});
      seen.add(c.id);
    }
    // Incluir directas hardcoded (directSpecs/directAdapters) no registradas por UI
    for(const id of Object.keys(directSpecs)){
      if(!seen.has(id)){
        const spec=directSpecs[id]||[];
        rows.push({id,args:arr(spec).map(String),available:!!directAdapters[id],forja:'directa',label:id,direct:true});
        seen.add(id);
      }
    }
    for(const id of Object.keys(directAdapters)){
      if(!seen.has(id)){
        rows.push({id,args:[],available:true,forja:'directa',label:id,direct:true});
        seen.add(id);
      }
    }
    for(const x of (g.MDVMotores?.directList()||[])) if(!seen.has(x.id)) rows.push({...x,forja:'motores'});
    return rows;
  }
  function directPrompt(){
    const active=directList().filter(x=>x.available);
    if(!active.length)return '';
    const forgeNames=[...REG.values()].map(m=>m.name+' ['+m.id+']').join('; ');
    return 'FORJAS INTEGRADAS REALES DE MAR DE VIDRIO (no necesitan consola ni carpeta PC cuando su handler está cargado). Forjas cargadas: '+forgeNames+'. Para ejecutar una capacidad disponible responde con un bloque único ```forja:{"id":"capacidad","input":{...}}```. La aplicación ejecuta el handler real y devuelve su resultado; no simules la salida. Usa ```forja:{"id":"catalogo"}``` para consultar argumentos y estado. Capacidades invocables ahora: '+active.map(x=>x.id+'('+(x.args||[]).join(', ')+')').join('; ')+'. Para guardar un resultado en Galería incluye "gallery":true. Si el usuario menciona Forjas, PubliForge, Videojuegos, NarraForge, CalcoForge, TiempoForge, MotorForge, OficioForge, MundoForge, GitForge, ArtForge, Música, Ojos, Estudio 3D, UltraForge, Webtoons, Gráfica, Vídeo, Campaña, Forjas Party 3D o Bibliotecas, reconoce que son herramientas de la casa: con forja.lista ves cuáles hay, con forja.abrir abres una, con forja.leer y forja.cambiar trabajas en su proyecto y con forja.accion pulsas sus botones. No respondas que no puedes ayudar.';
  }
  function extractDirect(text){
    const m=/```forja:\s*([\s\S]*?)```/i.exec(String(text||''));if(!m)return null;
    try{const req=JSON.parse(m[1]);if(!req||typeof req.id!=='string')throw Error();return {id:req.id,input:req.input,gallery:req.gallery===true};}
    catch(_){return {error:'Formato forja inválido. Usa JSON con id e input.'};}
  }
  async function directRunOriginal(req,signal){
    if(signal?.aborted)throw signal.reason||Error('Operación detenida');
    if(req.error)throw Error(req.error);
    if(req.id.startsWith('motores.')&&g.MDVMotores)return JSON.stringify(await g.MDVMotores.run(req,signal));
    if(req.id==='catalogo')return JSON.stringify({directas:directList(),registradas:list().map(m=>({id:m.id,nombre:m.name,capacidades:m.capabilities.map(c=>({id:c.id,label:c.label,handlerDisponible:!!fn(c.handler),directa:!!directSpecs[c.id]}))}))});
    const hit=capability(req.id);
    if(!hit)throw Error('Capacidad de Forja no registrada: '+req.id);
    if(hit.capability.handler&&!fn(hit.capability.handler))throw Error('Capacidad no cargada: '+req.id);
    const result=directAdapters[req.id]
      ? await directAdapters[req.id](req.input||{})
      : await invoke(req.id,req.input,{signal},true);
    if(signal?.aborted)throw signal.reason||Error('Operación detenida');
    const binary=ArrayBuffer.isView(result)||Object.prototype.toString.call(result)==='[object ArrayBuffer]';
    if(binary||req.gallery){
      if(typeof g.galGuardar!=='function')throw Error('Galería no disponible para guardar el resultado');
      const wav=req.id==='audio.wav',html=typeof result==='string'&&req.id.endsWith('.html')||req.id==='motor.webapp';
      const type=wav?'audio/wav':html?'text/html':binary?'application/octet-stream':'application/json';
      const ext=wav?'wav':html?'html':binary?'bin':'json';
      const blob=new Blob([binary||html?result:JSON.stringify(result)],{type});
      const piece=await g.galGuardar({kind:wav?'audio':'text',blob,nombre:req.id+'.'+ext,prov:'Forjas',sourceRef:{kind:'forja',id:req.id},forjaInput:binary?{format:req.id==='pixel.normalmap'?'RGBA8':req.id==='audio.mix'?'Float32':'WAV',width:req.input?.width,height:req.input?.heightPixels}:undefined});
      return JSON.stringify({capacidad:req.id,galeria:piece.uid,nombre:piece.nombre,bytes:blob.size,persistente:!piece.temporal,sacarAlPC:'```forja:{"id":"galeria.alpc","input":{"uid":"'+piece.uid+'"}}``` guarda el archivo en mdv_galeria/ del PC',...(!binary?{resultado:result}:{})});
    }
    if(result===undefined||result===null){
      const sp=(directSpecs[req.id]||hit.capability.inputs||[]);
      return JSON.stringify({capacidad:req.id,ok:true,resultado:null,aviso:'No devolvió datos. Esta capacidad trabaja sobre lo que hay abierto en la Forja "'+hit.manifest.id+'" (créalo antes allí) o necesita entrada'+(sp.length?': '+arr(sp).join(', '):'')+'. Consulta ```forja:{"id":"catalogo"}``` para ver las directas.'});
    }
    return JSON.stringify(result);
  }
  async function directRun(req,signal){
    const tracked=req?.id&&!!capability(req.id);
    try{const out=await directRunOriginal(req,signal);if(tracked){let ok=true;try{const v=JSON.parse(out);ok=v?.ok!==false&&v?.persistente!==false;}catch(_){}g.MDVSERTime?.recordShared('forja.'+req.id,{kind:'forja',ok});}return out;}
    catch(e){if(tracked)g.MDVSERTime?.recordShared('forja.'+req.id,{kind:'forja',ok:false,cancelled:signal?.aborted||e.name==='AbortError'});throw e;}
  }
  async function invoke(capId,input,ctx,direct=false){
    const hit=capability(capId); if(!hit) throw Error('Capacidad no registrada: '+capId);
    const c=hit.capability, h=fn(c.handler); if(!h) throw Error('Capacidad no cargada: '+capId);
    const t=now();
    try{
      const out=await h(...positional(capId,input,ctx,direct));
      evidence(capId,{ok:true,ms:now()-t});
      if(!direct)g.MDVSERTime?.recordShared('forja.'+capId,{kind:'forja',ok:true});
      return out;
    }catch(e){
      evidence(capId,{ok:false,ms:now()-t});
      if(!direct)g.MDVSERTime?.recordShared('forja.'+capId,{kind:'forja',ok:false});
      throw e;
    }
  }
  async function verify(id){
    const m=get(id); if(!m) throw Error('Forja no registrada: '+id);
    if(m.verify&&fn(m.verify)) return await fn(m.verify)(m);
    const caps=m.capabilities.map(c=>({id:c.id,available:available(c),handler:c.handler||''}));
    return {ok:caps.every(x=>x.available),forja:id,capabilities:caps,evidence:caps.filter(x=>!x.available).length?'Faltan handlers':'Handlers disponibles'};
  }
  function syncCapabilityEngine(m){
    if(typeof g.mdvCapabilityRegister!=='function') return;
    for(const c of m.capabilities){
      try{g.mdvCapabilityRegister({id:'forja.'+c.id,name:m.name+' · '+c.label,tags:[...c.tags,'forja',m.id],kind:'forja',cost:c.cost,available:available(c),meta:{forja:m.id,handler:c.handler,outputs:c.outputs,inputs:c.inputs,oro:true}})}catch(_){ }
    }
  }
  function syncAll(){for(const m of REG.values())syncCapabilityEngine(m);return REG.size}

  // invoke que acepta objeto ({id,input}) además de (string,obj)
  async function invokeCompat(capIdOrObj,input,ctx,direct=false){
    if(capIdOrObj && typeof capIdOrObj==='object' && capIdOrObj.id){
      return invoke(capIdOrObj.id, capIdOrObj.input, ctx, direct);
    }
    return invoke(capIdOrObj, input, ctx, direct);
  }

  g.MDVForjaOro={version:VERSION,register,unregister,list,get,find,capability,invoke:invokeCompat,verify,syncAll,directList,directPrompt,extractDirect,directRun,directSpecs};
  g.mdvForjaRegister=register; g.mdvForjaInvoke=invokeCompat; g.mdvForjaVerify=verify; g.mdvForjaList=list;

  /* Manifiestos compatibles con las Forjas existentes. No borran ni renombran APIs antiguas. */
  const manifests=[
    {id:'narrativa',name:'Narrativa',file:'forjas/narra-y-comunes.js',capabilities:[
      {id:'narrativa.generar',label:'Generar narrativa',handler:'nfEscribir',tags:['texto','historia','guion'],inputs:['brief'],outputs:['texto']},
      {id:'narrativa.pulir',label:'Pulir narrativa',handler:'nfPulir',tags:['texto','revision'],inputs:['texto'],outputs:['texto']},
      {id:'narrativa.guardar',label:'Guardar narrativa',handler:'nfAlPC',tags:['archivo','exportar'],outputs:['archivo']}
    ]},
    {id:'videojuegos',name:'Videojuegos',file:'forjas/videojuegos.js',capabilities:[
      {id:'videojuegos.validar',label:'Validar juego',handler:'vgValidar',verifier:'mdvForjaVerifyGeneric',tags:['juego','validar'],inputs:['spec'],outputs:['diagnostico'],cost:'low'},
      {id:'videojuegos.motor',label:'Motor jugable',handler:'vgMotor',tags:['juego','html5','motor'],outputs:['html'],cost:'high'},
      {id:'videojuegos.godot',label:'Exportar Godot',handler:'vgExportarGodot',tags:['juego','godot','exportar'],outputs:['proyecto'],cost:'high'}
    ]},
    {id:'pixel',name:'Pixel',file:'forjas/pixel.js',capabilities:[
      {id:'pixel.png',label:'Exportar PNG',handler:'pxPNG',tags:['pixel','sprite','png'],outputs:['png']},
      {id:'pixel.textura',label:'Generar textura',handler:'pxTextura',tags:['pixel','textura'],outputs:['canvas']},
      {id:'pixel.tiled',label:'Exportar mapa Tiled',handler:'pxMapaTiled',tags:['pixel','tilemap','tiled'],outputs:['json']}
    ]},
    {id:'musica',name:'Música',file:'forjas/musica.js',capabilities:[
      {id:'musica.midi',label:'Exportar MIDI',handler:'mzExportarMidi',tags:['musica','midi'],outputs:['midi']},
      {id:'musica.juego',label:'Música para juego',handler:'mdvMusicaArranca',tags:['musica','juego','audio'],outputs:['audio']},
      {id:'musica.generar',label:'Generar composición',handler:'mzGenerarLectura',tags:['musica','componer'],outputs:['notas']}
    ]},
    {id:'ocr',name:'OCR y PDF',file:'forjas/ocr.js + forjas/ocr-pdf.js',capabilities:[
      {id:'ocr.imagen',label:'OCR de imagen',handler:'ojOCR',tags:['ocr','imagen','texto'],outputs:['texto'],cost:'high'},
      {id:'ocr.pdf',label:'OCR de PDF',handler:'ojPdfOCR',tags:['ocr','pdf','documento'],outputs:['texto'],cost:'high'}
    ]},
    {id:'escuela',name:'Escuela',file:'forjas/escuela.js',capabilities:[
      {id:'escuela.generar',label:'Generar material educativo',handler:'esGenerar',tags:['curso','educacion','material'],outputs:['material']}
    ]},
    {id:'tiempo',name:'Tiempo',file:'forjas/tiempo.js + tiempo-ampliado.js',capabilities:[
      {id:'tiempo.agenda',label:'Agenda y calendario',handler:'tfPintaAgenda',tags:['agenda','tiempo','calendario'],outputs:['vista']},
      {id:'tiempo.resumen',label:'Resumen de semana',handler:'tfResumenSemana',tags:['agenda','resumen'],outputs:['texto']}
    ]},
    {id:'mundo',name:'Mundo · Ojos · Git',file:'forjas/mundo-ojos-git.js',capabilities:[
      {id:'mundo.atender',label:'Atender petición de mundo',handler:'mdAtender',tags:['mundo','herramienta'],outputs:['resultado']},
      {id:'git.comando',label:'Preparar comando Git',handler:'fgComando',tags:['git','codigo'],outputs:['comando']}
    ]},
    {id:'motor-oficio',name:'MotorForge + OficioForge',file:'forjas/motor-oficio.js',capabilities:[
      {id:'motor.webapp',label:'Generar webapp',handler:'mfGenerarHtml',tags:['webapp','html','generar'],outputs:['html']},
      {id:'oficio.documento',label:'Generar documento',handler:'ofDocHtml',tags:['documento','html'],outputs:['html']}
    ]},
    {id:'ultraforge',name:'UltraForge',file:'estudios/ultra-integracion.js',capabilities:[
      {id:'ultraforge.crear',label:'Crear un juego 3D con la mesa de agentes y dejarlo jugando',handler:'mdvUfCrear',tags:['juego','3d','agentes','ultraforge','deporte','carrera'],inputs:['idea'],outputs:['juego'],cost:'high'}
    ]},
    {id:'videojuegos-pro',name:'Videojuegos Pro',file:'forjas/videojuegos/',capabilities:[
      {id:'videojuegos.fisica.aabb',label:'Colisiones AABB',handler:'MDVGamePhysics.aabb',tags:['juego','fisica','colision'],inputs:['rect','rect'],outputs:['boolean'],pure:true,cost:'low'},
      {id:'videojuegos.ia.astar',label:'Pathfinding A*',handler:'MDVGameAI.aStar',tags:['juego','ia','pathfinding'],outputs:['path'],pure:true,cost:'medium'},
      {id:'videojuegos.pack.html',label:'Empaquetar HTML5',handler:'MDVGamePackager.standalone',verifier:'MDVGamePackager.validate',tags:['juego','html5','exportar'],outputs:['html'],pure:true,cost:'low'}
    ]},
    {id:'pixel-pro',name:'Pixel Pro',file:'forjas/pro/pixel-pro.js',capabilities:[
      {id:'pixel.normalmap',label:'Normal map',handler:'MDVPixelPro.normalMap',tags:['pixel','normalmap','textura'],outputs:['buffer'],pure:true,cost:'medium'},
      {id:'pixel.atlas',label:'Atlas de sprites',handler:'MDVPixelPro.atlas',tags:['pixel','sprite','atlas'],outputs:['json'],pure:true,cost:'low'}
    ]},
    {id:'audio-pro',name:'Audio Pro',file:'forjas/pro/audio-pro.js',capabilities:[
      {id:'audio.mix',label:'Mezcla multipista',handler:'MDVAudioPro.mix',tags:['audio','musica','mezcla'],outputs:['pcm'],pure:true,cost:'medium'},
      {id:'audio.wav',label:'Exportar WAV',handler:'MDVAudioPro.wav',tags:['audio','wav','exportar'],outputs:['wav'],pure:true,cost:'low'}
    ]},
    {id:'ocr-pro',name:'OCR Pro',file:'forjas/pro/ocr-pro.js',capabilities:[
      {id:'ocr.validar',label:'Validar OCR',handler:'MDVOCRPro.validate',tags:['ocr','validar','documento'],outputs:['diagnostico'],pure:true,cost:'low'},
      {id:'ocr.tabla',label:'Detectar tabla',handler:'MDVOCRPro.detectTable',tags:['ocr','tabla','documento'],outputs:['estructura'],pure:true,cost:'low'}
    ]},
    {id:'narrativa-pro',name:'Narrativa Pro',file:'forjas/pro/narrativa-pro.js',capabilities:[
      {id:'narrativa.grafo',label:'Validar grafo narrativo',handler:'MDVNarrativaPro.validate',tags:['narrativa','grafo','historia'],outputs:['diagnostico'],pure:true,cost:'low'}
    ]},
    {id:'escuela-pro',name:'Escuela Pro',file:'forjas/pro/escuela-pro.js',capabilities:[
      {id:'escuela.evaluar',label:'Evaluación determinista',handler:'MDVEscuelaPro.grade',tags:['escuela','evaluar','curso'],outputs:['resultado'],pure:true,cost:'low'}
    ]}
  ];
  function boot(){for(const m of manifests){try{register(m)}catch(_){ }}syncAll()}
  g.mdvForjaVerifyGeneric=function(out){return {ok:out!==false&&out!=null,evidence:out===false||out==null?'Salida vacía':'Salida presente'}};
  boot();
  if(typeof document!=='undefined') document.addEventListener('DOMContentLoaded',()=>setTimeout(syncAll,0),{once:true});
})(globalThis);

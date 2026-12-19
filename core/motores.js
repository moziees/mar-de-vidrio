/* Motores abiertos locales. Las fuentes originales se conservan; este adaptador no usa red. */
(function (g) {
  'use strict';
  const catalog = g.MDVMotorCatalogo || [];
  const loads = new Map();
  const specs = {
    'motores.catalogo': [],
    'motores.instalar': ['id','replace?'],
    'motores.codigo': ['source','filename?'],
    'motores.arbol': ['source','query?'],
    'motores.calculo': ['engine','op','a','b?'],
    'motores.protobuf': ['schema','type','data'],
    'motores.presentacion': ['slides','path?'],
    'motores.grafico': ['data','layout?','path?'],
    'motores.compilar': ['files','entry','path?'],
    'motores.markdown': ['source','title?','path?'],
    'motores.formula': ['tex','display?','path?'],
    'motores.resaltar': ['source','language','title?','path?'],
    'motores.editar': ['source','filename?','path?'],
    'motores.mapa_fuente': ['map?','positions?','mappings?','sourcesContent?','filename?','path?'],
    'motores.animacion': ['scene','title?','path?'],
    'motores.react': ['files','entry?','css?','title?','path?'],
    'motores.css': ['source','filename?','variables?','renameProperties?','removeProperties?','path?']
  };
  function metadata(id) {
    const item = catalog.find(x => x.id === id);
    if (!item) throw Error('Motor no empaquetado: '+id);
    return item;
  }
  function script(path) {
    return new Promise((resolve,reject) => {
      const s = document.createElement('script'); s.src=path; s.async=true;
      s.onload=()=>{s.remove();resolve()}; s.onerror=()=>{s.remove();reject(Error('No se pudo cargar '+path))};
      document.head.appendChild(s);
    });
  }
  function load(id,globalName) {
    const item=metadata(id);
    if (!loads.has(id)) loads.set(id,script('vendor/motores/'+id+'/'+(item.browser||item.main)).then(()=>{
      if(!g[globalName])throw Error('El motor no publicó '+globalName);
      return g[globalName];
    }).catch(e=>{loads.delete(id);throw e}));
    return loads.get(id);
  }
  async function sources(id) {
    metadata(id);
    if(!g.MDVMotorFuentes?.[id]) await script('vendor/motores/'+id+'/fuentes.js');
    const data=g.MDVMotorFuentes?.[id];
    if(!data)throw Error('Fuentes ausentes: '+id);
    return data;
  }
  function releaseSources(id) {if(g.MDVMotorFuentes)delete g.MDVMotorFuentes[id];}
  function binary(value){const raw=atob(value),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return bytes;}
  async function save(path,blob,signal,kind='text',expectedRoot,outputName) {
    signal?.throwIfAborted();
    if(path){
      if(typeof wsWrite!=='function'||typeof wsHandle==='undefined'||!wsHandle)throw Error('Conecta el proyecto editable para escribir '+path);
      const root=expectedRoot===undefined?wsHandle:expectedRoot; if(wsHandle!==root)throw Error('Cambió el proyecto'); const clean=wsCleanPath(path);
      await wsWrite(clean,blob,{root,agent:true});
      signal?.throwIfAborted();
      const {dir,file}=await wsDirFor(clean,false,root);
      const readback=await (await dir.getFileHandle(file)).getFile();
      if(readback.size!==blob.size)throw Error('Tamaño de escritura incorrecto: '+clean);
      // Comparación íntegra, por bloques, sin una segunda copia completa de archivos grandes.
      for(let offset=0;offset<blob.size;offset+=1024*1024){
        signal?.throwIfAborted();
        const a=new Uint8Array(await blob.slice(offset,offset+1024*1024).arrayBuffer());
        const b=new Uint8Array(await readback.slice(offset,offset+1024*1024).arrayBuffer());
        if(a.length!==b.length||a.some((x,i)=>x!==b[i]))throw Error('Verificación de bytes incorrecta: '+clean);
      }
      return {path:clean,bytes:blob.size,verified:true};
    }
    if(typeof g.galGuardar!=='function')throw Error('Galería no disponible; indica path para el proyecto');
    const nombre=outputName||({pptx:'presentacion.pptx',html:'grafico.html',js:'programa.js'})[kind]||'resultado.json';
    const piece=await g.galGuardar({kind:kind==='svg'?'image':'text',blob,nombre,prov:'Motores locales'});
    if(!piece||!piece.uid)throw Error('No se guardó la creación');
    return {galeria:piece.uid,nombre,bytes:blob.size,persistente:!piece.temporal};
  }
  async function install(input,signal) {
    if(typeof wsHandle==='undefined'||!wsHandle||typeof wsRead!=='function')throw Error('Conecta el proyecto editable');
    const root=wsHandle, item=metadata(input.id),data=await sources(item.id),result=[];
    try {
      // Comprueba conflictos antes de escribir ningún archivo de la biblioteca.
      for(const name of item.files){
        const path='vendor/'+item.id+'/'+name;
        let old;
        try{const h=await wsDirFor(path,false,root);old=await (await h.dir.getFileHandle(h.file)).getFile()}catch(e){if(e.name!=='NotFoundError')throw e}
        if(old&&!input.replace){
          const bytes=item.binary?.includes(name)?binary(data[name]):new TextEncoder().encode(data[name]);
          const actual=new Uint8Array(await old.arrayBuffer());
          if(actual.length!==bytes.length||actual.some((x,i)=>x!==bytes[i]))throw Error('Existe otra versión en '+path+'; usa replace:true solo si quieres reemplazarla');
        }
      }
      for(const name of item.files){
        signal?.throwIfAborted();if(wsHandle!==root)throw Error('Cambió el proyecto');
        const path='vendor/'+item.id+'/'+name;
        result.push(await save(path,new Blob([item.binary?.includes(name)?binary(data[name]):data[name]]),signal,'text',root));
      }
      return {id:item.id,version:item.version,main:'vendor/'+item.id+'/'+(item.browser||item.main),files:result};
    }finally{releaseSources(item.id)}
  }
  let treeEngine;
  async function treeParser(){
    if(!treeEngine)treeEngine=(async()=>{const Parser=await load('tree-sitter','TreeSitter');const data=await sources('tree-sitter');try{await Parser.init({wasmBinary:binary(data['tree-sitter.wasm'])});return {Parser,language:await Parser.Language.load(binary(data['tree-sitter-javascript.wasm']))};}finally{releaseSources('tree-sitter');}})().catch(e=>{treeEngine=null;throw e;});
    return treeEngine;
  }
  function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function htmlDocument(title,body,css='',scripts=false){
    const csp="default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; "+(scripts?"script-src 'unsafe-inline'; ":"")+"base-uri 'none'; form-action 'none'";
    return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><title>'+escapeHtml(title)+'</title><style>'+css+'</style></head><body>'+body+'</body></html>';
  }
  let mathPromise;
  async function mathEngine(){
    if(!mathPromise)mathPromise=(async()=>{
      if(!g.MathJax?.tex2svgPromise)g.MathJax={startup:{typeset:false},svg:{fontCache:'none'},options:{enableMenu:false},tex:{packages:{'[-]':['autoload','require']}}};
      if(!g.MathJax?.tex2svgPromise)await script('vendor/motores/mathjax/tex-svg-full.js');
      await g.MathJax.startup.promise;return g.MathJax;
    })().catch(e=>{mathPromise=null;throw e});return mathPromise;
  }
  const prismDeps={javascript:[],markup:[],css:[],clike:[],python:[],typescript:[],json:[],sql:[],markdown:[],yaml:[],bash:[],c:[],cpp:['c'],java:[],rust:[],go:[]};
  const prismLoads=new Map();
  async function prismEngine(language){
    if(!Object.prototype.hasOwnProperty.call(prismDeps,language))throw Error('Lenguaje no instalado: '+language);
    if(!g.Prism)g.Prism={manual:true};
    const prism=await load('prismjs','Prism');
    if(!prism.languages[language]){
      if(!prismLoads.has(language))prismLoads.set(language,(async()=>{for(const dep of prismDeps[language])await prismEngine(dep);await script('vendor/motores/prismjs/components/prism-'+language+'.js');if(!prism.languages[language])throw Error('Gramática no cargada: '+language)})().catch(e=>{prismLoads.delete(language);throw e}));
      await prismLoads.get(language);
    }
    return prism;
  }
  let editorPromise;
  async function editorEngine(){
    if(!editorPromise)editorPromise=(async()=>{
      const cm=await load('codemirror','CodeMirror');const css=document.createElement('link');css.rel='stylesheet';css.href='vendor/motores/codemirror/lib/codemirror.css';document.head.append(css);
      for(const file of ['mode/javascript/javascript.js','mode/python/python.js','mode/xml/xml.js','mode/css/css.js','mode/htmlmixed/htmlmixed.js','mode/markdown/markdown.js','mode/sql/sql.js','addon/edit/closebrackets.js','addon/edit/matchbrackets.js','addon/search/searchcursor.js'])await script('vendor/motores/codemirror/'+file);
      return cm;
    })().catch(e=>{editorPromise=null;throw e});return editorPromise;
  }
  function cleanJson(value){return JSON.parse(JSON.stringify(value));}
  async function runOriginal(req,signal){
    const input=req.input||{};signal?.throwIfAborted();
    const requestRoot=typeof wsHandle!=='undefined'?wsHandle:null;
    switch(req.id){
      case 'motores.catalogo':return catalog.map(x=>({...x,local:true,install:'motores.instalar'}));
      case 'motores.instalar':return install(input,signal);
      case 'motores.codigo':{
        const source=String(input.source??''),filename=String(input.filename||'entrada.ts');
        if(/\.(js|mjs|cjs)$/i.test(filename)&&!input.typescript){
          const acorn=await load('acorn','acorn');
          try{const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:/\.cjs$/i.test(filename)?'script':'module',locations:true});return {engine:'acorn',ok:true,nodes:ast.body.map(n=>({type:n.type,line:n.loc.start.line,end:n.loc.end.line}))};}
          catch(e){return {engine:'acorn',ok:false,errors:[{message:e.message,line:e.loc?.line,column:e.loc?.column}]};}
        }
        const ts=await load('typescript','ts');
        const sf=ts.createSourceFile(filename,source,ts.ScriptTarget.Latest,true);
        const out=ts.transpileModule(source,{fileName:filename,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX}});
        const errors=(out.diagnostics||[]).filter(d=>d.category===ts.DiagnosticCategory.Error).map(d=>({code:d.code,message:ts.flattenDiagnosticMessageText(d.messageText,'\n'),line:d.file&&d.start!==undefined?d.file.getLineAndCharacterOfPosition(d.start).line+1:null}));
        return {engine:'typescript',ok:errors.length===0,scope:'sintaxis y transpilación; no comprobación semántica multifichero',errors,nodes:sf.statements.map(n=>({type:ts.SyntaxKind[n.kind],line:sf.getLineAndCharacterOfPosition(n.getStart(sf)).line+1})),javascript:out.outputText};
      }
      case 'motores.arbol':{
        const {Parser,language}=await treeParser(),parser=new Parser();let tree,query;
        try{parser.setLanguage(language);tree=parser.parse(String(input.source??''));const root=tree.rootNode;const out={ok:!root.hasError,tree:root.toString(),nodes:root.namedChildren.map(n=>({type:n.type,start:n.startPosition,end:n.endPosition}))};
          if(input.query){query=language.query(String(input.query));out.captures=query.captures(root).map(c=>({name:c.name,text:c.node.text,start:c.node.startPosition,end:c.node.endPosition}));}
          return out;
        }finally{query?.delete();tree?.delete();parser.delete();}
      }
      case 'motores.calculo':{
        if(!['fraction','bignumber'].includes(input.engine))throw Error('Indica engine: fraction o bignumber');
        const fraction=input.engine==='fraction';
        const Engine=await load(fraction?'fraction.js':'bignumber.js',fraction?'Fraction':'BigNumber');
        const a=new Engine(String(input.a));const b=input.b===undefined?undefined:String(input.b);
        const operations=fraction?{add:'add',sub:'sub',mul:'mul',div:'div',pow:'pow'}:{add:'plus',sub:'minus',mul:'times',div:'dividedBy',pow:'pow',sqrt:'sqrt'};
        const method=operations[input.op];if(!method)throw Error('Operación no reconocida; op admite: '+Object.keys(operations).join(', '));
        const value=b===undefined?a[method]():a[method](b);
        return {engine:input.engine,result:fraction?value.toFraction():value.toString()};
      }
      case 'motores.protobuf':{
        const pb=await load('protobufjs','protobuf');const root=pb.parse(String(input.schema)).root;
        const type=root.lookupType(String(input.type));const err=type.verify(input.data);if(err)throw Error(err);
        const bytes=type.encode(type.create(input.data)).finish();const decoded=type.toObject(type.decode(bytes),{longs:String,bytes:String,enums:String});
        return {bytes:bytes.length,hex:Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join(''),decoded:cleanJson(decoded)};
      }
      case 'motores.compilar':{
        if(typeof mdvCompileProject!=='function')throw Error('Compilador esbuild no disponible');
        if(!input.files||typeof input.files!=='object'||Array.isArray(input.files)||!Object.values(input.files).every(x=>typeof x==='string'))throw Error('Indica files como mapa de rutas y código');
        const root=typeof wsHandle!=='undefined'?wsHandle:null;
        const out=await mdvCompileProject(input.files,String(input.entry),true);signal?.throwIfAborted();
        const javascript='(async()=>{\n'+out.code+'\n})().catch(error=>{console.error(error);throw error;});\n';
        return {...await save(input.path,new Blob([javascript],{type:'text/javascript'}),signal,'js',root),testedFiles:out.testedFiles};
      }
      case 'motores.presentacion':{
        const PPTX=await load('pptxgenjs','PptxGenJS');
        if(!Array.isArray(input.slides)||!input.slides.length)throw Error('Indica slides con title, text y opcionalmente chart');
        const ppt=new PPTX();ppt.layout='LAYOUT_WIDE';ppt.author='Mar de Vidrio';
        for(const spec of input.slides){
          signal?.throwIfAborted();const slide=ppt.addSlide();slide.background={color:spec.background||'FFFFFF'};
          slide.addText(String(spec.title||''),{x:0.6,y:0.4,w:12.1,h:0.75,fontSize:30,bold:true,color:spec.color||'16324F',margin:0});
          if(spec.text)slide.addText(String(spec.text),{x:0.65,y:1.35,w:12,h:spec.chart?1.15:5.4,fontSize:20,breakLine:false,valign:'top',margin:0.1});
          if(spec.chart)slide.addChart(ppt.ChartType.bar,spec.chart,{x:0.7,y:2.55,w:11.9,h:4.4,showLegend:true});
        }
        const blob=await ppt.write({outputType:'blob'});return save(input.path,blob,signal,'pptx',requestRoot);
      }
      case 'motores.grafico':{
        if(!Array.isArray(input.data))throw Error('Indica data con trazas Plotly');
        const data=await sources('plotly');
        try{
          const json=x=>JSON.stringify(x).replace(/</g,'\\u003c');
          const js=data[metadata('plotly').main].replace(/<\/script/gi,'<\\/script');
          const html='<!doctype html><html lang="es"><meta charset="utf-8"><title>Gráfico local</title><div id="grafico" style="width:100%;height:95vh"></div><script>'+js+'</script><script>Plotly.newPlot("grafico",'+json(input.data)+','+json(input.layout||{})+',{responsive:true});</script></html>';
          return save(input.path,new Blob([html],{type:'text/html'}),signal,'html',requestRoot);
        }finally{releaseSources('plotly')}
      }
      case 'motores.markdown':{
        const marked=await load('marked','marked');
        // Treat Markdown as data: raw HTML is escaped and only passive document markup is exported.
        const renderer=new marked.Renderer(); renderer.html=text=>escapeHtml(text);
        renderer.image=(href,title,text)=>'<span class="image-label">'+escapeHtml(text||'Imagen')+'</span>';
        const body=marked.parse(String(input.source??''),{renderer,sanitize:true,headerIds:false,mangle:false});
        const html=htmlDocument(input.title||'Documento Markdown',body,'body{max-width:920px;margin:2rem auto;padding:0 1rem;font:17px/1.65 system-ui;color:#17233a}pre{background:#edf1f5;padding:1rem;overflow:auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cbd5e1;padding:.4rem}blockquote{border-left:3px solid #64748b;margin-left:0;padding-left:1rem}');
        return save(input.path,new Blob([html],{type:'text/html'}),signal,'html',requestRoot,'documento.html');
      }
      case 'motores.formula':{
        const tex=String(input.tex??input.formula??input.latex??''); if(!tex.trim())throw Error('Indica una fórmula LaTeX');
        const math=await mathEngine(); signal?.throwIfAborted();
        const wrapper=await math.tex2svgPromise(tex,{display:input.display!==false});
        if(wrapper.querySelector('[data-mml-node="merror"]'))throw Error(wrapper.textContent||'Fórmula LaTeX inválida');
        const svg=wrapper.querySelector('svg'); if(!svg)throw Error('MathJax no produjo SVG');
        svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
        // The SVG is a vector document; strip executable and external navigation attributes.
        for(const node of svg.querySelectorAll('script,foreignObject'))node.remove();
        for(const node of [svg,...svg.querySelectorAll('*')])for(const attr of [...node.attributes])if(/^on/i.test(attr.name)||(/(?:^|:)href$/i.test(attr.name)&&!attr.value.startsWith('#')))node.removeAttribute(attr.name);
        const xml=new XMLSerializer().serializeToString(svg);
        return save(input.path,new Blob([xml],{type:'image/svg+xml'}),signal,'svg',requestRoot,'formula.svg');
      }
      case 'motores.resaltar':{
        const lang=String(input.language||'javascript').toLowerCase(); const prism=await prismEngine(lang);
        const data=await sources('prismjs');
        try{
          const highlighted=prism.highlight(String(input.source??''),prism.languages[lang],lang);
          const html=htmlDocument(input.title||'Código fuente','<pre class="language-'+lang+'"><code class="language-'+lang+'">'+highlighted+'</code></pre>',data['prism.css']+'\nbody{margin:2rem;background:#fff}pre{white-space:pre-wrap;overflow-wrap:anywhere}');
          return save(input.path,new Blob([html],{type:'text/html'}),signal,'html',requestRoot,'codigo.html');
        }finally{releaseSources('prismjs')}
      }
      case 'motores.editar':{
        const name=String(input.filename||'archivo.txt').split(/[\\/]/).pop();
        if(!name||name==='.'||name==='..')throw Error('Nombre de archivo inválido');
        return save(input.path,new Blob([String(input.source??'')],{type:'text/plain;charset=utf-8'}),signal,'text',requestRoot,name);
      }
      case 'motores.mapa_fuente':{
        const sm=await load('source-map-js','MDVSourceMap');
        if(input.map){
          const consumer=new sm.SourceMapConsumer(typeof input.map==='string'?JSON.parse(input.map):input.map);
          try{
            const positions=(input.positions||[]).map(p=>({...p,original:consumer.originalPositionFor({line:Number(p.line),column:Number(p.column)})}));
            return {sources:consumer.sources,positions};
          }finally{consumer.destroy?.()}
        }
        if(!Array.isArray(input.mappings))throw Error('Indica map y positions, o mappings para generar un mapa');
        const generator=new sm.SourceMapGenerator({file:String(input.filename||'bundle.js')});
        for(const mapping of input.mappings){signal?.throwIfAborted();generator.addMapping(mapping)}
        for(const [name,source] of Object.entries(input.sourcesContent||{}))generator.setSourceContent(name,String(source));
        const map=generator.toJSON();
        if(input.path)return {...await save(input.path,new Blob([JSON.stringify(map)],{type:'application/json'}),signal,'text',requestRoot,'bundle.js.map'),map};
        return {map};
      }
      case 'motores.animacion':{
        const scene=input.scene;if(!scene||!Array.isArray(scene.layers)||!scene.layers.length)throw Error('Indica una escena con layers');
        const positive=(n,def)=>{n=n===undefined?def:Number(n);if(!Number.isFinite(n)||n<=0)throw Error('Dimensión o duración inválida');return n};
        const finite=(n,def)=>{n=n===undefined?def:Number(n);if(!Number.isFinite(n))throw Error('Coordenada inválida');return n};
        const normalized={width:positive(scene.width,640),height:positive(scene.height,360),background:String(scene.background||'#15253d'),layers:scene.layers.map((l,i)=>({
          text:String(l.text??''),x:finite(l.x,20),y:finite(l.y,20),width:positive(l.width,110),height:positive(l.height,80),color:String(l.color||'#60a5fa'),textColor:String(l.textColor||'#ffffff'),radius:finite(l.radius,10),
          keyframes:l.keyframes||{x:[0,120],opacity:[0.5,1]},duration:positive(l.duration,2),delay:finite(l.delay,0),repeat:l.repeat==='infinite'?'infinite':Math.max(0,finite(l.repeat,0)),ease:l.ease||'easeInOut',repeatType:l.repeatType||'reverse'}))};
        const motion=await sources('motion');
        try{
          const config=JSON.stringify(normalized).replace(/</g,'\\u003c');
          const lib=motion[metadata('motion').main].replace(/<\/script/gi,'<\\/script');
          const runtime=`const scene=${config};const stage=document.getElementById('stage');stage.style.width=scene.width+'px';stage.style.height=scene.height+'px';stage.style.background=scene.background;let controls=[];const layers=scene.layers.map(l=>{const el=document.createElement('div');Object.assign(el.style,{position:'absolute',display:'grid',placeItems:'center',left:l.x+'px',top:l.y+'px',width:l.width+'px',height:l.height+'px',background:l.color,color:l.textColor,borderRadius:l.radius+'px',whiteSpace:'pre-wrap',textAlign:'center'});el.textContent=l.text;stage.append(el);return el});function play(){controls.forEach(c=>c.cancel());controls=scene.layers.map((l,i)=>Motion.animate(layers[i],l.keyframes,{duration:l.duration,delay:l.delay,repeat:l.repeat==='infinite'?Infinity:l.repeat,ease:l.ease,repeatType:l.repeatType}));document.getElementById('state').textContent='En reproducción';}document.getElementById('play').onclick=play;document.getElementById('pause').onclick=()=>{controls.forEach(c=>c.pause());document.getElementById('state').textContent='Pausa'};document.getElementById('resume').onclick=()=>{controls.forEach(c=>c.play());document.getElementById('state').textContent='En reproducción'};document.getElementById('reset').onclick=()=>{controls.forEach(c=>c.cancel());controls=[];document.getElementById('state').textContent='Inicio'};`;
          const html=htmlDocument(input.title||'Animación','<div class="controls"><button id="play">Reproducir</button> <button id="pause">Pausa</button> <button id="resume">Continuar</button> <button id="reset">Reiniciar</button> <span id="state">Inicio</span></div><div id="stage"></div><script>'+lib+'</script><script>'+runtime+'</script>','body{background:#f0f3f8;color:#182a42;font:16px system-ui;margin:1rem}.controls{margin-bottom:1rem}#stage{position:relative;overflow:hidden;max-width:100%;margin:auto;border-radius:10px}',true);
          return save(input.path,new Blob([html],{type:'text/html'}),signal,'html',requestRoot,'animacion.html');
        }finally{releaseSources('motion')}
      }
      case 'motores.react':{
        if(typeof mdvCompileProject!=='function')throw Error('Compilador esbuild no disponible');
        if(!input.files||typeof input.files!=='object'||Array.isArray(input.files)||!Object.values(input.files).every(x=>typeof x==='string'))throw Error('Indica files como mapa de rutas y código JSX/TSX');
        const data=await sources('react-stack');
        try{
          const files=Object.fromEntries(Object.entries(data).filter(([name])=>name.startsWith('node_modules/')&&/\.(?:[cm]?js|json)$/.test(name)));
          Object.assign(files,input.files);
          const out=await mdvCompileProject(files,String(input.entry||'main.jsx'),true);signal?.throwIfAborted();
          const javascript=('(async()=>{\n'+out.code+'\n})().catch(error=>{document.getElementById("root").textContent=String(error);throw error;});').replace(/<\/script/gi,'<\\/script');
          const css=String(input.css||'body{font:16px system-ui;margin:2rem;color:#17233a}button{font:inherit;padding:.5rem 1rem}').replace(/<\/style/gi,'<\\/style');
          const html=htmlDocument(input.title||'Aplicación React','<div id="root"></div><script>'+javascript+'</script>',css,true);
          return {...await save(input.path,new Blob([html],{type:'text/html'}),signal,'html',requestRoot,'aplicacion-react.html'),testedFiles:out.testedFiles.filter(x=>!x.startsWith('node_modules/')),engine:'React + esbuild'};
        }finally{releaseSources('react-stack')}
      }
      case 'motores.css':{
        const {postcss,valueParser}=await load('postcss-stack','MDVCss');
        let root;
        try{root=postcss.parse(String(input.source??''),{from:input.filename||'estilo.css'})}catch(e){return {ok:false,errors:[{message:e.reason||e.message,line:e.line,column:e.column}]};}
        const changes=[];
        const values=input.variables||{},rename=input.renameProperties||{},remove=new Set(input.removeProperties||[]);
        root.walkDecls(decl=>{
          signal?.throwIfAborted();
          if(remove.has(decl.prop)){changes.push({remove:decl.prop,line:decl.source?.start?.line});decl.remove();return;}
          if(Object.prototype.hasOwnProperty.call(rename,decl.prop)){const before=decl.prop;decl.prop=String(rename[before]);changes.push({from:before,to:decl.prop});}
          const parsed=valueParser(decl.value);parsed.walk(node=>{if(node.type!=='function'||node.value!=='var')return;const name=node.nodes[0]?.value;if(Object.prototype.hasOwnProperty.call(values,name)){node.type='word';node.value=String(values[name]);delete node.nodes;changes.push({variable:name,to:node.value});return false}});decl.value=parsed.toString();
        });
        const css=root.toString(); const rules=[];root.walkRules(rule=>rules.push({selector:rule.selector,line:rule.source?.start?.line}));
        return {...await save(input.path,new Blob([css],{type:'text/css'}),signal,'text',requestRoot,'estilo.css'),ok:true,css,changes,rules};
      }
      default:throw Error('Motor desconocido: '+req.id);
    }
  }
  async function run(req,signal){
    const tracked=req?.id&&req.id!=='motores.catalogo'&&Object.prototype.hasOwnProperty.call(specs,req.id);
    try{const value=await runOriginal(req,signal);if(tracked)g.MDVSERTime?.recordShared(req.id,{kind:'forja',ok:value?.ok!==false&&value?.persistente!==false});return value;}
    catch(e){if(tracked&&e.name==='Error'&&!e.message.includes('Entrada de '))e.message+=' · Entrada de '+req.id+': {'+specs[req.id].join(', ')+'} (? = opcional)';if(tracked)g.MDVSERTime?.recordShared(req.id,{kind:'forja',ok:false,cancelled:signal?.aborted||e.name==='AbortError'});throw e;}
  }
  g.MDVMotores={catalog,run,directList:()=>Object.entries(specs).map(([id,args])=>({id,args,available:!['motores.compilar','motores.react'].includes(id)||typeof mdvCompileProject==='function'})),load,editorEngine};
})(globalThis);

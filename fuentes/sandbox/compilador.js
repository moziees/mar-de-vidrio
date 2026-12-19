
/* Compilador local real, cargado a demanda; no requiere Babel ni red. */
let mdvCompilerP=null, mdvCompilerGeneration=0, mdvCompilerActive=0;
function mdvCompilerScript(path){
  return new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src=path;s.async=true;
    s.onload=()=>{s.remove();resolve()};s.onerror=()=>{s.remove();reject(Error('Motor local ausente: '+path))};
    document.head.appendChild(s);
  });
}
async function mdvEnsureCompiler(){
  if(!mdvCompilerP){
    const generation=mdvCompilerGeneration;
    mdvCompilerP=(async()=>{
      if(!globalThis.esbuild)await mdvCompilerScript('vendor/esbuild/browser.min.js');
      if(!globalThis.MDV_ESBUILD_WASM_B64)await mdvCompilerScript('vendor/esbuild/esbuild-wasm-bytes.js');
      if(generation!==mdvCompilerGeneration)throw Error('Compilación detenida');
      const chunks=globalThis.MDV_ESBUILD_WASM_B64;
      if(!chunks||!chunks.length)throw Error('Binario esbuild ausente');
      const size=chunks.reduce((n,x)=>n+Math.floor(x.length*3/4)-(x.endsWith('==')?2:x.endsWith('=')?1:0),0);
      const bytes=new Uint8Array(size);let offset=0;
      for(const chunk of chunks){const raw=atob(chunk);for(let i=0;i<raw.length;i++)bytes[offset++]=raw.charCodeAt(i);}
      delete globalThis.MDV_ESBUILD_WASM_B64;
      const wasmModule=await WebAssembly.compile(bytes);
      if(generation!==mdvCompilerGeneration)throw Error('Compilación detenida');
      await globalThis.esbuild.initialize({wasmModule,worker:true});
      if(generation!==mdvCompilerGeneration){await globalThis.esbuild.stop();throw Error('Compilación detenida');}
      return globalThis.esbuild;
    })().catch(e=>{if(generation===mdvCompilerGeneration)mdvCompilerP=null;throw e;});
  }
  return mdvCompilerP;
}
function mdvStopCompiler(){
  if(!mdvCompilerActive)return false;
  mdvCompilerGeneration++;mdvCompilerP=null;
  try{globalThis.esbuild?.stop()}catch(_){}
  return true;
}
function mdvCompilerPath(path){
  const parts=[];
  for(const p of String(path).split('/')){if(!p||p==='.')continue;if(p==='..'){if(!parts.length)throw Error('Dependencia fuera del proyecto');parts.pop()}else parts.push(p);}
  return parts.join('/');
}
async function mdvCompileProject(files,entry,details=false){
  const generation=mdvCompilerGeneration;mdvCompilerActive++;
  try{
    const engine=await mdvEnsureCompiler();
    if(generation!==mdvCompilerGeneration)throw Error('Compilación detenida');
    const has=p=>Object.prototype.hasOwnProperty.call(files,p);
    const included=new Set();
    const ext=['','.ts','.tsx','.js','.jsx','.mjs','.cjs','.mts','.cts','.json'];
    const find=p=>ext.map(e=>p+e).concat(ext.slice(1).map(e=>p+'/index'+e)).find(has);
    const resolve=(name,from)=>{
      if(/^\.\.?\//.test(name)){
        const base=from.includes('/')?from.slice(0,from.lastIndexOf('/')+1):'';
        return find(mdvCompilerPath(base+name));
      }
      if(/^[/\\]|^[\w+.-]+:/.test(name))return undefined;
      // Paquetes locales declarados explícitamente; ninguna instalación automática.
      let dir=from.includes('/')?from.slice(0,from.lastIndexOf('/')):'';
      for(;;){
        const p=mdvCompilerPath((dir?dir+'/':'')+'node_modules/'+name);
        if(has(p+'/package.json')){
          const meta=JSON.parse(files[p+'/package.json']);included.add(p+'/package.json');
          for(const candidate of [meta.module,meta.main,'index.js'])if(typeof candidate==='string'){
            const rel=mdvCompilerPath(p+'/'+candidate);
            if(rel.startsWith(p+'/')){const found=find(rel);if(found)return found;}
          }
        }
        const found=find(p);if(found)return found;
        if(!dir)break;dir=dir.includes('/')?dir.slice(0,dir.lastIndexOf('/')):'';
      }
    };
    const plugin={name:'mdv-files',setup(build){
      build.onResolve({filter:/.*/},args=>{
        const path=args.kind==='entry-point'?(has(args.path)?args.path:undefined):resolve(args.path,args.importer);
        if(!path)return {errors:[{text:'Dependencia no incluida: '+args.path+' (desde '+(args.importer||'entrada')+')'}]};
        return {path,namespace:'mdv-files'};
      });
      build.onLoad({filter:/.*/,namespace:'mdv-files'},args=>{
        included.add(args.path);
        const extension=args.path.split('.').pop().toLowerCase();
        const loader=({ts:'ts',mts:'ts',cts:'ts',tsx:'tsx',jsx:'jsx',json:'json'})[extension]||'js';
        return {contents:files[args.path],loader};
      });
    }};
    const result=await engine.build({entryPoints:[entry],bundle:true,write:false,platform:'browser',format:'cjs',target:'es2020',supported:{'dynamic-import':false},logLevel:'silent',plugins:[plugin]});
    if(generation!==mdvCompilerGeneration)throw Error('Compilación detenida');
    if(result.outputFiles.length!==1)throw Error('Salida de compilación inesperada');
    const code='const module={exports:{}}; const exports=module.exports;\n'+result.outputFiles[0].text+'\nif(module.exports&&typeof module.exports.then==="function")await module.exports; else if(module.exports?.default&&typeof module.exports.default.then==="function")await module.exports.default;';
    return details?{code,testedFiles:[...included]}:code;
  }finally{mdvCompilerActive--;}
}
async function mdvCompileTs(code,label){
  const name=/\.tsx$/i.test(label||'')?'entrada.tsx':'entrada.ts';
  return mdvCompileProject({[name]:code},name);
}

/* Motor de la consola en segundo plano.
   Corre fuera del hilo principal: la interfaz no se congela aunque el
   script tarde, y se puede detener con «Parar» (termina el worker). */
let __py = null, __sqlDb = null, __sqlMod = null, __cur = null, __allowNet = false;
function __local(path){try{return new URL(path,self.__MDV_BASE||self.location.href).href}catch(_){return path}}
const __CDN = {
  babel:[__local('vendor/babel/babel.min.js'),'https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js','https://unpkg.com/@babel/standalone@7.26.4/babel.min.js'],
  pyodide:[__local('vendor/pyodide/pyodide.js'),'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js','https://unpkg.com/pyodide@0.26.4/full/pyodide.js'],
  sqljs:[__local('vendor/sqljs/sql-wasm.js'),'https://cdn.jsdelivr.net/npm/sql.js@1.11.0/dist/sql-wasm.js','https://unpkg.com/sql.js@1.11.0/dist/sql-wasm.js']
};
function __esCasa(u){try{return new URL(u).origin===new URL(self.__MDV_BASE||self.location.href).origin}catch(_){return false}}
function __dirOf(url){return url.slice(0,url.lastIndexOf('/')+1);}
function __importFirst(urls,label){
  let last=null, skippedNet=false;
  for(const url of urls){
    /* Sin red solo se salta lo de FUERA: lo de tu propio servidor de la casa (mismo origen) sí se carga. */
    if(/^https?:/i.test(url)&&!__allowNet&&!__esCasa(url)){skippedNet=true;continue;}
    try{self.importScripts(url);return url}catch(e){last=e}
  }
  if(skippedNet&&!__allowNet)throw new Error('MDV_NEED_NET:'+label);
  throw new Error('No se pudo cargar '+label+(last?': '+(last.message||last):''));
}
const __PREP = 'import ast as _ast\n' +
  'def _mdv_prepare(s):\n' +
  '    t = _ast.parse(s)\n' +
  '    if t.body and isinstance(t.body[-1], _ast.Expr):\n' +
  '        t.body[-1] = _ast.Assign(targets=[_ast.Name(id="__mdv_res", ctx=_ast.Store())], value=t.body[-1].value)\n' +
  '        _ast.fix_missing_locations(t)\n' +
  '        return (_ast.unparse(t), True)\n' +
  '    return (s, False)\n' +
  '_mdv_prepare\n';
function __post(m){ self.postMessage(Object.assign({id: __cur}, m)); }
async function __babel(code, isTsx){
  if(!self.Babel){ __post({type:'note', text:'Cargando el transpilador de TypeScript…'}); __importFirst(__CDN.babel,'Babel/TypeScript'); }
  return self.Babel.transform(code, {
    filename: isTsx ? 'archivo.tsx' : 'archivo.ts',
    presets: [['typescript', isTsx ? {isTSX:true, allExtensions:true} : {}]],
    sourceType: 'module'
  }).code;
}
async function __pyodide(){
  if(__py) return __py;
  let pySrc='';
  if(!self.loadPyodide){ __post({type:'note', text:'Cargando el motor de Python (Pyodide)…'}); pySrc=__importFirst(__CDN.pyodide,'Pyodide'); }
  __py = await self.loadPyodide({indexURL: __dirOf(pySrc||__CDN.pyodide[0])});
  __py.setStdout({batched:(s)=>__post({type:'out', text:String(s)})});
  __py.setStderr({batched:(s)=>__post({type:'err', text:String(s)})});
  return __py;
}
async function __projectPython(code,project){
 const py=await __pyodide(),fs=py.FS;
 const root=py.runPython("(__import__('tempfile').mkdtemp(prefix='mdv_'))"),cwd=fs.cwd();
 try{
  for(const dir of project.dirs)fs.mkdirTree(root+'/'+dir);
  for(const item of project.files)fs.writeFile(root+'/'+item.path,new Uint8Array(await item.file.arrayBuffer()));
  fs.chdir(root);
  const hashCode="import os, hashlib, zipfile, io\ndef _mdv_inventory(root):\n result={}\n for folder,dirs,files in os.walk(root):\n  dirs[:]=[d for d in dirs if d!='__pycache__' and not os.path.islink(os.path.join(folder,d))]\n  for name in files:\n   p=os.path.join(folder,name)\n   if os.path.isfile(p) and not os.path.islink(p):\n    with open(p,'rb') as f: result[os.path.relpath(p,root)]=hashlib.file_digest(f,'sha256').digest()\n return result";
  const ns=py.toPy({root});
  try{
   py.runPython(hashCode+"\noriginal=_mdv_inventory(root)",{globals:ns});
   const result=await __python(code);
   const changed=py.runPython("current=_mdv_inventory(root)\nchanged=[p for p in current if current[p]!=original.get(p)]\nremoved=sorted(original.keys()-current.keys())\nlen(changed)",{globals:ns});
   const removed=py.runPython("'\\n'.join(removed)",{globals:ns});
   if(changed){
    const archive=py.runPython("buf=io.BytesIO()\nwith zipfile.ZipFile(buf,'w',zipfile.ZIP_DEFLATED) as out:\n for p in changed: out.write(os.path.join(root,p),p)\nbuf.getvalue()",{globals:ns});
    try{result.archive=archive.toJs().slice()}finally{archive.destroy()}
   }
   result.removed=removed;return result
  }finally{ns.destroy()}
 }finally{fs.chdir(cwd);py.globals.set('_mdv_cleanup_path',root);py.runPython("import shutil as _mdv_shutil; _mdv_shutil.rmtree(_mdv_cleanup_path,ignore_errors=True); del _mdv_cleanup_path")}
}


async function __nativeProjectPython(code, handle){
  const py=await __pyodide(), fs=py.FS;
  const root='/mdv_workspace_'+Date.now().toString(36), cwd=fs.cwd();
  let nativefs=null;
  try{
    nativefs=await py.mountNativeFS(root,handle);
    fs.chdir(root);
    const result=await __python(code);
    await nativefs.syncfs();
    result.native=true;
    return result;
  }finally{
    try{fs.chdir(cwd)}catch(_){}
    try{if(nativefs)fs.unmount(root)}catch(_){}
    try{fs.rmdir(root)}catch(_){}
  }
}
async function __projectPythonReadOnly(code,project){
  const py=await __pyodide(), fs=py.FS;
  const root=py.runPython("(__import__('tempfile').mkdtemp(prefix='mdv_ro_'))"),cwd=fs.cwd();
  let mounted=false;
  try{
    const workerfs=fs.filesystems?.WORKERFS;
    if(!workerfs)throw Error('WORKERFS no disponible para proyecto grande.');
    fs.mount(workerfs,{blobs:project.files.map(item=>({name:item.path,data:item.file}))},root);
    mounted=true;fs.chdir(root);
    const result=await __python(code);result.readOnlyLarge=true;return result;
  }finally{
    try{fs.chdir(cwd)}catch(_){}
    try{if(mounted)fs.unmount(root)}catch(_){}
    try{fs.rmdir(root)}catch(_){}
  }
}

/* Consola con los adjuntos del chat montados: se copian a una carpeta temporal,
   se entra en ella y se ejecuta el codigo ahi. Asi la IA puede abrir y analizar
   los ficheros con Python normal (os.listdir, open(...).read()...). */
async function __pythonConArchivos(code, files){
  const py = await __pyodide(), fs = py.FS;
  const root = py.runPython("(__import__('tempfile').mkdtemp(prefix='mdv_adj_'))");
  const cwd = fs.cwd();
  let mounted=false;
  try{
    const workerfs=fs.filesystems?.WORKERFS;
    if(!workerfs)throw Error('WORKERFS no disponible: usa las operaciones de lectura por bloques range/scan.');
    fs.mount(workerfs,{blobs:files.map(item=>({name:item.path,data:item.file}))},root);
    mounted=true;
    fs.chdir(root);
    return await __python(code);
  }finally{
    try{ fs.chdir(cwd); }catch(e){}
    if(mounted)fs.unmount(root);
    fs.rmdir(root);
  }
}
async function __python(code){
  const py = await __pyodide();
  let src = code, wantEcho = false;
  try{
    const fn = await py.runPythonAsync(__PREP);
    const r = fn(code);
    src = r[0]; wantEcho = !!r[1];
  }catch(_){ wantEcho = false; src = code; }
  await py.runPythonAsync(src);
  let echo = null;
  if(wantEcho){
    try{ const rep = await py.runPythonAsync('repr(__mdv_res)'); if(rep && rep !== 'None') echo = String(rep); }
    catch(_){}
  }
  return {echo: echo};
}
async function __sql(code){
  let sqlSrc='';
  if(!self.initSqlJs){ __post({type:'note', text:'Cargando el motor SQL (sql.js)…'}); sqlSrc=__importFirst(__CDN.sqljs,'sql.js'); }
  if(!__sqlMod) __sqlMod = await self.initSqlJs({locateFile: f => __dirOf(sqlSrc||__CDN.sqljs[0]) + f});
  if(!__sqlDb) __sqlDb = new __sqlMod.Database();
  const res = __sqlDb.exec(code);
  const dec = new TextDecoder();
  return (res || []).map(r => ({
    columns: (r.columns || []).map(String),
    values: (r.values || []).map(row => row.map(v => {
      if(v === null || v === undefined) return null;
      if(v instanceof Uint8Array) return dec.decode(v);
      return String(v);
    }))
  }));
}
self.onmessage = async (ev) => {
  const d = ev.data || {};
  const id = d.id;
  __cur = id; __allowNet = !!d?.payload?.allowNet;
  try{
    if(d.op === 'babel'){ const out = await __babel(d.payload.code, d.payload.isTsx); __post({id, type:'done', ok:true, out}); return; }
    if(d.op === 'python'){ const arch = d.payload.archivos ? (Array.isArray(d.payload.archivos) ? d.payload.archivos : (d.payload.archivos.files || [])) : null; const r = arch && arch.length ? await __pythonConArchivos(d.payload.code,arch) : (d.payload.nativeHandle ? await __nativeProjectPython(d.payload.code,d.payload.nativeHandle) : (d.payload.project ? (d.payload.project.readOnlyLarge ? await __projectPythonReadOnly(d.payload.code,d.payload.project) : await __projectPython(d.payload.code,d.payload.project)) : await __python(d.payload.code))); __post({id, type:'done', ok:true, ...r}); return; }
    if(d.op === 'sql'){ const res = await __sql(d.payload.code); __post({id, type:'done', ok:true, results:res}); return; }
    __post({id, type:'done', ok:false, error:'operación desconocida', kind:'engine'});
  }catch(err){
    const msg = String((err && err.message) || err);
    const engine = /Failed to load|importScripts|NetworkError|network error|ERR_/i.test(msg);
    __post({id, type:'done', ok:false, error:msg, kind: engine ? 'engine' : 'code'});
  }
};

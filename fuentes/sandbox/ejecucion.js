

/* --- Motor en segundo plano (Web Worker) ---
   Pyodide, sql.js y Babel viven en un worker: la interfaz nunca se congela
   y se puede cortar la ejecución con «Parar» (termina el worker). */
const WORKER_SRC = (document.getElementById('srcWorker') || {}).textContent || '';
let mdvWorker = null, mdvWorkerUrl = null, mdvWorkerState = 'new';
let mdvSeq = 0, mdvJob = null;
const mdvPending = new Map();
function workerUsable(){ return !!WORKER_SRC && typeof Worker !== 'undefined'; }
function getWorker(){
  if(mdvWorkerState === 'dead') return null;
  if(mdvWorker) return mdvWorker;
  try{
    const mdvBase = new URL('.', location.href).href;
    mdvWorkerUrl = URL.createObjectURL(new Blob(['self.__MDV_BASE='+JSON.stringify(mdvBase)+';\n', WORKER_SRC], {type:'text/javascript'}));
    const w = new Worker(mdvWorkerUrl);
    w.onmessage = onWorkerMessage;
    w.onerror = () => { failWorker('El motor en segundo plano no pudo arrancar'); };
    mdvWorker = w; mdvWorkerState = 'ok';
    return w;
  }catch(e){
    mdvWorkerState = 'dead';
    return null;
  }
}
function onWorkerMessage(ev){
  const d = ev.data || {};
  if(d.type === 'note'){ print(String(d.text || ''), 'dim'); return; }
  const p = mdvPending.get(d.id);
  if(!p) return;
  if(d.type === 'out'){ if(p.onOut) p.onOut(String(d.text || '')); return; }
  if(d.type === 'err'){ if(p.onErr) p.onErr(String(d.text || '')); return; }
  if(d.type === 'done'){ mdvPending.delete(d.id); if(mdvJob === d.id) mdvJob = null; p.resolve(d); }
}
function failWorker(msg){
  mdvWorkerState = 'dead';
  if(mdvWorker){ try{ mdvWorker.terminate(); }catch(_){} }
  if(mdvWorkerUrl){ try{ URL.revokeObjectURL(mdvWorkerUrl); }catch(_){} }
  mdvWorker = null; mdvWorkerUrl = null; mdvJob = null;
  for(const p of mdvPending.values()) p.resolve({ok:false, error:msg, kind:'engine'});
  mdvPending.clear();
}
/* Devuelve null si no hay worker (se usa el repliegue al hilo principal). */
function workerCall(op, payload, onOut, onErr){
  const w = getWorker();
  if(!w) return Promise.resolve(null);
  const id = ++mdvSeq;
  mdvJob = id;
  return new Promise(resolve => {
    mdvPending.set(id, {resolve, onOut, onErr});
    try{ w.postMessage({id, op, payload}); }
    catch(e){ mdvPending.delete(id); mdvJob = null; resolve({ok:false, error:String(e && e.message || e), kind:'engine'}); }
  });
}
function stopWorker(){
  const compilerStopped=typeof mdvStopCompiler==='function'&&mdvStopCompiler();
  if(!mdvJob && !mdvPending.size) return !!compilerStopped;
  if(mdvWorker){ try{ mdvWorker.terminate(); }catch(_){} }
  if(mdvWorkerUrl){ try{ URL.revokeObjectURL(mdvWorkerUrl); }catch(_){} }
  mdvWorker = null; mdvWorkerUrl = null; mdvJob = null; mdvWorkerState = 'new';
  for(const p of mdvPending.values()) p.resolve({ok:false, error:'detenida', stopped:true});
  mdvPending.clear();
  return true;
}

/* --- Motores --- */
const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
function fmt(v){ if(typeof v==='object'){ try{ return JSON.stringify(v); }catch(_){ return String(v); } } return String(v); }
/* print para el código del usuario: acepta varios argumentos (print("a", 1)) */
function userPrint(...a){ if(a.length===1 && a[0] && typeof a[0]==='object') printRich(a[0]); else print(a.map(fmt).join(' ')); }
/* --- Sandbox real de la consola de la IA ---
   El código de la IA ya no corre en el hilo principal: se ejecuta en un
   Worker dedicado por ejecución (srcSandbox), sin DOM, sin las claves ni los
   datos de la app. Solo imprime por mensajes y pide fetch, que pasa por el
   interruptor de internet. «Parar» termina el worker de forma real. */
const SANDBOX_SRC = (document.getElementById('srcSandbox') || {}).textContent || '';
let aiSandboxWorker = null, aiSandboxUrl = null, aiSandboxCancel = null;
const aiSandboxRequests = new Map();
async function aiConsoleFetch(resource, init){
  let url = '';
  try{ url = new URL(typeof resource === 'string' ? resource : (resource && resource.url) || '', location.href).href; }
  catch(_){ throw new Error('URL no válida en fetch'); }
  const target = new URL(url);
  if(!['http:', 'https:', 'data:'].includes(target.protocol)) throw new Error('Protocolo no permitido en el sandbox');
  const local = target.protocol === 'data:' || (location.origin !== 'null' && target.origin === location.origin);
  if(!local){
    if(webMode === 'off') throw new Error('Internet desactivado: activa «Preguntar» o «Automático» para que la consola pueda salir');
    if(webMode === 'ask'){
      const ok = await requestWebAccess('url', 'Consola de la IA: ' + hostOf(url));
      if(!ok) throw new Error('El usuario no autorizó esa conexión');
    }
  }
  if(init?.signal?.aborted) throw new DOMException('Cancelada','AbortError');
  if(!local && webMode === 'off') throw new Error('Internet desactivado');
  return fetch(url, {...init, credentials:'omit', redirect:'error'});
}
function aiSandboxFetch(d, w){
  const ctl = new AbortController();
  aiSandboxRequests.set(ctl,w);
  aiConsoleFetch(d.url, {method:d.method, headers:d.headers, body:d.body, signal:ctl.signal})
    .then(async res => {
      const text = await res.text();
      const headers = {}; res.headers.forEach((v, k) => { headers[k] = v; });
      try{ w.postMessage({type:'fetch-res', id:d.id, ok:true, status:res.status, statusText:res.statusText, headers, body:text}); }catch(_){}
    })
    .catch(e => { try{ w.postMessage({type:'fetch-res', id:d.id, ok:false, error:String(e && e.message || e)}); }catch(_){} })
    .finally(()=>aiSandboxRequests.delete(ctl));
}
function stopAiSandbox(){
  if(!aiSandboxWorker) return false;
  const c = aiSandboxCancel; aiSandboxCancel = null;
  if(c) c();
  return true;
}
// En las pruebas de trabajo local se crea un origen opaco con CSP, sin fetch ni P2P.
function runJsHermetic(code){
  return new Promise(resolve=>{
    const frame=document.createElement('iframe');frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');
    const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');let ended=false;
    function finish(ok){if(ended)return;ended=true;window.removeEventListener('message',receive);frame.remove();aiSandboxWorker=null;aiSandboxCancel=null;resolve(ok);}
    function receive(ev){if(ev.source!==frame.contentWindow||ev.data?.token!==token)return;const d=ev.data.data||{};
      if(d.type==='print'){const args=d.args||[];if(args.length===1&&args[0]&&typeof args[0]==='object')printRich(args[0],d.cls||'');else print((d.prefix||'')+args.map(fmt).join(' '),d.cls||'');}
      if(d.type==='done')finish(!!d.ok);
    }
    window.addEventListener('message',receive);aiSandboxWorker=frame;aiSandboxCancel=()=>finish(false);
    const encode=x=>JSON.stringify(x).replace(/</g,'\\u003c');
    const body=`const token=${encode(token)},source=${encode(SANDBOX_SRC)},code=${encode(code)};const send=data=>parent.postMessage({token,data},'*');try{const u=URL.createObjectURL(new Blob([source],{type:'text/javascript'})),w=new Worker(u);w.onmessage=e=>{const d=e.data||{};if(d.type==='fetch'){w.postMessage({type:'fetch-res',id:d.id,ok:false,error:'Red desactivada en prueba local'});return;}if(d.type==='p2p-send'){w.terminate();send({type:'print',args:['P2P no disponible en prueba local'],cls:'err'});send({type:'done',ok:false});return;}send(d);};w.onerror=e=>{send({type:'print',args:[e.message||'Fallo de worker'],cls:'err'});send({type:'done',ok:false});};w.postMessage({type:'run',code});}catch(e){send({type:'print',args:[e.message],cls:'err'});send({type:'done',ok:false});}`;
    frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\' blob:; worker-src blob:; connect-src \'none\'"><script>'+body+'</scr'+'ipt>';
    document.body.append(frame);
  });
}
function runJsSandbox(code,isolated=false){
  if(aiSandboxWorker){ print('[ERROR] Ya hay una ejecución del sandbox activa. Detén o termina esa tarea antes de iniciar otra.', 'err'); return Promise.resolve(false); }
  if(!SANDBOX_SRC || typeof Worker === 'undefined'){
    print('[ERROR] Este navegador no permite el sandbox aislado de la IA (workers).', 'err');
    return Promise.resolve(false);
  }
  if(isolated)return runJsHermetic(code);
  return new Promise(resolve => {
    let w, url;
    try{
      url = URL.createObjectURL(new Blob([SANDBOX_SRC], {type:'text/javascript'}));
      w = new Worker(url);
    }catch(e){
      print('[ERROR] No se pudo crear el sandbox de la IA: ' + (e && e.message || e), 'err');
      resolve(false); return;
    }
    aiSandboxWorker = w; aiSandboxUrl = url;
    let p2pOff = null;
    if(window.mdvP2P && typeof window.mdvP2P.on === 'function'){
      p2pOff = window.mdvP2P.on('*', (data, meta) => {
        try{ w.postMessage({type:'p2p-event', channel:meta?.channel || 'game', data, meta:{peer:meta?.peer || ''}}); }catch(_){}
      });
    }
    let finished = false;
    const finish = ok => {
      if(finished) return;
      finished = true;
      aiSandboxCancel = null;
      if(p2pOff){ try{p2pOff()}catch(_){} p2pOff=null; }
      for(const [ctl,owner] of aiSandboxRequests){ if(owner===w){ctl.abort();aiSandboxRequests.delete(ctl);} }
      try{ w.terminate(); }catch(_){}
      try{ URL.revokeObjectURL(url); }catch(_){}
      if(aiSandboxWorker === w){ aiSandboxWorker = null; aiSandboxUrl = null; }
      resolve(ok);
    };
    aiSandboxCancel = () => finish(false);
    w.onmessage = ev => {
      const d = ev.data || {};
      if(d.type === 'print'){
        const args = d.args || [];
        if(args.length === 1 && args[0] && typeof args[0] === 'object') printRich(args[0], d.cls || '');
        else print((d.prefix || '') + args.map(fmt).join(' '), d.cls || '');
      }else if(d.type === 'fetch'){
        aiSandboxFetch(d, w);
      }else if(d.type === 'p2p-send'){
        if(!window.mdvP2P || !window.mdvP2P.connected){ print('[ERROR] P2P: conecta una sala antes de enviar', 'err'); }
        else window.mdvP2P.send(d.channel, d.data).catch(e=>print('[ERROR] P2P: '+(e?.message||e),'err'));
      }else if(d.type === 'done'){
        finish(!!d.ok);
      }
    };
    w.onerror = e => { print('[ERROR] Sandbox de la IA: ' + (e && e.message || 'fallo en el worker'), 'err'); finish(false); };
    w.postMessage({type:'run', code});
  });
}
async function runJs(code, ai, isolated=false){
  if(ai) return await runJsSandbox(code,isolated);
  const oL=console.log, oE=console.error, oW=console.warn;
  console.log = (...a)=>{ if(a.length===1 && a[0] && typeof a[0]==='object') printRich(a[0]); else print(a.map(fmt).join(' ')); };
  console.error= (...a)=>{ if(a.length===1 && a[0] && typeof a[0]==='object') printRich(a[0],'err'); else print('[ERROR] '+a.map(fmt).join(' '), 'err'); };
  console.warn = (...a)=>{ if(a.length===1 && a[0] && typeof a[0]==='object') printRich(a[0],'warn'); else print('[WARN] '+a.map(fmt).join(' '), 'warn'); };
  let ok = true;
  try{
    const f = new AsyncFunction('print', code);
    await f(userPrint);
  }catch(e){
    ok = false;
    print('[ERROR] ' + (e && e.stack ? e.stack : e), 'err');
  }finally{
    console.log=oL; console.error=oE; console.warn=oW;
  }
  return ok;
}

/* TypeScript: transpila con Babel y ejecuta como JS */
let babelP = null;
async function ensureBabel(){
  if(window.Babel) return window.Babel;
  if(!babelP){
    babelP = (async()=>{
      print('Cargando el transpilador de TypeScript…','dim');
      await loadScriptLocalFirst(CDN.babel, 'el transpilador de TypeScript');
      if(!window.Babel) throw new Error('El transpilador cargó pero no está disponible');
      return window.Babel;
    })().catch(e=>{ babelP = null; throw e; });
  }
  return babelP;
}
async function runTsMain(code, label, ai, isolated=false){
  const Babel = await ensureBabel();
  const isTsx = /\.tsx$/i.test(String(label || ''));
  let js;
  try{
    js = Babel.transform(code, {
      filename: isTsx ? 'archivo.tsx' : 'archivo.ts',
      presets: [['typescript', isTsx ? {isTSX:true, allExtensions:true} : {}]],
      sourceType: 'module'
    }).code;
  }catch(e){
    print('[ERROR] TypeScript: ' + ((e && e.message) ? e.message : e), 'err');
    return false;
  }
  return await runJs(js, ai, isolated);
}
async function runTs(code, label, ai, isolated=false){
  // El motor completo ya viene en el paquete; el compilador anterior permanece como compatibilidad.
  if(typeof mdvCompileTs==='function'){
    try{const js=await mdvCompileTs(code,label);return await runJs(js,ai,isolated)}
    catch(e){print('[ERROR] TypeScript: '+e.message,'err');return false;}
  }
  const isTsx = /\.tsx$/i.test(String(label || ''));
  if(workerUsable()){
    let r = await workerCall('babel', {code, isTsx, allowNet:false});
    if(r && !r.ok && /MDV_NEED_NET/.test(String(r.error||''))){
      try{ await ensureNet('el transpilador de TypeScript'); }
      catch(e){ print('[ERROR] ' + ((e && e.message) ? e.message : e), 'err'); return false; }
      r = await workerCall('babel', {code, isTsx, allowNet:true});
    }
    if(r && r.ok) return await runJs(r.out, ai, isolated);
    if(r && r.stopped) return false;
    if(r && r.kind === 'code'){ print('[ERROR] TypeScript: ' + r.error, 'err'); return false; }
  }
  return await runTsMain(code, label, ai, isolated);
}

/* Python: Pyodide (WebAssembly) */
let pyodideP = null;
async function ensurePyodide(){
  if(window.pyodide) return window.pyodide;
  if(!pyodideP){
    pyodideP = (async()=>{
      print('Cargando el motor de Python (Pyodide)…','dim');
      const url = await loadScriptLocalFirst(CDN.pyodide, 'el motor de Python (Pyodide)');
      if(!window.loadPyodide) throw new Error('El motor de Python cargó pero no está disponible');
      const p = await window.loadPyodide({indexURL: dirOf(url)});
      p.setStdout({batched:(s)=>print(String(s).replace(/\n+$/,''))});
      p.setStderr({batched:(s)=>print(String(s).replace(/\n+$/,''),'err')});
      window.pyodide = p;
      return p;
    })().catch(e=>{ pyodideP = null; throw e; });
  }
  return pyodideP;
}
async function pyPrepare(py, code){
  const fn = await py.runPythonAsync(
    'import ast as _ast\n' +
    'def _mdv_prepare(s):\n' +
    '    t = _ast.parse(s)\n' +
    '    if t.body and isinstance(t.body[-1], _ast.Expr):\n' +
    '        t.body[-1] = _ast.Assign(targets=[_ast.Name(id="__mdv_res", ctx=_ast.Store())], value=t.body[-1].value)\n' +
    '        _ast.fix_missing_locations(t)\n' +
    '        return (_ast.unparse(t), True)\n' +
    '    return (s, False)\n' +
    '_mdv_prepare\n'
  );
  const r = fn(code);
  return {src:r[0], echo:!!r[1]};
}
async function runPythonMain(code, label){
  const py = await ensurePyodide();
  let src = code, echo = false;
  try{ const p = await pyPrepare(py, code); src = p.src; echo = p.echo; }
  catch(_){ /* se ejecuta tal cual para enseñar el error real */ }
  let ok = true;
  try{
    await py.runPythonAsync(src);
    if(echo){
      try{
        const rep = await py.runPythonAsync('repr(__mdv_res)');
        if(rep && rep !== 'None') print(String(rep));
      }catch(_){}
    }
  }catch(e){
    ok = false;
    print('[ERROR] Python: ' + ((e && e.message) ? e.message : e), 'err');
  }
  return ok;
}
async function pythonProject(root){
 if(!root)return null;
 const files=[],dirs=[];
 let bytes=0,hasExcludedEntries=false;
 async function visit(dir,prefix){
  for await(const [name,entry] of dir.entries()){
   const path=prefix+name;
   if(name.startsWith('.')||name==='node_modules'||wsIsSecretPath(path)){
    hasExcludedEntries=true;
    continue;
   }
   if(entry.kind==='directory'){dirs.push(path);await visit(entry,path+'/');continue}
   const f=await entry.getFile();
   bytes+=f.size;
   files.push({path,file:f});
  }
 }
 await visit(root,'');if(root!==wsHandle)throw Error('La carpeta cambió durante la lectura');
 return {files,dirs,bytes,hasExcludedEntries};
}

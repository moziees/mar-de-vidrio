

/* --- Lenguajes disponibles --- */
const LANGS = {
  js:{label:'JavaScript', ext:['js','mjs','cjs','jsx'], where:'navegador', engine:'js', hint:'print(...) y console.log(...)'},
  ts:{label:'TypeScript', ext:['ts','tsx'], where:'navegador', engine:'ts', hint:'Se transpila a JavaScript (no comprueba tipos)'},
  python:{label:'Python 3', ext:['py'], where:'navegador', engine:'python', hint:'print(...) · micropip para instalar paquetes'},
  sql:{label:'SQL (SQLite)', ext:['sql'], where:'navegador', engine:'sql', hint:'Varias sentencias seguidas; la base vive en memoria'},
  html:{label:'HTML', ext:['html','htm'], where:'navegador', engine:'html', hint:'Vista previa en un iframe aislado'},
  css:{label:'CSS', ext:['css'], where:'navegador', engine:'css', hint:'Vista previa con HTML de ejemplo'},
  json:{label:'JSON', ext:['json'], where:'navegador', engine:'json', hint:'Valida y formatea'},
  markdown:{label:'Markdown', ext:['md','markdown'], where:'navegador', engine:'markdown', hint:'Vista previa renderizada'},
  regex:{label:'Regex', ext:[], where:'navegador', engine:'regex', hint:'1ª línea: patrón · resto: texto a probar'}
};
const LANG_ALIAS = {py:'python', python3:'python', md:'markdown', rx:'regex', ps:'powershell', ps1:'powershell', sh:'bash', jsx:'js', tsx:'ts', mjs:'js', cjs:'js', htm:'html'};
function normLang(id){
  const k = String(id||'').trim().toLowerCase();
  if(LANGS[k]) return k;
  if(LANG_ALIAS[k] && LANGS[LANG_ALIAS[k]]) return LANG_ALIAS[k];
  return null;
}
function langLabel(id){ return (LANGS[id] && LANGS[id].label) || id; }
function guessLang(name){
  const parts = String(name||'').split('.');
  const ext = (parts.length>1 ? parts.pop() : '').toLowerCase();
  if(!ext) return null;
  for(const id in LANGS){ if(LANGS[id].ext.indexOf(ext) !== -1) return id; }
  return null;
}

/* --- Motores descargables (WASM) --- */
const CDN = {
  /* Local-first: si los motores están en vendor/ funcionan sin red; si faltan, se conserva el fallback online. */
  babel:['vendor/babel/babel.min.js','../vendor/babel/babel.min.js','https://cdn.jsdelivr.net/npm/@babel/standalone@7.26.4/babel.min.js','https://unpkg.com/@babel/standalone@7.26.4/babel.min.js'],
  pyodide:['vendor/pyodide/pyodide.js','../vendor/pyodide/pyodide.js','https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js','https://unpkg.com/pyodide@0.26.4/full/pyodide.js'],
  sqljs:['vendor/sqljs/sql-wasm.js','../vendor/sqljs/sql-wasm.js','https://cdn.jsdelivr.net/npm/sql.js@1.11.0/dist/sql-wasm.js','https://unpkg.com/sql.js@1.11.0/dist/sql-wasm.js']
};
function loadScript(urls, label){
  return new Promise((resolve, reject)=>{
    let i = 0;
    const next = ()=>{
      if(i >= urls.length){ reject(new Error('No se pudo descargar ' + (label || 'el motor'))); return; }
      const url = urls[i++];
      const s = document.createElement('script');
      s.src = url; s.async = true;
      const timer = setTimeout(()=>{ s.remove(); next(); }, 90000);
      s.onload = ()=>{ clearTimeout(timer); resolve(url); };
      s.onerror = ()=>{ clearTimeout(timer); s.remove(); next(); };
      document.head.appendChild(s);
    };
    next();
  });
}
function dirOf(url){ return url.slice(0, url.lastIndexOf('/') + 1); }
async function loadScriptLocalFirst(urls,label){
  const local=(urls||[]).filter(u=>!/^https?:/i.test(u));
  const remote=(urls||[]).filter(u=>/^https?:/i.test(u));
  if(local.length){ try{return await loadScript(local,label+' local');}catch(_){} }
  if(!remote.length) throw new Error('No se encontró '+label+' en vendor/');
  await ensureNet(label);
  return await loadScript(remote,label);
}
const netGranted = new Set();
async function ensureNet(label){
  /* El interruptor de internet gana siempre: si lo apagan después de haber
     autorizado, no se descarga nada nuevo. */
  if(webMode === 'off') throw new Error('Internet apagado: ' + label + ' necesita descargar su motor. Actívalo en ＋ → Internet.');
  if(netGranted.has(label)) return true;
  if(webMode === 'auto'){ netGranted.add(label); return true; }
  const ok = await requestWebAccess('url', 'Descargar ' + label, 'Descargar motor');
  if(!ok) throw new Error('No autorizaste descargar ' + label);
  netGranted.add(label);
  return true;
}
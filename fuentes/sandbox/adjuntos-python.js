

/* Adjuntos del chat disponibles para la consola: referencia -> fichero.
   Se rellena en mdvContextoArchivos en cada turno. */
let MDV_ADJUNTOS_CONSOLA = new Map();
function mdvArchivosConsola(){
  try{
    if(!MDV_ADJUNTOS_CONSOLA || !MDV_ADJUNTOS_CONSOLA.size) return null;
    const files = [], vistos = new Set();
    for(const [ref, f] of MDV_ADJUNTOS_CONSOLA){
      if(!f || typeof f.size!=='number') continue;
      let base = String((f && f.name) || ref).replace(/^adjunto:/,'').replace(/[\\/]+/g,'_').slice(0,120);
      if(!base) continue;
      let nombre = base, k = 2;
      while(vistos.has(nombre)){
        const p = base.lastIndexOf('.');
        nombre = (p > 0 ? base.slice(0, p) : base) + '_' + (k++) + (p > 0 ? base.slice(p) : '');
      }
      vistos.add(nombre);
      files.push({path: nombre, file: f});
    }
    return files.length ? {files: files, dirs: []} : null;
  }catch(e){ return null; }
}
function mdvPythonProjectNeedsReadOnly(project){
  if(!project || !Number.isFinite(project.bytes)) return false;
  try{
    if(typeof mdvAdaptiveResourceProfile==='function'){
      const r=mdvAdaptiveResourceProfile();
      if(r.limit>0) return project.bytes > Math.max(32*1024*1024,(r.limit-r.used)*0.45);
    }
    const gb=Number(navigator?.deviceMemory)||0;
    if(gb>0) return project.bytes > gb*1024*1024*1024*0.12;
  }catch(_){ }
  return false;
}
async function runPython(code, label, isolated=false){
  const root=isolated?null:wsHandle;
  if(isolated&&!workerUsable()){print("Pruebas Python: motor aislado no disponible.","err");return false;}
  if(root&&!workerUsable()){print('El motor Python de carpeta requiere un Worker disponible.','err');return false}
  if(workerUsable()){
    let project=null, nativeHandle=null, archivos=isolated?null:mdvArchivosConsola();
    if(archivos){
      print('Adjuntos montados en modo lectura, sin copiar su contenido completo. Usa lectura por bloques para archivos muy grandes.','dim');
    }else if(root){
      try{
        project=await pythonProject(root);
        project.readOnlyLarge=wsMode==='read'||mdvPythonProjectNeedsReadOnly(project);
        // NativeFS sincroniza la raíz entera, incluidas rutas omitidas por nuestro inventario.
        if(!project.readOnlyLarge&&!project.hasExcludedEntries&&wsMode==='auto'&&
           typeof root.queryPermission==='function'&&await root.queryPermission({mode:'readwrite'})==='granted'&&
           root===wsHandle&&wsMode==='auto')nativeHandle=root;
      }catch(e){print(e.message,'err');return false}
    }
    if(archivos && archivos.files && archivos.files.length){
      try{ print('En la consola tienes ' + archivos.files.length + ' adjunto(s): ' + archivos.files.map(f => f.path).join(', '), 'dim'); }catch(e){}
    }
    let r = await workerCall('python', {code, project:nativeHandle?null:project, nativeHandle, archivos, allowNet:false},
      (t)=>print(String(t).replace(/\n+$/,'')),
      (t)=>print(String(t).replace(/\n+$/,''),'err'));
    if(r && !r.ok && /MDV_NEED_NET/.test(String(r.error||''))){
      if(isolated){print('Motor Python local no instalado; no se realizará descarga automática.','err');return false;}
      try{await ensureNet('el motor de Python (Pyodide)')}catch(e){print('[ERROR] '+((e&&e.message)||e),'err');return false}
      if(root&&root!==wsHandle){print('La carpeta cambió antes de ejecutar Python.','err');return false;}
      if(wsMode!=='auto')nativeHandle=null;
      if(project&&wsMode==='read')project.readOnlyLarge=true;
      r = await workerCall('python', {code, project:nativeHandle?null:project, nativeHandle, archivos, allowNet:true},
        (t)=>print(String(t).replace(/\n+$/,'')),
        (t)=>print(String(t).replace(/\n+$/,''),'err'));
    }
    if(r && !r.ok && nativeHandle && /clone|DataClone|nativefs|filesystemdirectoryhandle/i.test(String(r.error||''))){
      try{
        if(root!==wsHandle)throw Error('La carpeta cambió durante la ejecución de Python');
        if(wsMode==='read')project.readOnlyLarge=true;
        r=await workerCall('python',{code,project,archivos:null},
          (t)=>print(String(t).replace(/\n+$/,'')),
          (t)=>print(String(t).replace(/\n+$/,''),'err'));
      }catch(e){ print('[ERROR] '+e.message,'err'); return false; }
    }
    if(r && r.ok){
      if(r.echo)print(r.echo);
      if(r.native) print('Cambios sincronizados con la carpeta del PC.','ok');
      if(r.readOnlyLarge) print('Carpeta montada por referencias de solo lectura en Python. Para escribir en el proyecto, usa el Escudo.','dim');
      if(r.removed)print('Eliminados solo en la copia: '+r.removed,'dim');
      if(r.archive){const box=document.getElementById('mdvPythonExports');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.archive],{type:'application/zip'}));a.download='Cambios_Python_'+Date.now()+'.zip';a.textContent='Descargar cambios Python · '+(root?.name||'adjuntos')+' · '+new Date().toLocaleTimeString();box.append(a,document.createElement('br'));print('Cambios disponibles en la consola: '+a.download)}
      return true;
    }
    if(root || archivos){print(r?.error||'La ejecución se interrumpió','err');return false}
    if(r && r.stopped) return false;
    if(r && r.kind === 'code'){ print('[ERROR] Python: ' + r.error, 'err'); return false; }
  }
  if(isolated){print("Pruebas Python: no se pudo ejecutar en el worker.","err");return false;}
  return await runPythonMain(code, label);
}


/* SQL: SQLite en memoria con sql.js */
let sqlDb = null, sqlP = null;
async function ensureSqlDb(){
  if(sqlDb) return sqlDb;
  if(!sqlP){
    sqlP = (async()=>{
      print('Cargando el motor SQL (sql.js)…','dim');
      const url = await loadScriptLocalFirst(CDN.sqljs, 'el motor SQL (sql.js)');
      const SQL = await window.initSqlJs({locateFile: f => dirOf(url) + f});
      sqlDb = new SQL.Database();
      print('Base SQLite en memoria lista. Los datos se pierden al recargar la página.','dim');
      return sqlDb;
    })().catch(e=>{ sqlP = null; throw e; });
  }
  return sqlP;
}
function printTable(cols, rows){
  const cells = rows.map(r => r.map(v => (v === null || v === undefined) ? '' : String(v)));
  const widths = cols.map((c,i) => Math.max(String(c).length, ...cells.map(r => (r[i]||'').length), 1));
  const sep = '+' + widths.map(w => '-'.repeat(w+2)).join('+') + '+';
  print(sep, 'dim');
  print('| ' + cols.map((c,i) => String(c).padEnd(widths[i])).join(' | ') + ' |');
  print(sep, 'dim');
  for(const r of cells) print('| ' + r.map((v,i) => v.padEnd(widths[i])).join(' | ') + ' |');
  print(sep, 'dim');
  print(cells.length + ' fila(s)', 'dim');
}
function printSqlResults(results){
  if(!results || !results.length){ print('(sin resultados)'); return; }
  results.forEach((r,i)=>{
    if(results.length > 1) print('— consulta ' + (i+1) + ' —', 'dim');
    printTable(r.columns || [], r.values || []);
  });
}
async function runSqlMain(code, label){
  const db = await ensureSqlDb();
  try{
    printSqlResults(db.exec(code));
  }catch(e){
    print('[ERROR] SQL: ' + ((e && e.message) ? e.message : e), 'err');
    return false;
  }
  return true;
}
async function runSql(code, label, isolated=false){
  if(workerUsable()){
    let r = await workerCall('sql', {code, allowNet:false});
    if(r && !r.ok && /MDV_NEED_NET/.test(String(r.error||''))){
      if(isolated){print('Motor SQL local no instalado; no se realizará descarga automática.','err');return false;}
      try{await ensureNet('el motor SQL (sql.js)')}catch(e){print('[ERROR] '+((e&&e.message)||e),'err');return false}
      r = await workerCall('sql', {code, allowNet:true});
    }
    if(r && r.ok){ printSqlResults(r.results); return true; }
    if(r && r.stopped) return false;
    if(r && r.kind === 'code'){ print('[ERROR] SQL: ' + r.error, 'err'); return false; }
  }
  return await runSqlMain(code, label);
}

/* HTML / CSS / Markdown: vista previa */
let lastPreviewHtml = '', lastPreviewTitle = '';
function showPreview(html, title, scripts){
  lastPreviewHtml = html; lastPreviewTitle = title;
  const box = $('#idePreview');
  const frame = $('#idePreviewFrame');
  if(!box || !frame) return;
  const t = $('#idePreviewTitle');
  if(t) t.textContent = 'Vista previa · ' + title;
  frame.setAttribute('sandbox', scripts ? 'allow-scripts allow-forms allow-modals' : '');
  frame.srcdoc = html;
  box.hidden = false;
}
function closePreview(){ const box = $('#idePreview'); if(box) box.hidden = true; }
function openPreviewNewTab(){
  if(!lastPreviewHtml){ toast('No hay vista previa abierta'); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([lastPreviewHtml], {type:'text/html'}));
  a.target = '_blank';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 8000);
}
function runHtml(code){
  const doc = /<\s*html/i.test(code) ? code : '<!doctype html>\n<meta charset="utf-8">\n' + code;
  showPreview(doc, 'HTML', true);
  print('Vista previa HTML abierta en un iframe aislado (sin acceso a esta página).','dim');
}
function runCss(code){
  const html = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>CSS</title><style>' + code + '</style></head>' +
    '<body><h1>Mar de Vidrio</h1><p>Esto es una muestra de estilo.</p><button>Botón</button><ul><li>Uno</li><li>Dos</li></ul>\n</body></html>';
  showPreview(html, 'CSS', false);
  print('Vista previa CSS abierta con HTML de ejemplo.','dim');
}
function mdToHtml(src){
  const E = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const inline = s => E(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_,label,url)=>'<a href="'+url.replace(/"/g,'&quot;')+'" target="_blank" rel="noopener">'+label+'</a>');
  const lines = String(src||'').split(/\r?\n/);
  let out = '', inCode = false, code = [], list = null, quote = [];
  const flushList = ()=>{ if(list){ out += '</' + list + '>'; list = null; } };
  const flushQuote = ()=>{ if(quote.length){ out += '<blockquote>' + inline(quote.join(' ')) + '</blockquote>'; quote = []; } };
  for(const raw of lines){
    const line = raw.replace(/\s+$/, '');
    if(/^\s*```/.test(line)){
      if(inCode){ out += '<pre><code>' + E(code.join('\n')) + '</code></pre>'; code = []; inCode = false; }
      else { flushList(); flushQuote(); inCode = true; }
      continue;
    }
    if(inCode){ code.push(raw); continue; }
    if(!line.trim()){ flushList(); flushQuote(); continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if(h){ flushList(); flushQuote(); const n = h[1].length; out += '<h' + n + '>' + inline(h[2]) + '</h' + n + '>'; continue; }
    if(/^>\s?/.test(line)){ flushList(); quote.push(line.replace(/^>\s?/, '')); continue; }
    if(/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)){ flushList(); flushQuote(); out += '<hr>'; continue; }
    const ul = /^\s*[-*+]\s+(.*)$/.exec(line);
    if(ul){ flushQuote(); if(list !== 'ul'){ flushList(); out += '<ul>'; list = 'ul'; } out += '<li>' + inline(ul[1]) + '</li>'; continue; }
    const ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if(ol){ flushQuote(); if(list !== 'ol'){ flushList(); out += '<ol>'; list = 'ol'; } out += '<li>' + inline(ol[1]) + '</li>'; continue; }
    flushList(); flushQuote();
    out += '<p>' + inline(line) + '</p>';
  }
  if(inCode && code.length) out += '<pre><code>' + E(code.join('\n')) + '</code></pre>';
  flushList(); flushQuote();
  return out;
}
function runMarkdown(code){
  const head = '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Markdown</title><style>' +
    'body{font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:32px auto;padding:0 16px;line-height:1.65;color:#111}' +
    'pre{background:#f3f4f6;padding:12px;border-radius:8px;overflow:auto}code{background:#f3f4f6;padding:1px 5px;border-radius:4px;font-size:90%}' +
    'blockquote{border-left:3px solid #d1d5db;margin:0;padding-left:14px;color:#6b7280}hr{border:0;border-top:1px solid #e5e7eb}</style></head><body>';
  showPreview(head + mdToHtml(code) + '</body></html>', 'Markdown', false);
  print('Vista previa Markdown abierta.','dim');
}

/* JSON */
function runJson(code){
  try{
    const v = JSON.parse(code);
    print(JSON.stringify(v, null, 2));
    if(Array.isArray(v)) print('— array de ' + v.length + ' elementos —', 'dim');
    else if(v && typeof v === 'object'){
      const k = Object.keys(v);
      print('— objeto con ' + k.length + ' clave(s): ' + (k.slice(0,12).join(', ') || '—') + ' —', 'dim');
    }
    else print('— valor: ' + JSON.stringify(v) + ' —', 'dim');
    return true;
  }catch(e){
    print('[ERROR] JSON inválido: ' + ((e && e.message) ? e.message : e), 'err');
    return false;
  }
}

/* Regex: 1ª línea patrón, resto texto */
function runRegex(code){
  const lines = String(code||'').split(/\r?\n/);
  const raw = (lines[0] || '').trim();
  const subject = lines.slice(1).join('\n');
  let src = raw, flags = 'g';
  const sl = /^\/(.*)\/([gimsuy]*)$/.exec(raw);
  if(sl){ src = sl[1]; flags = sl[2] || 'g'; }
  let re;
  try{ re = new RegExp(src, flags.indexOf('g') === -1 ? flags + 'g' : flags); }
  catch(e){ print('[ERROR] Patrón inválido: ' + ((e && e.message) ? e.message : e), 'err'); return false; }
  print('Patrón /' + src + '/' + re.flags + '  ·  texto: ' + subject.length + ' caracteres', 'dim');
  const found = [];
  let m;
  while((m = re.exec(subject)) !== null){
    found.push(m);
    if(m.index === re.lastIndex) re.lastIndex++;
    if(found.length >= 200) break;
  }
  if(!found.length){ print('Sin coincidencias.', 'dim'); return true; }
  for(const f of found){
    let s = '· [' + f.index + '] ' + JSON.stringify(f[0]);
    if(f.length > 1) s += '  grupos: ' + f.slice(1).map(g => JSON.stringify(g)).join(', ');
    print(s);
  }
  print(found.length + ' coincidencia(s)', 'dim');
  return true;
}

/* --- Ejecutador único --- */
let termBusy = false;
function setStopState(on){
  const b = $('#stopBtn');
  if(!b) return;
  b.disabled = !on;
  b.classList.toggle('live', !!on);
}
async function runInConsole(code, lang, label, ai, isolated=false){
  const id = normLang(lang) || 'js';
  const L = LANGS[id];
  if(termBusy){ print('[ERROR] Ya hay algo ejecutándose. Espera a que termine o pulsa «Parar».', 'err'); return false; }
  termBusy = true;
  setStopState(true);
  const t0 = performance.now();
  print('$ ' + (label || L.label) + '   [' + L.label + ']', 'cmd');
  let ok = true;
  try{
    if(L.engine === 'js') ok = await runJs(code, ai, isolated);
    else if(L.engine === 'ts') ok = await runTs(code, label, ai, isolated);
    else if(L.engine === 'python') ok = await runPython(code, label, isolated);
    else if(L.engine === 'sql') ok = await runSql(code, label, isolated);
    else if(L.engine === 'html') runHtml(code);
    else if(L.engine === 'css') runCss(code);
    else if(L.engine === 'json') ok = runJson(code);
    else if(L.engine === 'markdown') runMarkdown(code);
    else if(L.engine === 'regex') ok = runRegex(code);
    else ok = await runJs(code, ai);
  }catch(e){
    ok = false;
    print('[ERROR] ' + ((e && e.message) ? e.message : e), 'err');
  }finally{
    termBusy = false;
    setStopState(false);
    print('— ' + (performance.now()-t0).toFixed(0) + ' ms —', 'dim');
    print('');
  }
  return ok;
}
/* Detener lo que esté corriendo: motor local (worker o sandbox). */
function stopCurrent(){
  if(!termBusy){ toast('No hay nada en marcha'); return; }
  if(stopAiSandbox()){
    print('[AVISO] Ejecución detenida.','err');
    return;
  }
  if(stopWorker()){
    print('[AVISO] Ejecución detenida.','err');
    return;
  }
  toast('El JavaScript del navegador no se puede interrumpir: recarga la página si se cuelga');
}
function initTerm(){
  print('Consola multi-lenguaje lista.', 'dim');
  print('Elige el lenguaje arriba y pulsa Ejecutar (Ctrl+Enter) o ▶ en la cabecera.', 'dim');
  print('En el navegador: js, ts, python, sql, html, css, json, markdown, regex.', 'dim');
  print('Los lenguajes nativos se ejecutan desde una terminal externa cuando el navegador no pueda ejecutarlos.', 'dim');
  print('');
}

/* Consola interna para la IA: disponible en todos los modos; el escudo solo gobierna efectos físicos/externos. */
function consoleSystemPrompt(){
  const nav = Object.keys(LANGS).filter(k => LANGS[k].where === 'navegador').join(', ');
  return {role:'system', content:
    'Puedes ejecutar código en la consola integrada cuando necesites calcular, probar código o usar una biblioteca. Para archivos reales del PC/USB, proyecto, Galería y memoria usa las herramientas integradas correspondientes; la consola del navegador no representa esos espacios. No repitas en consola una operación ya ejecutada por Mar de Vidrio. ' +
    'Para pedirlo, responde ÚNICAMENTE con este bloque, donde la PRIMERA LÍNEA es el lenguaje:\n```console:lenguaje\ncódigo```\n' +
    'Lenguajes dentro del navegador: ' + nav + '.\n' +
    'La app ejecutará el código y te devolverá lo que imprimas (print/console.log) y los errores. No inventes la salida. ' +
    'El JavaScript/TypeScript corre en un sandbox aislado: no hay DOM (document/window) ni acceso a los datos o claves de la app; localStorage es temporal y fetch pide permiso de internet. ' +
    (mdvConsolaPC() ? 'IMPORTANTE: estás conectado al bash REAL del PC del usuario. Para ejecutar órdenes de shell usa ```forja:{"id":"terminal.ejecutar","input":{"cmd":"orden"}}``` (o un bloque ```bash). El python/js de console se ejecuta también en el PC, no en el navegador. No uses el sandbox del navegador ni digas que no tienes terminal. NUNCA le pidas al usuario que escriba o ejecute algo en su terminal: ejecútalo tú y usa la salida real. Herramientas disponibles: terminal.ejecutar (bash), terminal.estado (comprobar conexión), galeria.alpc (guardar archivo de galería al PC). La sección Consola del menú lateral muestra la misma salida. PERMISOS (los pone el Escudo del usuario, ahora «'+({read:'Solo leer',ask:'Bajo confirmación',auto:'Control total'}[wsMode]||wsMode)+'»): en Solo leer solo puedes consultar; en Bajo confirmación cada cambio se le pregunta; en Control total trabajas solo, pero BORRAR, SOBRESCRIBIR o MOVER algo que ya existe, CONECTARSE FUERA del equipo (enviar datos, descargar y ejecutar) o tocar SECRETOS (.env, claves, credenciales) se le pregunta siempre. Si una orden vuelve como «NO ejecutado» o «denegado», el usuario ha dicho que no: no lo intentes por otra vía (ni con python, node, otra orden ni otra ruta); explica qué necesitas o haz el cambio con un parche concreto.\n' : '') +
    'Para crear archivos usa el bloque file:, no la consola.'};
}
function extractConsoleRequest(text){
  const m = /```console:([\s\S]*?)```/i.exec(String(text || ''));
  if(!m) return null;
  const body = m[1];
  const nl = body.indexOf('\n');
  if(nl > 0){
    const id = normLang(body.slice(0, nl));
    if(id) return {lang:id, code:body.slice(nl+1).trim()};
  }
  return {lang:'js', code:body.trim()};
}
const consoleWaiters = new Set();
function cancelConsoleWaits(){ [...consoleWaiters].forEach(fn => fn(false)); }
function appendConsoleCard(code, lang){
  return new Promise(resolve => {
    let done = false, timer = null, card = null;
    const finish = v => {
      if(done) return;
      done = true;
      clearTimeout(timer);
      consoleWaiters.delete(finish);
      if(card) card.remove();
      resolve(v);
    };
    card = document.createElement('div');
    card.className = 'web-card console-card';
    card.innerHTML = '<div class="web-card-head"><b>Consola</b><span>' + esc(langLabel(lang)) + ' · la IA quiere ejecutar código · espera tu decisión</span></div>' +
      '<pre class="console-code"></pre>' +
      '<div class="web-card-actions"><button class="mini-btn" data-run>Ejecutar</button><button class="mini-btn" data-cancel>Cancelar</button></div>';
    card.querySelector('.console-code').textContent = code;
    card.querySelector('[data-run]').onclick = () => finish(true);
    card.querySelector('[data-cancel]').onclick = () => finish(false);
    chatMessages.appendChild(card);
    scrollBottom();
    consoleWaiters.add(finish);
    timer = null; // sin caducidad fija; el usuario decide ejecutar o cancelar
  });
}
function appendConsoleResultCard(res){
  const card = document.createElement('div');
  card.className = 'console-result';
  const head = document.createElement('div');
  head.className = 'console-result-head';
  head.innerHTML = '<b>Consola</b><span>' + (res.ok ? 'ejecutado' : 'con avisos') + '</span>';
  const pre = document.createElement('pre');
  pre.textContent = (res.out || '(sin salida)').slice(0, 4000);
  card.appendChild(head);
  card.appendChild(pre);
  chatMessages.appendChild(card);
  scrollBottom();
}
/* Con el lanzador abierto, la consola de la IA es el bash real del PC; el sandbox del navegador queda de reserva. */
function mdvConsolaPC(){
  try{return !!globalThis.mdvTerminal?.puedeEjecutar?.() && typeof mdvForjaTerminal==='function';}catch(_){return false;}
}
function useServerConsole(lang){
  if(mdvConsolaPC() && ['js','python'].includes(normLang(lang))) return true;
  return Boolean(document.getElementById('mdvUsarGordo')?.checked &&
    ['js','python'].includes(normLang(lang)));
}
async function requestConsoleRun(code, lang, native){
  if(wsMode === 'read') return native ? false : true;
  if(!native || wsMode === 'auto') return true;
  return appendConsoleCard(code, lang);
}
async function aiConsoleExec(code, lang, native = false, isolated=false){
  if(termBusy || mdvGordoBusy) return {ok:false, out:'La consola está ocupada con otro código.'};
  if(native && mdvConsolaPC()){
    const py = normLang(lang) === 'python';
    const cmd = (py ? 'python3 -I - ' : 'node - ') + "<<'MDVCONSOLA'\n" + String(code).replace(/^MDVCONSOLA$/gm,'MDVCONSOLA ') + "\nMDVCONSOLA";
    try{
      if(wsMode === 'ask') globalThis.mdvTerminal?.aprobadoEnConsola?.();
      const r = await mdvForjaTerminal({cmd});
      return {ok: r.ok !== false && !(r.codigo > 0), out: String(r.salida || '(sin salida)')};
    }catch(e){ return {ok:false, out:'Terminal del PC: ' + e.message}; }
  }
  if(native){
    const runner = normLang(lang) === 'python' ? 'python' : 'node';
    const name = 'mdv-ejecuciones/' + crypto.randomUUID() + (runner === 'python' ? '.py' : '.cjs');
    try {
      const result = await runGordoFile(name, code, runner);
      return {ok:result.ok === true && result.exitCode === 0, out:[
        'Archivo: ' + name, 'Código de salida: ' + result.exitCode, result.stdout, result.stderr
      ].filter(Boolean).join('\n')};
    } catch (error) {
      print('Servidor: ' + error.message, 'err');
      return {ok:false, out:'Servidor: ' + error.message};
    }
  }
  aiConsoleBuf = [];
  try {
    const status = await runInConsole(code, lang, 'IA · consola', true, isolated);
    const full=aiConsoleBuf.join('\n').trim() || '(sin salida)';
    const budget=(typeof agentReadBudget==='function'?Math.max(8192,agentReadBudget()):65536);
    if(full.length<=budget)return {ok:status===true,out:full};
    const ref='adjunto:consola-'+crypto.randomUUID(),file=new File([full],'salida-consola.txt',{type:'text/plain'});
    try{if(typeof wsIdbPut==='function')await wsIdbPut(ref,file)}catch(_){}
    let ruta='';
    try{
      if(typeof wsHandle!=='undefined'&&wsHandle&&typeof wsWrite==='function'){
        ruta='workspace/tareas/evidencias/consola_'+new Date().toISOString().replace(/[:.]/g,'-')+'.txt';
        await wsWrite(ruta,full,{system:true,noQuest:true,noTest:true,noIntegrator:true,noLearn:true,noSupervisor:true});
      }
    }catch(_){}
    const half=Math.max(1024,Math.floor(budget*.45));
    return {ok:status===true,out:full.slice(0,half)+'\n\n[… salida completa conservada …]\n\n'+full.slice(-half)+'\n\nSalida completa: '+(ruta||ref)+' · '+full.length+' caracteres. Léela por rangos si necesitas más.'};
  } finally { aiConsoleBuf = null; }

}

/* IDE */
const mainBody=$('#mainBody'), ideCode=$('#ideCode');
let isIdeOpen = false;
function toggleIDE(force){ isIdeOpen = (force!==undefined) ? !!force : !isIdeOpen; mainBody.classList.toggle('split', isIdeOpen); }
const SH = document.getElementById('srcSH').textContent.trim();
const JSTEST = document.getElementById('srcJS').textContent.trim();
const txtOf = id => { const el = document.getElementById(id); return el ? el.textContent.trim() : ''; };
let tabs = [
  {name:'test_endpoints.sh', lang:'bash', content:SH},
  {name:'test_endpoints.js', lang:'js', content:JSTEST},
  {name:'hola.py', lang:'python', content:txtOf('srcPY')},
  {name:'consulta.sql', lang:'sql', content:txtOf('srcSQL')},
  {name:'vista.html', lang:'html', content:txtOf('srcHTML')}
];
let activeTab = 0;
const editorDraftKey = 'mdv_editor_drafts_pr1';
let editorDraftTimer;
try {
  const draft = JSON.parse(localStorage.getItem(editorDraftKey) || 'null');
  if (Array.isArray(draft?.tabs) && draft.tabs.length && draft.tabs.every(tab =>
    tab && typeof tab.name === 'string' && typeof tab.content === 'string')) {
    tabs = draft.tabs;
    if (Number.isInteger(draft.activeTab) && tabs[draft.activeTab]) activeTab = draft.activeTab;
  }
} catch (_) {}
function saveEditorDraft(showError = false) {
  clearTimeout(editorDraftTimer);
  try {
    localStorage.setItem(editorDraftKey, JSON.stringify({tabs, activeTab}));
  } catch (error) {
    if (showError) toast('No se pudo guardar el borrador del editor: ' + error.message, 'err');
  }
}
window.addEventListener('pagehide', () => saveEditorDraft());
const TEMPLATES = {
  js:'// JavaScript\nconsole.log("hola");\n',
  ts:'// TypeScript\nconst x: number = 42;\nconsole.log(x);\n',
  python:'# Python\nprint("hola")\n',
  sql:'-- SQL (SQLite)\nCREATE TABLE demo (id INTEGER, nombre TEXT);\nINSERT INTO demo VALUES (1, "Mar de Vidrio");\nSELECT * FROM demo;\n',
  html:'<!doctype html>\n<html lang="es">\n<head><meta charset="utf-8"><title>Vista</title></head>\n<body>\n  <h1>Hola</h1>\n</body>\n</html>\n',
  css:'body{font-family:sans-serif;background:#101418;color:#eee;padding:24px}\nh1{color:#7dd3fc}\n',
  json:'{\n  "nombre": "Mar de Vidrio",\n  "version": 3\n}\n',
  markdown:'# Título\n\nTexto **en negrita**, *en cursiva* y `código`.\n\n- Punto 1\n- Punto 2\n',
  regex:'\\d+\\s*px\nancho 20px alto 10px'
};
const DEF_FILE = {java:'Main.java'};
function activeLang(){ const t = tabs[activeTab]; return (t && (t.lang || guessLang(t.name))) || 'js'; }
function renderTabs(){
  $('#ideTabs').innerHTML = tabs.map((t,i)=>{
    const id = t.lang || guessLang(t.name) || 'js';
    return `<div class="ide-tab${i===activeTab?' active':''}" data-i="${i}" title="${escA(langLabel(id))}"><span class="tab-lang">${esc(langLabel(id))}</span>${esc(t.name)}</div>`;
  }).join('');
  syncLangSelect();
}
$('#ideTabs').addEventListener('click', e=>{
  const tab = e.target.closest ? e.target.closest('.ide-tab') : null;
  const i = tab ? tab.dataset.i : undefined;
  if(i!==undefined && i!==null){ syncActive(); activeTab = +i; renderTabs(); ideCode.value = tabs[activeTab].content; }
});
function syncActive(){
  if (!tabs[activeTab]) return;
  tabs[activeTab].content = ideCode.value;
  clearTimeout(editorDraftTimer);
  editorDraftTimer = setTimeout(() => saveEditorDraft(true), 450);
}
ideCode.addEventListener('input', syncActive);
ideCode.addEventListener('keydown', e=>{
  if((e.ctrlKey || e.metaKey) && e.key === 'Enter'){ e.preventDefault(); runActive(); }
});
function buildLangSelect(){
  const sel = $('#termLang');
  if(!sel) return;
  const nav = Object.keys(LANGS).filter(k => LANGS[k].where === 'navegador');
  sel.innerHTML = '<optgroup label="En el navegador">' +
    nav.map(k => '<option value="' + k + '">' + esc(LANGS[k].label) + '</option>').join('') +
    '</optgroup>';
}
function syncLangSelect(){
  const sel = $('#termLang');
  if(!sel) return;
  const id = activeLang();
  sel.value = id;
  updateEngineHint(id);
}
function updateEngineHint(id){
  const box = $('#termEngine');
  if(!box) return;
  const L = LANGS[id] || LANGS.js;
  box.textContent = (L.hint || '');
}
function setTermLang(v){
  const id = normLang(v) || 'js';
  tabs[activeTab].lang = id;
  renderTabs();
  toast('Lenguaje: ' + langLabel(id));
}
function addTab(){
  const id = activeLang();
  const L = LANGS[id] || LANGS.js;
  const ext = (L.ext && L.ext[0]) || 'txt';
  const name = DEF_FILE[id] || ('nuevo.' + ext);
  tabs.push({name:name, lang:id, content: TEMPLATES[id] || ''});
  activeTab = tabs.length - 1;
  renderTabs();
  ideCode.value = tabs[activeTab].content;
  toast('Pestaña nueva: ' + langLabel(id));
}
function downloadActive(){
  syncActive();
  const t = tabs[activeTab];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([t.content], {type:'text/plain'}));
  a.download = t.name;
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Descargado: ' + t.name);
}
let mdvGordoBusy = false;
async function mdvGordoRequest(path, body, timeout = 8000) {
  if (location.protocol !== 'http:' || !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
    throw Error('Abre este HTML desde el servidor local del Gordo para usar la ejecución en disco.');
  }
  const response = await fetch(path, {
    method: body ? 'POST' : 'GET',
    headers: body ? {'Content-Type':'application/json'} : {},
    body: body ? JSON.stringify(body) : undefined,
    cache:'no-store',
    redirect:'error',
    ...(Number(timeout)>0?{signal:AbortSignal.timeout(timeout)}:{})
  });
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw Error('El servidor no ofrece la API del Gordo en esta dirección.');
  }
  const result = await response.json();
  if (!response.ok) throw Error(result.error || 'HTTP ' + response.status);
  return result;
}
async function mdvGordoEstado() {
  const output = document.getElementById('mdvGordoEstado');
  output.textContent = 'Comprobando…';
  try {
    const health = await mdvGordoRequest('/api/health');
    if (health.status !== 'ok') throw Error('La API del Gordo no está disponible.');
    output.textContent = 'Servidor disponible';
  } catch (error) {
    output.textContent = error.message;
  }
}
async function runGordoFile(name, content, runner){
  if (mdvGordoBusy || termBusy) throw Error('La consola está ocupada.');
  mdvGordoBusy = true;
  try {
    print('Guardando en el espacio de trabajo del servidor: ' + name, 'dim');
    const saved = await mdvGordoRequest('/api/agent/sync',{files:[{path:name,content}]});
    if (!saved.ok || !saved.saved?.includes(name)) throw Error('El servidor no confirmó el guardado.');
    const result = await mdvGordoRequest('/api/agent/exec',{runner,file:name},0);
    if (result.stdout) print(result.stdout);
    if (result.stderr) print(result.stderr,'err');
    print('Código de salida: ' + result.exitCode, result.ok ? 'ok' : 'err');
    return result;
  } finally {
    mdvGordoBusy = false;
  }
}
async function runActive(){
  syncActive();
  const t = tabs[activeTab];
  const lang = activeLang();
  if (!t) return;
  if (!useServerConsole(lang)) return runInConsole(t.content, lang, t.name);
  try {
    const result = await runGordoFile(t.name, t.content, lang === 'python' ? 'python' : 'node');
    toast(result.ok ? 'Ejecución completada. Salida en Consola.' : 'La ejecución devolvió un error. Consulta Consola.');
  } catch (error) {
    print('Servidor: ' + error.message,'err');
    toast('Servidor: ' + error.message,'err');
  }
}
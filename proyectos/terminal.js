/* ═══ TERMINAL DE PRUEBAS ═══
   Terminal real (bash) servida por PubliForge en 127.0.0.1, solo si abres con
   PRUEBAS_FORJAS/ABRIR_CON_TERMINAL.sh. Libre para ti y para las IAs, con tres cosas siempre a la vista:
   cada comando se escribe en la pantalla, hay botón Parar, y lo que una IA puede hacer aquí lo decide
   el Escudo (Solo leer · Bajo confirmación · Control total), el mismo que gobierna la carpeta del PC. */
(function(){
  const CLAVE = 'mdv_term_token';
  const m = /#terminal=([0-9a-f]+)/i.exec(location.hash || '');
  if(m){
    try{ sessionStorage.setItem(CLAVE, m[1]); }catch(_){}
    try{ history.replaceState(null, '', location.pathname + location.search); }catch(_){}
  }
  const token = () => { try{ return sessionStorage.getItem(CLAVE) || ''; }catch(_){ return ''; } };
  const hayServidor = () => /^https?:$/.test(location.protocol) && /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  const puedeEjecutar = () => hayServidor() && Boolean(token());
  /* La sesión la da el propio servidor local de la casa a sus páginas (mismo origen): sirve en cualquier
     pestaña, al recargar y tras reabrir el lanzador, sin depender del enlace #terminal=. */
  let pidiendoSesion = null;
  function renovarSesion(){
    if(!hayServidor()) return Promise.resolve(false);
    if(!pidiendoSesion) pidiendoSesion = fetch('/api/terminal/sesion', {cache:'no-store', credentials:'same-origin', signal:AbortSignal.timeout(3000)})
      .then(r => r.ok ? r.json() : null)
      .then(j => { if(j && /^[0-9a-f]{16,}$/i.test(j.token || '')){ try{ sessionStorage.setItem(CLAVE, j.token); }catch(_){} return true; } return false; })
      .catch(() => false)
      .finally(() => { setTimeout(() => { pidiendoSesion = null; }, 0); });
    return pidiendoSesion;
  }
  /* Petición con sesión: si el token está caducado (lanzador reabierto) se renueva una vez y se repite. */
  async function conSesion(url, init){
    init = init || {};
    const pedir = () => fetch(url, {...init, headers: {...(init.headers || {}), 'X-MDV-Token': token()}});
    let r = await pedir();
    if(r.status === 401 && await renovarSesion()) r = await pedir();
    return r;
  }
  const listo = hayServidor() && !token() ? renovarSesion() : Promise.resolve(true);

  async function consultarEstado(){
    if(!hayServidor())return {ok:false,activa:false,codigo:'SIN_PUENTE_LOCAL',
      error:'Sin servidor: la casa está abierta con doble clic. Para la terminal ábrela con ABRIR_FORJAS_PC.sh (o .bat). El chat sigue disponible.'};
    await listo;
    if(!token() && !await renovarSesion())return {ok:false,activa:false,codigo:'SIN_SESION_TERMINAL',
      error:'El servidor de la casa está abierto sin terminal. Ábrelo con ABRIR_FORJAS_PC.sh (o .bat).'};
    try{
      const response=await conSesion('/api/terminal/estado',{cache:'no-store',signal:AbortSignal.timeout(3000)});
      const state=await response.json().catch(()=>({}));
      if(response.ok&&state.activa===true)return {ok:true,activa:true,raiz:state.raiz,cinturon:state.cinturon};
      return {ok:false,activa:false,codigo:response.status,
        error:state.error||'El servidor respondió, pero no confirmó una terminal activa.'};
    }catch(error){
      return {ok:false,activa:false,codigo:'SIN_RESPUESTA_TERMINAL',
        error:error.name==='TimeoutError'?'La terminal local no respondió a tiempo.':'No se pudo consultar la terminal local.'};
    }
  }

  /* ── Lo que una IA puede hacer en la terminal lo decide el ESCUDO (el mismo de la carpeta del PC) ──
     · Solo leer: solo órdenes de consulta (ls, cat, grep, ollama ps…); lo demás se rechaza.
     · Bajo confirmación: las consultas van solas; TODO lo demás te pregunta antes, enseñándote la orden.
     · Control total: la IA trabaja sola, pero BORRAR, SOBRESCRIBIR o MOVER algo que ya existe te pregunta
       siempre (salvo archivos que esa misma IA creó en esta sesión). Antes de tocar nada, la casa guarda copia.
     Lo que escribes tú en la terminal nunca pregunta: eres el dueño. */
  /* Consola como en la v3.31: su propia casilla «Pedirme permiso antes de que una IA ejecute (apagado = automático
     total)», apagada al empezar. Apagada → la IA ejecuta sola en la consola (Control total); encendida → pregunta.
     Si eliges «Solo leer» en el Escudo, se respeta. BORRAR pide siempre tu doble confirmación (regla de la casa). */
  const MODO_CONSOLA = 'mdv_term_preguntar';
  let pedirPermisoConsola = false; try{ pedirPermisoConsola = localStorage.getItem(MODO_CONSOLA) === '1'; }catch(_){}
  const escudo = () => { try{ if(typeof wsMode !== 'undefined' && wsMode === 'read') return 'read'; }catch(_){} return pedirPermisoConsola ? 'ask' : 'auto'; };
  const NOMBRE_ESCUDO = {read:'Solo leer', ask:'Bajo confirmación', auto:'Control total'};
  const META = /[;&|<>`$(){}\\\n\r"'*?!~#]/;
  const SECRETO = /(\.env|secret|token|\.ssh|\.aws|id_rsa|passw|credencial|clave|\.\.)/i;
  const EXACTOS = [/^ollama (ps|list)$/, /^ollama show [A-Za-z0-9._:\/-]+$/, /^(free -h|df -h|nvidia-smi|pwd|date|uptime|whoami)$/];
  function esSeguro(cmd){
    if(EXACTOS.some(r => r.test(cmd))) return true;
    if(META.test(cmd)) return false;
    const partes = cmd.split(/\s+/), orden = partes[0];
    if(!['ls', 'cat', 'head', 'tail', 'wc', 'grep', 'tree', 'stat', 'file'].includes(orden)) return false;
    return partes.slice(1).every(a => /^[A-Za-z0-9_.\/=:,@+-]+$/.test(a) && !SECRETO.test(a));
  }
  /* Borrados (shell, Node y Python). */
  const BORRA = /(^|[;&|\n(`"']|\b(sudo|xargs|then|do|exec)\s+(-\S+\s+)*)\s*(rm|rmdir|shred|dd|truncate|unlink|mkfs\S*|srm|wipe)\s|\bfind\b[^;&|\n]*\s-(delete|exec\s+rm)\b|\bgit\s+(clean|reset\s+--hard|checkout\s+--|restore|stash\s+(drop|clear))\b|\brsync\b[^\n]*--delete|\brmtree\(|\bos\.(remove|unlink|rmdir|removedirs)\(|\.(unlink|unlinkSync|rm|rmSync|rmdir|rmdirSync|rmtree|truncate|truncateSync|emptyDir|emptyDirSync|removeSync)\(/;
  /* Órdenes que pueden machacar algo que ya existe. */
  const SOBRESCRIBE = /(^|[^0-9&>])>(?!>|&|\s*\/dev\/(null|stdout|stderr))|\b(mv|cp|install|ln)\s|\bsed\s+(-\S*\s+)*-i|\btee\s+(?!-a)|\bdd\s|\bchmod\s+-R|\bchown\b|\.(writeFile|writeFileSync|copyFile|copyFileSync|rename|renameSync|cp|cpSync|appendFile|appendFileSync)\(|\bshutil\.(copy|copy2|copyfile|copytree|move)\(|\bos\.(rename|replace)\(|\bopen\([^)]*,\s*['"]w|\bwrite_(text|bytes)\(|\bgit\s+(reset|checkout|switch|rebase|merge|pull)\b|\bnpm\s+(uninstall|prune)\b/;
  /* Sacar datos de tu equipo o traer y ejecutar código de fuera. Lo local (localhost, 127.0.0.1) no cuenta. */
  const RED = /(?<![\w.\/~"'-])(curl|wget|nc|ncat|netcat|socat|scp|sftp|ftp|tftp|telnet|ssh|rsync|aria2c|httpie|http|Invoke-WebRequest|Invoke-RestMethod|iwr|irm)(?![\w.\/-])|\bgit\s+push\b|\bnpm\s+publish\b|\b(requests|urllib|httpx|aiohttp|socket)\b|\bfetch\(|\bhttps?\.(get|request)\(|\/dev\/tcp\//i;
  const EJECUTA_DESCARGA = /\|\s*(sudo\s+)?(ba|z|da|k)?sh\b|\|\s*(python3?|node|perl|ruby|php)\b|\b(bash|sh)\s+<\(\s*(curl|wget)/i;
  const SOLO_LOCAL = h => /^(localhost|127\.\d+\.\d+\.\d+|\[?::1\]?|0\.0\.0\.0)$/i.test(h);
  function sacaDatos(cmd){
    if(EJECUTA_DESCARGA.test(cmd) && /\b(curl|wget|iwr|irm|Invoke-WebRequest)\b/i.test(cmd)) return true;
    if(!RED.test(cmd)) return false;
    const hosts = [...cmd.matchAll(/(?:[a-z][a-z0-9+.-]*:\/\/)?(?:[^\s@\/:'"]+@)?((?:[a-z0-9-]+\.)+[a-z]{2,}|localhost|\d{1,3}(?:\.\d{1,3}){3}|\[[0-9a-f:]+\])(?::\d+)?/gi)].map(x => x[1]);
    return !hosts.length || !hosts.every(SOLO_LOCAL);
  }
  /* Código en línea (python -c, node -e…) con una dirección de internet: sale fuera aunque la herramienta no se vea.
     Una nota o un README que solo contiene un enlace no cuenta. */
  function urlFuera(cmd){
    return [...cmd.matchAll(/\b[a-z][a-z0-9+.-]*:\/\/(?:[^\s@\/:'"]+@)?([^\s\/:'"?#]+)/gi)].some(x => !SOLO_LOCAL(x[1]));
  }
  /* Órdenes opacas: código codificado o troceado para que no se vea lo que hace. En Control total no se ejecuta
     a ciegas: si no se puede leer, se pregunta. Python/node/perl en línea solo cuentan si traen trucos de este tipo
     o tocan la red; un «python3 -c "print(2)"» normal va solo. */
  const OPACO = /base64\s+(-d|--decode|-D)\b|\bxxd\s+-r|\bopenssl\s+(enc|base64)\b[^|;]*-d\b|\beval\b|-EncodedCommand|\\x[0-9a-f]{2}[^\s]*\\x[0-9a-f]{2}|\b[a-z]+(?:""|'')[a-z]+\b/i;
  const EN_LINEA = /\b(python3?|node|perl|ruby|php|deno|bun|bash|sh|zsh|pwsh|powershell)\s+(-[a-zA-Z]*[ce]\b|-Command\b)/i;
  const TRUCOS = /__import__|\bexec\s*\(|\beval\s*\(|\bchr\s*\(|fromCharCode|Buffer\.from|b64|base64|['"]\s*\+\s*['"]|\bsocket|urllib|\brequests?\b|\bfetch\b|\bnet\.|\bhttps?\b|\bdns\b|\$\(/i;
  const esOpaca = cmd => OPACO.test(cmd) || (EN_LINEA.test(cmd) && TRUCOS.test(cmd));
  /* Secretos: claves SSH/GPG, .env, credenciales de nube, contraseñas, carteras, cookies del navegador. */
  const SECRETOS = /(\.ssh\b|id_(rsa|ed25519|ecdsa|dsa)\b|\.gnupg|\.env\b|\.aws\b|\.azure\b|\.config\/gcloud|\.kube\/config|\.netrc|\.npmrc|\.pypirc|\.docker\/config|\.git-credentials|credentials?\b|passw|secret|token|wallet|keychain|\.pem\b|\.key\b|Login Data|Cookies\b|\/etc\/shadow)/i;
  /* Órdenes de archivo que arma la casa (```file:```/```patch:``` fuera de la carpeta): se leen por su etiqueta. */
  const ETIQUETA = /^# Archivos: (\w+) ([^\n]*)/;
  const LECTURA_CASA = ['read','lines','list','glob','grep'];
  /* Lo que crea la IA en esta sesión puede volver a tocarlo sin preguntar; lo tuyo, no. */
  const creadosPorIA = new Set(JSON.parse((()=>{ try{ return sessionStorage.getItem('mdv_term_creados') || '[]'; }catch(_){ return '[]'; } })()));
  const guardarCreados = () => { try{ sessionStorage.setItem('mdv_term_creados', JSON.stringify([...creadosPorIA].slice(-500))); }catch(_){} };
  function clasificar(cmd){
    const e = ETIQUETA.exec(cmd);
    if(e){
      const k = e[1], ruta = e[2].trim();
      if(LECTURA_CASA.includes(k)) return {tipo:'lectura', texto:'leer ' + ruta};
      if(k === 'folder') return {tipo:'crea', texto:'crear la carpeta ' + ruta, ruta};
      if(k === 'file') return {tipo:'escribe', texto:'escribir el archivo ' + ruta, ruta, archivo:true};
      if(k === 'patch') return {tipo:'edita', texto:'editar el archivo ' + ruta, ruta};
      return {tipo:'otro', texto:cmd};
    }
    if(esSeguro(cmd)) return {tipo:'lectura', texto:cmd};
    if(sacaDatos(cmd) || (EN_LINEA.test(cmd) && urlFuera(cmd))) return {tipo:'red', texto:cmd};
    if(esOpaca(cmd)) return {tipo:'opaca', texto:cmd};
    if(SECRETOS.test(cmd)) return {tipo:'secreto', texto:cmd};
    if(BORRA.test(cmd)) return {tipo:'borra', texto:cmd};
    if(SOBRESCRIBE.test(cmd)) return {tipo:'sobrescribe', texto:cmd};
    return {tipo:'otro', texto:cmd};
  }
  function preguntar(titulo, detalle){
    crearVentana();
    return confirm(titulo + '\n\n' + String(detalle).slice(0, 1500) + '\n\nEscudo: ' + NOMBRE_ESCUDO[escudo()] + '. ¿Permitir?');
  }
  /* Decide si una orden de IA corre, pregunta o se rechaza. Devuelve el comando a ejecutar. */
  /* REGLA DE LA CASA: ninguna IA borra sin tu DOBLE confirmación, explicando qué es y qué pasa.
     Vale en cualquier modo del Escudo y por cualquier camino (consola, reintentos, parches). */
  const borradoConfirmado = new Set();
  /* Borra aunque además sea de red, opaca o toque secretos: la regla de borrar va siempre. */
  const quiereBorrar = (cmd, c) => c.tipo === 'borra' || (!ETIQUETA.test(cmd) && BORRA.test(cmd));
  function dobleConfirmarBorrado(c){
    if(borradoConfirmado.has(c.texto)) return true;
    const ok = preguntar('¿Estás seguro?\nUna IA quiere BORRAR en tu equipo.\nQué pasa: lo que se borra desaparece de su sitio; antes se guarda una copia en ~/.mdv-respaldos.\nOrden:', c.texto)
      && confirm('¿Realmente estás seguro?\n\nSegunda y última confirmación para que una IA borre:\n' + String(c.texto).slice(0, 600));
    if(ok) borradoConfirmado.add(c.texto);
    return ok;
  }
  function autorizarIA(cmd){
    const modo = escudo(), c = clasificar(cmd);
    const negar = (motivo) => { escribir('[IA] $ ' + c.texto.split('\n')[0].slice(0, 300) + '\n[' + motivo + ']\n'); return Object.assign(new Error(motivo === 'denegado por ti' ? 'Denegado por el usuario' : motivo), {code:'MDV_PERMISSION'}); };
    if(c.tipo === 'lectura'){ if(modo !== 'auto') escribir('[IA · solo lectura: sin preguntar]\n'); return cmd; }
    if(modo === 'read') throw negar('Escudo en «Solo leer»: la IA solo puede consultar, no cambiar nada');
    if(quiereBorrar(cmd, c)){ if(!dobleConfirmarBorrado(c)) throw negar('borrado denegado por ti'); if(c.tipo === 'borra') return cmd; }
    if(modo === 'ask'){
      const titulo = c.tipo === 'borra' ? 'Una IA quiere BORRAR en tu equipo (antes se guarda copia en ~/.mdv-respaldos):'
        : c.tipo === 'escribe' ? 'Una IA quiere ESCRIBIR (crear o sustituir) un archivo:'
        : c.tipo === 'edita' ? 'Una IA quiere EDITAR un archivo:'
        : c.tipo === 'sobrescribe' ? 'Una IA quiere ejecutar una orden que puede SOBRESCRIBIR o MOVER archivos:'
        : c.tipo === 'red' ? '⚠ Una IA quiere CONECTARSE FUERA de tu equipo (enviar datos o descargar y ejecutar código):'
        : c.tipo === 'opaca' ? '⚠ Una IA quiere ejecutar una orden OPACA (codificada o troceada): no se puede ver qué hace.'
        : c.tipo === 'secreto' ? '⚠ Una IA quiere tocar SECRETOS (claves, contraseñas, credenciales). Lo que lea irá al modelo:'
        : 'Una IA quiere ejecutar en tu equipo:';
      if(!preguntar(titulo, c.texto)) throw negar('denegado por ti');
      return c.archivo ? 'export MDV_SOBRESCRIBIR=1\n' + cmd : cmd;
    }
    /* Control total = automático total, como en la v3.31: la IA ejecuta sola (antes de sustituir un archivo
       se guarda copia en ~/.mdv-respaldos). Lo único que pregunta es BORRAR, con doble confirmación (arriba). */
    return c.archivo ? 'export MDV_SOBRESCRIBIR=1\n' + cmd : cmd;
  }
  let salida = null, estado = null, procActual = '', enCurso = false;
  const _escribirHooks = [];
  function escribir(txt){
    if(salida){
      salida.textContent += txt;
      if(salida.textContent.length > 300000) salida.textContent = '[…recortado…]\n' + salida.textContent.slice(-200000);
      salida.scrollTop = salida.scrollHeight;
    }
    for(let i = 0; i < _escribirHooks.length; i++) try{ _escribirHooks[i](txt); }catch(_){}
  }

  /* La consola del chat ya te enseñó el código y lo aprobaste (Escudo «Bajo confirmación»): no se pregunta dos veces. */
  let aprobadoSiguiente = false;
  async function ejecutar(cmd, opts){
    opts = opts || {};
    const pase = aprobadoSiguiente; aprobadoSiguiente = false;
    const origen = opts.origen === 'ia' ? 'ia' : 'usuario';
    cmd = String(cmd || '').trim();
    if(!cmd) throw new Error('Comando vacío');
    await listo;
    if(!puedeEjecutar() && !await renovarSesion())throw Error((await consultarEstado()).error);
    if(origen === 'ia' && !opts.autorizado && !(pase && escudo() === 'ask')) cmd = autorizarIA(cmd);
    else if(origen === 'ia'){
      const c = clasificar(cmd);
      if(quiereBorrar(cmd, c)){
        if(escudo() === 'read') throw Object.assign(new Error('Escudo en «Solo leer»: la IA no puede borrar'), {code:'MDV_PERMISSION'});
        if(!dobleConfirmarBorrado(c)) throw Object.assign(new Error('borrado denegado por ti'), {code:'MDV_PERMISSION'});
      }
    }
    if(enCurso && origen === 'usuario') throw new Error('Ya hay un comando en marcha');
    enCurso = true;
    if(origen === 'ia'){ crearVentana(); avisarActividad(); }
    escribir((origen === 'ia' ? '[IA] ' : '') + '$ ' + cmd + '\n');
    let texto = '', codigo = null, pend = '', entera = '';
    try{
      const res = await conSesion('/api/terminal/ejecutar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cmd, cwd: opts.cwd || (origen === 'ia' ? (window.mdvRutasCompartidas||[]).find(r => r.carpeta)?.carpeta : undefined), timeoutSec: opts.timeoutSec, origen })
      });
      if(!res.ok){
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || ('HTTP ' + res.status));
      }
      procActual = res.headers.get('X-MDV-Proc') || '';
      entera = decodeURIComponent(res.headers.get('X-MDV-Salida') || '');
      const lector = res.body.getReader(), dec = new TextDecoder();
      for(;;){
        const { done, value } = await lector.read();
        if(done) break;
        pend += dec.decode(value, { stream: true });
        const i = pend.indexOf('[[fin:');
        if(i >= 0){
          const visible = pend.slice(0, i); texto += visible; escribir(visible);
          const f = /\[\[fin:([^\]]*)\]\]/.exec(pend.slice(i));
          if(f){ codigo = f[1]; pend = ''; }
          else pend = pend.slice(i);
        }else{
          let corte = pend.length;
          for(let k = Math.min(5, pend.length); k >= 1; k--){
            if('[[fin:'.startsWith(pend.slice(-k))){ corte = pend.length - k; break; }
          }
          const visible = pend.slice(0, corte); texto += visible; escribir(visible); pend = pend.slice(corte);
        }
      }
      if(codigo === null){
        /* La conexión se cortó antes del final: se recoge la salida entera guardada por el servidor. */
        const id = (/([0-9a-f]{12})\.log$/.exec(entera) || [])[1];
        if(id) try{
          const rr = await conSesion('/api/terminal/salida?id=' + id, { cache: 'no-store' });
          if(rr.ok){ const t = await rr.text(); if(t.length >= texto.length){ escribir(t.slice(texto.length)); texto = t; codigo = 'cortada'; } }
        }catch(_){}
      }
      escribir('— código ' + (codigo === null ? '?' : codigo) + ' —\n\n');
      const aviso = origen === 'ia' && texto.match(/^\[(Respaldo|SIN respaldo|No se pudo hacer respaldo)[^\n]*\]/gm);
      if(aviso && typeof appendMsg === 'function') appendMsg('assistant', '🛟 ' + aviso.join('\n'), {modelName:'Escudo'});
      return { codigo: codigo, salida: texto, entera };
    }catch(e){
      escribir('[error] ' + ((e && e.message) || e) + '\n\n');
      throw e;
    }finally{
      enCurso = false; procActual = '';
    }
  }

  async function parar(){
    if(!procActual) return;
    try{ await conSesion('/api/terminal/parar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: procActual }) }); }catch(_){}
    escribir('[parando…]\n');
  }

  async function comprobar(){
    const resultado=await consultarEstado();
    estado.textContent=resultado.activa?'Conectada · carpeta de trabajo: '+resultado.raiz:resultado.error;
  }

  const EXPLICA_ESCUDO = {
    read: 'las IAs solo consultan (ls, cat, grep…); no cambian nada',
    ask: 'las IAs consultan solas y te preguntan antes de cualquier otra orden',
    auto: 'las IAs trabajan solas; borrar, sobrescribir o mover lo tuyo, conectarse fuera de tu equipo, órdenes opacas o tocar secretos te pregunta siempre'
  };
  function indicadorEscudo(){
    const d = document.createElement('div');
    d.dataset.terminalEscudo = '';
    d.style.cssText = 'font-size:12px;color:var(--text-muted);margin-top:4px';
    const casilla = document.createElement('input'); casilla.type = 'checkbox'; casilla.checked = pedirPermisoConsola;
    const etiqueta = document.createElement('label'); etiqueta.style.cssText = 'display:flex;gap:6px;align-items:center;font-size:13px;color:var(--text-main)';
    etiqueta.append(casilla, document.createTextNode('Pedirme permiso antes de que una IA ejecute (apagado = automático total)'));
    const texto = document.createElement('div');
    casilla.addEventListener('change', () => {
      pedirPermisoConsola = casilla.checked;
      try{ localStorage.setItem(MODO_CONSOLA, pedirPermisoConsola ? '1' : '0'); }catch(_){}
      escribir('[las IAs ' + (pedirPermisoConsola ? 'te preguntan antes de ejecutar (lo de solo lectura va solo)' : 'ejecutan solas, sin preguntar (borrar pide siempre doble confirmación)') + ']\n');
      pintar();
    });
    d.append(etiqueta, texto);
    const pintar = () => { const m = escudo(); texto.textContent = m === 'read' ? 'El Escudo está en «Solo leer»: la IA solo consulta.' : m === 'auto' ? 'Automático total: la IA ejecuta sola. Borrar pide siempre tu doble confirmación.' : 'Te pregunto antes de cada orden de una IA que cambie algo.'; };
    /* Al instante cuando cambias el Escudo; y cada vez que se mira la ventana, por si se cambió por otra vía. */
    pintar(); window.addEventListener('mdv-escudo', pintar); d.mdvPintar = pintar;
    return d;
  }

  function boton(txt, fn){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mini-btn'; b.textContent = txt; b.addEventListener('click', fn); return b;
  }

  /* Aviso discreto en el menú cuando una IA ha ejecutado algo con la ventana cerrada: nada pasa a escondidas. */
  const etiquetaTab = () => document.querySelector('#tabTerminal span');
  function marcarVista(){ const e = etiquetaTab(); if(e) e.textContent = 'Terminal'; }
  function avisarActividad(){
    const w = document.getElementById('mdv-tm-ventana');
    if(w && !w.hidden && getComputedStyle(w).display !== 'none') return;
    const e = etiquetaTab(); if(e) e.textContent = 'Terminal ●';
  }

  function crearVentana(){
    let v = document.getElementById('mdv-tm-ventana');
    if(!v){
      v = document.createElement('section');
      v.id = 'mdv-tm-ventana'; v.className = 'mdv-win normal mdv-modulo'; v.setAttribute('aria-label', 'Terminal de pruebas');
      const cab = document.createElement('header'); cab.className = 'mdv-win-head';
      const tit = document.createElement('b'); tit.textContent = 'Terminal de pruebas'; tit.style.flex = '1';
      cab.append(tit, ...mdvNfControles(v, 'Terminal'));
      const cuerpo = document.createElement('div');
      cuerpo.className = 'mdv-win-body'; cuerpo.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:12px;overflow:hidden';
      estado = document.createElement('div'); estado.style.cssText = 'font-size:12px;color:var(--text-muted)'; estado.setAttribute('aria-live', 'polite');
      const atajos = document.createElement('div'); atajos.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
      const entrada = document.createElement('input');
      entrada.type = 'text'; entrada.placeholder = '$ escribe un comando y pulsa Intro'; entrada.setAttribute('aria-label', 'Comando');
      entrada.style.cssText = 'width:100%;font-family:ui-monospace,monospace';
      const historial = []; let pos = 0;
      const lanzar = (c) => { if(!c.trim()) return; historial.push(c); pos = historial.length; entrada.value = ''; ejecutar(c).catch(() => {}); };
      [['Plan de testeo (nivel 1)', 'bash PRUEBAS_FORJAS/probar_todo.sh'],
       ['Casa intacta', 'python3 PRUEBAS_FORJAS/comprobar_casa.py'],
       ['Audio TTS', 'cd PubliForge && npx tsx ../PRUEBAS_FORJAS/probar_audio.ts'],
       ['ollama ps', 'ollama ps'],
       ['Memoria', 'free -h']].forEach(([t, c]) => atajos.appendChild(boton(t, () => lanzar(c))));
      atajos.appendChild(boton('Parar', parar));
      atajos.appendChild(boton('Limpiar', () => { salida.textContent = ''; }));
      atajos.appendChild(boton('Copiar', () => { if(navigator.clipboard) navigator.clipboard.writeText(salida.textContent); }));
      const auto = indicadorEscudo();
      salida = document.createElement('pre'); salida.setAttribute('role', 'log'); salida.setAttribute('aria-live', 'polite');
      salida.style.cssText = 'flex:1;min-height:0;margin:0;padding:10px;overflow:auto;white-space:pre-wrap;word-break:break-word;background:#101820;color:#e5ecf5;border-radius:8px;font:13px ui-monospace,monospace';
      entrada.addEventListener('keydown', e => {
        if(e.key === 'Enter'){ lanzar(entrada.value); }
        else if(e.key === 'ArrowUp' && historial.length){ pos = Math.max(0, pos - 1); entrada.value = historial[pos] || ''; e.preventDefault(); }
        else if(e.key === 'ArrowDown' && historial.length){ pos = Math.min(historial.length, pos + 1); entrada.value = historial[pos] || ''; e.preventDefault(); }
        else if(e.key === 'c' && e.ctrlKey){ parar(); }
      });
      cuerpo.append(estado, atajos, auto, salida, entrada);
      v.append(cab, cuerpo); v.hidden = true; document.body.appendChild(v);
    }
    return v;
  }

  window.mdvAbrirTerminal = function(){
    const v = crearVentana();
    marcarVista(); document.querySelectorAll('[data-terminal-escudo]').forEach(e => e.mdvPintar && e.mdvPintar());
    mdvNfMostrar(v);
    if(typeof mdvNivelModulo === 'number') v.style.zIndex = String(++mdvNivelModulo);
    comprobar();
    const i = v.querySelector('input[type=text]'); if(i) i.focus();
  };

  /* Para que las Forjas o un agente la usen:  await mdvTerminal.ejecutar('ls', {origen:'ia'}) */
  /* Lo compartido con «+» (carpeta, archivo o zip) queda enlazado a la terminal por su ruta real, esté donde esté. */
  window.mdvRutasCompartidas = window.mdvRutasCompartidas || [];
  async function localizar(info){
    if(!puedeEjecutar()) return [];
    const r = await conSesion('/api/terminal/localizar', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(info)});
    return r.ok ? (await r.json()).rutas || [] : [];
  }
  function anotar(nombre, rutas, esCarpeta){
    if(!rutas.length){ if(typeof toast==='function') toast('La terminal no encuentra «'+nombre+'» en este equipo'); return; }
    if(rutas.length>1 && esCarpeta){ if(typeof toast==='function') toast('Hay '+rutas.length+' carpetas «'+nombre+'» iguales: comparte con permiso de escritura para saber cuál es'); return; }
    const ruta = rutas[0], carpeta = esCarpeta ? ruta : ruta.slice(0, ruta.lastIndexOf('/')) || '/';
    window.mdvRutasCompartidas = [{nombre, ruta, carpeta}, ...window.mdvRutasCompartidas.filter(x => x.ruta !== ruta)].slice(0, 12);
    if(typeof toast==='function') toast('Terminal enlazada: '+ruta);
  }
  async function enlazarArchivo(f){
    try{ if(puedeEjecutar() && f?.name) anotar(f.name, await localizar({nombre:f.name, tipo:'f', tam:f.size}), false); }catch(_){}
  }
  async function enlazarCarpeta(nombre, hijos){
    try{ if(puedeEjecutar()) anotar(nombre, await localizar({nombre, tipo:'d', hijos}), true); }catch(_){}
  }
  /* Carpeta abierta con permiso: una marca temporal dice exactamente cuál es, aunque haya copias iguales. */
  async function enlazarHandle(h){
    if(!puedeEjecutar() || !h?.name) return;
    const marca = '.mdv-enlace-' + Math.random().toString(36).slice(2);
    let puesta = false;
    try{ const a = await h.getFileHandle(marca, {create:true}); const w = await a.createWritable(); await w.close(); puesta = true; }catch(_){}
    try{
      if(puesta){
        const [r] = await localizar({nombre:marca, tipo:'f'});
        anotar(h.name, r ? [r.slice(0, r.lastIndexOf('/'))] : [], true);
      }else{
        const hijos = []; for await (const [n] of h.entries()){ hijos.push(n); if(hijos.length>=40) break; }
        await enlazarCarpeta(h.name, hijos);
      }
    }catch(_){}
    finally{ if(puesta) await h.removeEntry(marca).catch(()=>{}); }
  }
  window.mdvTerminal = {ejecutar,parar,consultarEstado,puedeEjecutar,enlazarArchivo,enlazarCarpeta,enlazarHandle,
    clasificar: cmd => clasificar(String(cmd || '')).tipo, /* solo dice qué tipo de orden es; no ejecuta nada (lo usa Centinela) */
    aprobadoEnConsola(){ aprobadoSiguiente = true; }};
  /* La casa: su ruta real, para que las IAs puedan repararla y cambiarla a tu gusto. */
  listo.then(() => { if(puedeEjecutar()) consultarEstado().then(e => { if(e.activa) window.mdvCasaRuta = e.raiz; }); });
  globalThis.mdvForjaTerminalEstado = consultarEstado;

  /* Las IAs del chat la usan solas con  ```forja:{"id":"terminal.ejecutar","input":{"cmd":"ollama ps"}}``` */
  globalThis.mdvForjaTerminal = async function(input){
    const cmd = typeof input === 'string' ? input : String((input && (input.cmd ?? input.comando)) ?? '');
    if(!puedeEjecutar()){
      const e = await consultarEstado();
      return { ok: false, codigo: 'TERMINAL_NO_CONECTADA', salida: 'La terminal no está conectada (' + (e.error || 'sin respuesta') + '). Pídele al usuario que abra ABRIR_FORJAS_PC.sh de la versión actual y use el enlace que acaba en #terminal=… Mientras tanto sigue trabajando con las herramientas de proyecto sobre la carpeta concedida (list, read, scan, lines, range…) y no repitas la orden en bucle.' };
    }
    let r;
    try{ r = await ejecutar(cmd, { origen: 'ia', cwd: input && input.cwd, timeoutSec: input && input.timeoutSec }); }
    catch(e){
      if(e && e.code === 'MDV_PERMISSION') return { ok: false, codigo: 'DENEGADO', salida: 'NO ejecutado: ' + e.message + '. Nada ha cambiado. No lo intentes por otra vía; explica al usuario qué necesitas y por qué.' };
      throw e;
    }
    /* La orden de archivo se paró porque el archivo YA EXISTE: sustituirlo es decisión tuya. */
    const existe = /\[\[MDV_EXISTE:([^\]]*)\]\]/.exec(r.salida || '');
    if(existe){
      if(!preguntar('Una IA quiere SUSTITUIR un archivo que ya existe (antes se guarda copia en ~/.mdv-respaldos):', existe[1])){
        escribir('[denegado por ti: el archivo se queda como estaba]\n');
        return { ok: false, codigo: 'DENEGADO', salida: 'El usuario NO autorizó sustituir ' + existe[1] + '. El archivo sigue intacto. No lo intentes por otra vía: usa un parche (patch) con el cambio concreto o pregunta.' };
      }
      r = await ejecutar('export MDV_SOBRESCRIBIR=1\n' + cmd, { origen: 'ia', autorizado: true, cwd: input && input.cwd, timeoutSec: input && input.timeoutSec });
    }
    const hecho = /^Escrito y releído: (.+?) \d+ bytes$/m.exec(r.salida || '') || /^Carpeta creada: (.+)$/m.exec(r.salida || '');
    const etiqueta = ETIQUETA.exec(cmd);
    if(hecho && etiqueta && !existe){ creadosPorIA.add(etiqueta[2].trim()); guardarCreados(); }
    /* Salida larga: principio y final en el chat, y el archivo entero para leer el resto por trozos. */
    let salida = r.salida;
    if(salida.length > 24000){
      const resto = r.entera ? 'Salida entera en ' + r.entera + ' — léela por trozos: sed -n \'1,200p\' ' + r.entera + '  o  grep -n TEXTO ' + r.entera : 'Repite la orden filtrando con grep, head o sed.';
      salida = '[Salida larga: ' + r.salida.length + ' caracteres; aquí van el principio y el final. ' + resto + ']\n' + r.salida.slice(0, 8000) + '\n[…]\n' + r.salida.slice(-14000);
    }
    if(!String(salida).trim()) salida = '(la orden no escribió nada; terminó con código ' + r.codigo + ')';
    if(r.codigo === null) salida += '\n[aviso: no llegó el final de la orden; puede que siga en marcha o se cortara la conexión. Comprueba con otra orden, por ejemplo ls -l o pgrep.]';
    return { ok: String(r.codigo) === '0', codigo: r.codigo, salida };
  };
  /* Galería -> carpeta del PC por la terminal (sin selector de carpetas): para que una IA entregue lo que crea una Forja. */
  globalThis.mdvForjaGaleriaAlPC = async function(input){
    const uid = String((input && (input.uid ?? input.id)) ?? '');
    const items = (typeof galeriaItems !== 'undefined' && galeriaItems) || [];
    const it = items.find(x => x.uid === uid) || (!uid && items[items.length-1]);
    if(!it || !it.blob) throw Error('No encuentro esa pieza en la galería' + (uid ? ': ' + uid : '') + '. Usa el "galeria" que devolvió la Forja.');
    const nombre = String(it.nombre || ('pieza_' + it.uid)).replace(/[^\p{L}\p{N} ._-]/gu, '_');
    const ruta = String((input && input.ruta) || ('mdv_galeria/' + nombre));
    const q = x => "'" + String(x).replace(/'/g, "'\\''") + "'";
    const bytes = new Uint8Array(await it.blob.arrayBuffer());
    let b64 = ''; for(let i = 0; i < bytes.length; i += 0x8000) b64 += btoa(String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)));
    const tmp = ruta + '.b64.tmp';
    /* Una sola decisión según el Escudo; después, las órdenes internas de la entrega van sin más preguntas. */
    const modo = escudo();
    if(modo === 'read') throw Object.assign(Error('Escudo en «Solo leer»: no se escribe en el PC.'), {code:'MDV_PERMISSION'});
    const previa = await ejecutar('test -e ' + q(ruta) + ' && echo EXISTE || echo NUEVO', { origen: 'ia', autorizado: true });
    const yaExiste = /EXISTE/.test(previa.salida || '');
    if((yaExiste && !creadosPorIA.has(ruta)) || modo === 'ask'){
      if(!preguntar(yaExiste ? 'Una IA quiere SUSTITUIR un archivo que ya existe con una pieza de la galería:' : 'Una IA quiere guardar una pieza de la galería en tu PC:', ruta + ' (' + bytes.length + ' bytes)'))
        throw Object.assign(Error('Denegado por el usuario: ' + ruta + ' no se ha tocado.'), {code:'MDV_PERMISSION'});
    }
    const ya = { origen: 'ia', autorizado: true };
    let r = await ejecutar('mkdir -p ' + q(ruta.includes('/') ? ruta.slice(0, ruta.lastIndexOf('/')) : '.') + ' && : > ' + q(tmp), ya);
    if(String(r.codigo) !== '0') throw Error('No pude preparar la carpeta: ' + r.salida);
    for(let i = 0; i < b64.length; i += 60000){
      r = await ejecutar('printf %s ' + q(b64.slice(i, i + 60000)) + ' >> ' + q(tmp), ya);
      if(String(r.codigo) !== '0') throw Error('Falló la escritura: ' + r.salida);
    }
    r = await ejecutar('base64 -d ' + q(tmp) + ' > ' + q(ruta) + ' && rm -f ' + q(tmp) + ' && wc -c < ' + q(ruta), ya);
    if(String(r.codigo) === '0' && !yaExiste){ creadosPorIA.add(ruta); guardarCreados(); }
    if(String(r.codigo) !== '0') throw Error('No pude terminar el archivo: ' + r.salida);
    return { ok: true, ruta, bytes: Number(String(r.salida).trim()) || bytes.length, esperado: bytes.length };
  };
  function registrar(){
    const oro = globalThis.MDVForjaOro;
    if(!oro || registrar.hecho) return;
    oro.register({
      id: 'proyectos-terminal', name: 'Terminal', file: 'proyectos/terminal.js',
      description: 'Terminal bash local (con ABRIR_FORJAS_PC); los permisos de las IAs los pone el Escudo',
      capabilities: [{
        id:'terminal.estado',label:'Comprobar si la terminal local está conectada y conocer su carpeta de trabajo',
        handler:'mdvForjaTerminalEstado',tags:['terminal','estado'],outputs:['activa','raiz','codigo','error'],cost:'low'
      },{
        id: 'galeria.alpc',
        label: 'Guardar en una carpeta del PC (por la terminal) una pieza de la galería creada por una Forja',
        handler: 'mdvForjaGaleriaAlPC', tags: ['galeria', 'archivo', 'entregar', 'pc'],
        inputs: ['uid', 'ruta?'], outputs: ['ruta', 'bytes'], cost: 'low'
      },{
        id: 'terminal.ejecutar',
        label: 'Terminal local: ejecutar un comando bash. Obedece al Escudo: consultas sin preguntar; cambios según el modo; borrar o sobrescribir lo existente, conectarse fuera del equipo o tocar secretos siempre pregunta',
        handler: 'mdvForjaTerminal', tags: ['terminal', 'bash', 'comando', 'pruebas', 'sistema'],
        inputs: ['cmd', 'cwd?', 'timeoutSec?'], outputs: ['salida', 'codigo'], cost: 'medium'
      }]
    });
    registrar.hecho = true;
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', registrar, { once: true });
  else registrar();

  /* ═══ SEC-CONSOLA: consola embebida en sección del menú lateral ═══ */
  function montarSecConsola(){
    const sec = document.getElementById('sec-consola');
    if(!sec || sec.dataset.montada) return;
    sec.dataset.montada = '1';
    const salidaEl = document.getElementById('consola-pc-salida');
    const entradaEl = document.getElementById('consola-pc-entrada');
    const estadoEl = document.getElementById('consola-estado');
    const atajosEl = document.getElementById('consola-atajos');
    if(!salidaEl || !entradaEl) return;

    /* Salida duplicada: hook para que sec-consola reciba lo mismo que la ventana flotante */
    _escribirHooks.push(function(txt){
      salidaEl.textContent += txt;
      if(salidaEl.textContent.length > 300000)
        salidaEl.textContent = '[…recortado…]\n' + salidaEl.textContent.slice(-200000);
      salidaEl.scrollTop = salidaEl.scrollHeight;
    });

    /* Estado */
    function actualizarEstado(){
      consultarEstado().then(r => {
        if(r.activa){
          estadoEl.innerHTML = '🟢 Terminal conectada · <b>' + (r.raiz||'') + '</b>';
          entradaEl.disabled = false;
        }else{
          estadoEl.innerHTML = '🔴 ' + (r.error || 'Sin conexión') + ' · Abre con <code>ABRIR_FORJAS_PC.sh</code>';
          entradaEl.disabled = true;
        }
      });
    }
    actualizarEstado();

    /* Atajos */
    const cmds = [
      ['Estado', () => actualizarEstado()],
      ['ollama ps', () => lanzarSec('ollama ps')],
      ['Memoria', () => lanzarSec('free -h')],
      ['Disco', () => lanzarSec('df -h')],
      ['Parar', () => parar()],
      ['Limpiar', () => { salidaEl.textContent = ''; if(salida) salida.textContent = ''; }],
      ['Copiar', () => { if(navigator.clipboard) navigator.clipboard.writeText(salidaEl.textContent); }]
    ];
    cmds.forEach(([t, fn]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mini-btn'; b.textContent = t;
      b.addEventListener('click', fn);
      atajosEl.appendChild(b);
    });

    /* Permisos de las IAs: los del Escudo */
    atajosEl.parentElement.insertBefore(indicadorEscudo(), atajosEl.nextSibling);

    /* Input */
    const histSec = []; let posSec = 0;
    function lanzarSec(c){ if(!c.trim()) return; histSec.push(c); posSec = histSec.length; entradaEl.value = ''; ejecutar(c).catch(()=>{}); }
    entradaEl.addEventListener('keydown', e => {
      if(e.key === 'Enter') lanzarSec(entradaEl.value);
      else if(e.key === 'ArrowUp' && histSec.length){ posSec = Math.max(0, posSec-1); entradaEl.value = histSec[posSec]||''; e.preventDefault(); }
      else if(e.key === 'ArrowDown' && histSec.length){ posSec = Math.min(histSec.length, posSec+1); entradaEl.value = histSec[posSec]||''; e.preventDefault(); }
      else if(e.key === 'c' && e.ctrlKey) parar();
    });

    /* Tab switch */
    window.mdvConsolaTab = function(tab){
      const tabs = sec.querySelectorAll('#consola-tabs button');
      tabs.forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
      document.getElementById('consola-pc').style.display = tab === 'pc' ? 'flex' : 'none';
      document.getElementById('consola-sandbox').style.display = tab === 'sandbox' ? 'block' : 'none';
      if(tab === 'pc') actualizarEstado();
      if(tab === 'sandbox'){
        /* Copiar contenido del termOutput (sandbox original) al panel de consola */
        const orig = document.getElementById('termOutput');
        const dest = document.getElementById('consola-sandbox-output');
        if(orig && dest) dest.innerHTML = orig.innerHTML;
      }
    };
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarSecConsola, { once: true });
  else setTimeout(montarSecConsola, 0);
})();

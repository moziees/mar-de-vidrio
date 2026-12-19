#!/usr/bin/env node
/* Mar de Vidrio · actualizarse solo.
   Uso (lo puede ejecutar la IA con la terminal, o tú):
     node herramientas/actualizar.js            busca el zip más nuevo y lo aplica
     node herramientas/actualizar.js --ver      solo dice qué cambiaría, sin tocar nada
     node herramientas/actualizar.js RUTA.zip   usa ese zip
     node herramientas/actualizar.js --forzar   aplica aunque no sea más nuevo
   Reglas: solo copia lo que cambia; antes guarda una copia de lo reemplazado en ~/.mdv-respaldos/actualizacion-FECHA;
   no borra nada; no toca tus datos (workspace, mdv_memoria, mdv_galeria, .mdv*, node_modules). Sin root. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), crypto = require('crypto');

const raiz = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const soloVer = args.includes('--ver'), forzar = args.includes('--forzar');
const zipArg = args.find(a => !a.startsWith('--'));
const log = (...a) => console.log(...a);

const PROTEGIDO = [/^workspace\/(copias|tareas)\//, /^workspace\/estado-chat/, /^mdv_memoria\//, /^mdv_galeria\//, /^\.mdv/, /(^|\/)node_modules\//, /\.log$/, /\.bak$/];
const protegido = rel => PROTEGIDO.some(r => r.test(rel));

const verNum = v => String(v || '0').split('.').map(n => parseInt(n, 10) || 0);
function cmp(a, b){ const x = verNum(a), y = verNum(b); for(let i = 0; i < Math.max(x.length, y.length); i++){ const d = (x[i] || 0) - (y[i] || 0); if(d) return d; } return 0; }
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const tiene = c => { try{ cp.execFileSync('sh', ['-c', 'command -v ' + c], { stdio: 'ignore' }); return true; }catch(_){ return false; } };

function versionActual(){
  try{ return String(JSON.parse(fs.readFileSync(path.join(raiz, 'MANIFIESTO.json'), 'utf8')).version || '0'); }catch(_){ return '0'; }
}
function versionDelNombre(f){ const m = /v(\d+(?:\.\d+)*)/i.exec(path.basename(f)); return m ? m[1] : null; }

function buscarZip(){
  if(zipArg){ if(!fs.existsSync(zipArg)) throw Error('No existe ese zip: ' + zipArg); return zipArg; }
  const h = os.homedir();
  const dirs = [path.join(raiz, 'actualizaciones'), path.join(h, 'Descargas'), path.join(h, 'Downloads'), path.join(h, 'Escritorio'), path.join(h, 'Desktop'), h, path.dirname(raiz)];
  const vistos = new Set(), hallados = [];
  for(const d of dirs){
    let nombres = []; try{ nombres = fs.readdirSync(d); }catch(_){ continue; }
    for(const n of nombres){
      if(!/^Mar_de_Vidrio.*\.zip$/i.test(n)) continue;
      const f = path.join(d, n); if(vistos.has(f)) continue; vistos.add(f);
      const v = versionDelNombre(f); if(v) hallados.push({ f, v });
    }
  }
  if(!hallados.length) return null;
  hallados.sort((a, b) => cmp(b.v, a.v));
  return hallados[0].f;
}

function extraer(zip, destino){
  fs.mkdirSync(destino, { recursive: true });
  if(tiene('unzip')) cp.execFileSync('unzip', ['-q', '-o', zip, '-d', destino], { stdio: 'inherit' });
  else if(tiene('python3')) cp.execFileSync('python3', ['-I', '-m', 'zipfile', '-e', zip, destino], { stdio: 'inherit' });
  else if(tiene('bsdtar')) cp.execFileSync('bsdtar', ['-xf', zip, '-C', destino], { stdio: 'inherit' });
  else throw Error('No encuentro unzip ni python3 para abrir el zip.');
  const sub = fs.readdirSync(destino).filter(n => fs.statSync(path.join(destino, n)).isDirectory());
  const base = fs.existsSync(path.join(destino, 'MANIFIESTO.json')) ? destino : (sub.length === 1 ? path.join(destino, sub[0]) : destino);
  if(!fs.existsSync(path.join(base, 'MANIFIESTO.json'))) throw Error('Ese zip no parece Mar de Vidrio (falta MANIFIESTO.json).');
  return base;
}
function* archivos(dir, rel = ''){
  for(const n of fs.readdirSync(path.join(dir, rel))){
    const r = rel ? rel + '/' + n : n, p = path.join(dir, r), st = fs.lstatSync(p);
    if(st.isDirectory()) yield* archivos(dir, r); else if(st.isFile()) yield r;
  }
}
function correrPruebas(){
  const dir = path.join(raiz, 'pruebas'); let lista = [];
  try{ lista = fs.readdirSync(dir).filter(n => n.endsWith('.cjs')).sort(); }catch(_){}
  const fallan = [];
  for(const n of lista){ const r = cp.spawnSync(process.execPath, [path.join(dir, n)], { cwd: raiz, timeout: 90000 }); if(r.status !== 0) fallan.push(n); }
  return { total: lista.length, fallan };
}
function ancestroServidor(){
  // El servidor de Mar de Vidrio (server.ts) es ancestro de esta terminal cuando la orden viene de la casa.
  try{
    let pid = process.ppid;
    for(let i = 0; i < 12 && pid > 1; i++){
      const cmd = fs.readFileSync('/proc/' + pid + '/cmdline', 'utf8').replace(/\0/g, ' ');
      if(/server\.ts/.test(cmd)) return pid;
      const st = fs.readFileSync('/proc/' + pid + '/stat', 'utf8');
      pid = parseInt(st.slice(st.lastIndexOf(')') + 2).split(' ')[1], 10);
    }
  }catch(_){}
  return null;
}

try{
  const actual = versionActual();
  const zip = buscarZip();
  if(!zip){
    log('Versión instalada: ' + actual + '.');
    log('No encuentro ningún zip nuevo. Déjalo en la carpeta "actualizaciones" de este proyecto o en Descargas (nombre Mar_de_Vidrio_vX.Y.zip) y vuelve a decirme que me actualice.');
    process.exit(0);
  }
  const vz = versionDelNombre(zip);
  if(!forzar && vz && cmp(vz, actual) <= 0){
    log('Versión instalada: ' + actual + '. El zip más nuevo que encuentro es la ' + vz + ' (' + zip + '). Ya estás al día.');
    process.exit(0);
  }
  log('Actualizo de la ' + actual + ' a la ' + (vz || '?') + ' con ' + zip);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mdv-act-'));
  let base;
  try{ base = extraer(zip, tmp); }catch(e){ fs.rmSync(tmp, { recursive: true, force: true }); throw e; }

  // Solo se aplican los archivos que el manifiesto de la versión nueva declara como código; tus datos nunca están ahí.
  let declarados = null;
  try{ declarados = new Set(JSON.parse(fs.readFileSync(path.join(base, 'MANIFIESTO.json'), 'utf8')).archivos.map(x => x.ruta)); }catch(_){}
  const cambian = [];
  for(const rel of archivos(base)){
    if(protegido(rel) || rel === 'MANIFIESTO.json') continue;
    if(declarados && !declarados.has(rel)) continue;
    const dst = path.join(raiz, rel);
    if(fs.existsSync(dst) && fs.statSync(dst).isFile() && sha(dst) === sha(path.join(base, rel))) continue;
    cambian.push(rel);
  }
  const nuevos = cambian.filter(r => !fs.existsSync(path.join(raiz, r))).length;
  log('Cambian ' + cambian.length + ' archivos (' + nuevos + ' nuevos, ' + (cambian.length - nuevos) + ' reemplazados). Tus datos no se tocan.');
  if(soloVer){
    cambian.slice(0, 40).forEach(r => log('  ' + r));
    if(cambian.length > 40) log('  … y ' + (cambian.length - 40) + ' más');
    fs.rmSync(tmp, { recursive: true, force: true });
    process.exit(0);
  }

  const probar = !args.includes('--sinprobar');
  let medida = null;
  if(probar){ log('Mido cómo funciona ahora, para comparar después…'); medida = correrPruebas(); }
  const sello = new Date().toISOString().replace(/[:.]/g, '-');
  const copias = path.join(os.homedir(), '.mdv-respaldos', 'actualizacion-' + sello);
  let respaldados = 0;
  for(const rel of cambian){
    const dst = path.join(raiz, rel);
    if(fs.existsSync(dst)){
      const b = path.join(copias, rel); fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(dst, b); respaldados++;
    }
  }
  const lockCambia = cambian.includes('PubliForge/package-lock.json') || cambian.includes('PubliForge/package.json');
  const servidorCambia = cambian.some(r => r === 'PubliForge/server.ts' || r.startsWith('PubliForge/dist/') || r.startsWith('PubliForge/src/'));
  for(const rel of cambian){
    const dst = path.join(raiz, rel); fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(path.join(base, rel), dst);
    try{ fs.chmodSync(dst, fs.statSync(path.join(base, rel)).mode); }catch(_){}
  }
  // Limpia los .js de assets viejos que ya no existen en la nueva compilación sin borrar nada: se dejan (no se corta nada).
  try{ fs.mkdirSync(copias, { recursive: true }); fs.copyFileSync(path.join(raiz, 'MANIFIESTO.json'), path.join(copias, 'MANIFIESTO.json')); }catch(_){}
  fs.copyFileSync(path.join(base, 'MANIFIESTO.json'), path.join(raiz, 'MANIFIESTO.json'));
  fs.rmSync(tmp, { recursive: true, force: true });
  log('Copia de lo reemplazado (' + respaldados + ' archivos): ' + copias);

  if(lockCambia){
    log('Cambiaron las dependencias: las instalo (puede tardar)…');
    try{ cp.execSync('npm ci --no-audit --no-fund || npm install --no-audit --no-fund', { cwd: path.join(raiz, 'PubliForge'), stdio: 'inherit' }); }
    catch(e){ log('No pude instalar las dependencias: ' + (e.message || e) + '. Abre de nuevo el lanzador con internet.'); }
  }
  try{
    const v = cp.execFileSync(process.execPath, [path.join(raiz, 'verificar_estado.js')], { cwd: raiz, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim().split('\n').pop();
    log('Comprobación: ' + v);
  }catch(e){ log('Aviso: la comprobación del manifiesto dio diferencias (' + String(e.stdout || e.message).trim().split('\n').pop() + ').'); }

  if(probar && medida){
    const despues = correrPruebas();
    const nuevos = despues.fallan.filter(x => !medida.fallan.includes(x));
    if(nuevos.length){
      let vueltos = 0;
      for(const rel of cambian){
        const org = path.join(copias, rel), dst = path.join(raiz, rel);
        if(fs.existsSync(org)){ fs.copyFileSync(org, dst); vueltos++; }
      }
      log('ACTUALIZACIÓN DESCARTADA: con la ' + (vz || 'nueva') + ' fallan pruebas que antes pasaban (' + nuevos.join(', ') + '). Devolví ' + vueltos + ' archivos a como estaban (los archivos nuevos que añadió se quedan, sin efecto). Sigues en la ' + actual + '.');
      try{ fs.copyFileSync(path.join(copias, 'MANIFIESTO.json'), path.join(raiz, 'MANIFIESTO.json')); }catch(_){}
      process.exit(2);
    }
    log('Pruebas: ' + despues.total + ' en total, ' + despues.fallan.length + ' fallan (antes ' + medida.fallan.length + '). La actualización se queda.');
  }
  log('Listo: ahora estás en la ' + versionActual() + '.');
  if(servidorCambia){
    const pid = ancestroServidor();
    if(pid){
      log('Reinicio el servidor en 3 s (el lanzador lo levanta solo con el mismo enlace). Después recarga la página con F5.');
      cp.spawn('sh', ['-c', 'sleep 3; kill ' + pid], { detached: true, stdio: 'ignore' }).unref();
    }else{
      log('Para que se note todo: cierra el lanzador y ábrelo otra vez, y recarga la página con F5.');
    }
  }else{
    log('Recarga la página con F5.');
  }
}catch(e){
  console.error('No pude actualizar: ' + (e && e.message || e));
  process.exit(1);
}

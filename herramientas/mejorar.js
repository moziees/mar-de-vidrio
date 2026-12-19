#!/usr/bin/env node
/* Mar de Vidrio · mejorarse con prueba: se queda lo que sirve y se descarta lo que no mejora.
   Para la IA (o para ti), con la terminal:
     node herramientas/mejorar.js iniciar        hace copia del código y mide cómo está ahora (pruebas de regresión)
        ... la IA cambia lo que quiera mejorar ...
     node herramientas/mejorar.js comprobar [--prueba "node pruebas/mi_prueba.cjs"]
                                                 vuelve a medir. SE QUEDA si no rompe nada que antes funcionaba
                                                 (y, si se da --prueba, esa prueba tiene que pasar).
                                                 Si no, DESCARTADA: devuelve los archivos como estaban.
     node herramientas/mejorar.js descartar      vuelve atrás a mano
     node herramientas/mejorar.js estado         qué hay en marcha
   Nada sale del equipo, no hace falta root, y las copias están en ~/.mdv-respaldos/mejora-FECHA. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const raiz = path.resolve(__dirname, '..');
const resp = path.join(os.homedir(), '.mdv-respaldos');
const estadoF = path.join(resp, 'mejora-actual.json');
const [, , orden = 'estado', ...resto] = process.argv;
const log = (...a) => console.log(...a);

const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const SALTA = [/(^|\/)node_modules\//, /\.log$/, /\.bak$/, /^workspace\/(copias|tareas)\//, /^workspace\/estado-chat/, /^mdv_memoria\//, /^mdv_galeria\//];
function codigo(){
  const d = JSON.parse(fs.readFileSync(path.join(raiz, 'MANIFIESTO.json'), 'utf8'));
  return d.archivos.map(a => a.ruta).filter(r => !SALTA.some(x => x.test(r)) && r !== 'MANIFIESTO.json' && fs.existsSync(path.join(raiz, r)));
}
function pruebas(){
  const dir = path.join(raiz, 'pruebas');
  let lista = []; try{ lista = fs.readdirSync(dir).filter(n => n.endsWith('.cjs')).sort(); }catch(_){}
  const ok = [], fallan = [];
  for(const n of lista){
    const r = cp.spawnSync(process.execPath, [path.join(dir, n)], { cwd: raiz, timeout: 90000, encoding: 'utf8' });
    (r.status === 0 ? ok : fallan).push(n);
  }
  return { ok, fallan };
}
function sintaxis(rels){
  const mal = [];
  for(const r of rels){
    if(!/\.(js|cjs|mjs)$/.test(r)) continue;
    const t = cp.spawnSync(process.execPath, ['--check', path.join(raiz, r)], { encoding: 'utf8' });
    if(t.status !== 0) mal.push(r + ': ' + String(t.stderr).split('\n').find(l => /Error/.test(l)));
  }
  return mal;
}
function leer(){ try{ return JSON.parse(fs.readFileSync(estadoF, 'utf8')); }catch(_){ return null; } }
function restaurar(e){
  let n = 0;
  for(const [rel, h] of Object.entries(e.hashes)){
    const dst = path.join(raiz, rel), org = path.join(e.dir, rel);
    if(!fs.existsSync(org)) continue;
    if(!fs.existsSync(dst) || sha(dst) !== h){ fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(org, dst); n++; }
  }
  return n;
}
function cambiados(e){
  return Object.entries(e.hashes).filter(([rel, h]) => !fs.existsSync(path.join(raiz, rel)) || sha(path.join(raiz, rel)) !== h).map(([rel]) => rel);
}

try{
  if(orden === 'iniciar'){
    const rels = codigo();
    const dir = path.join(resp, 'mejora-' + new Date().toISOString().replace(/[:.]/g, '-'));
    const hashes = {};
    for(const r of rels){ const o = path.join(raiz, r), d = path.join(dir, r); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(o, d); hashes[r] = sha(o); }
    log('Copia de ' + rels.length + ' archivos en ' + dir + '. Mido cómo está ahora…');
    const base = pruebas();
    fs.mkdirSync(resp, { recursive: true });
    fs.writeFileSync(estadoF, JSON.stringify({ dir, hashes, base }, null, 1));
    log('Punto de partida: ' + base.ok.length + ' pruebas bien, ' + base.fallan.length + ' fallan' + (base.fallan.length ? ' (' + base.fallan.join(', ') + ')' : '') + '.');
    log('Ahora haz la mejora y cuando acabes ejecuta: node herramientas/mejorar.js comprobar [--prueba "orden"]');
  }else if(orden === 'comprobar'){
    const e = leer(); if(!e) throw Error('No hay nada iniciado. Ejecuta primero: node herramientas/mejorar.js iniciar');
    const i = resto.indexOf('--prueba'); const prueba = i >= 0 ? resto[i + 1] : '';
    const cam = cambiados(e);
    if(!cam.length){ log('No has cambiado ningún archivo desde "iniciar". Nada que comprobar.'); process.exit(0); }
    log('Cambiados (' + cam.length + '): ' + cam.slice(0, 12).join(', ') + (cam.length > 12 ? ' …' : ''));
    const motivos = [];
    const mal = sintaxis(cam); if(mal.length) motivos.push('sintaxis rota en ' + mal.join('; '));
    let despues = { ok: [], fallan: [] };
    if(!mal.length){
      despues = pruebas();
      const nuevos = despues.fallan.filter(x => !e.base.fallan.includes(x));
      if(nuevos.length) motivos.push('ahora fallan pruebas que antes pasaban: ' + nuevos.join(', '));
    }
    let pruebaOk = null;
    if(prueba && !motivos.length){
      const r = cp.spawnSync('bash', ['-lc', prueba], { cwd: raiz, encoding: 'utf8', timeout: 300000 });
      pruebaOk = r.status === 0;
      log('Prueba de la mejora (' + prueba + '): ' + (pruebaOk ? 'PASA' : 'NO PASA') + (pruebaOk ? '' : '\n' + String(r.stdout + r.stderr).trim().split('\n').slice(-6).join('\n')));
      if(!pruebaOk) motivos.push('la prueba de la mejora no pasa');
    }
    const arregla = e.base.fallan.filter(x => despues.ok.includes(x));
    if(motivos.length){
      const n = restaurar(e);
      log('DESCARTADA: ' + motivos.join(' | ') + '. Devolví ' + n + ' archivos a como estaban.');
      process.exitCode = 2;
    }else{
      log('SE QUEDA: pruebas ' + despues.ok.length + ' bien, ' + despues.fallan.length + ' fallan (antes ' + e.base.fallan.length + ')' + (arregla.length ? '; arregla: ' + arregla.join(', ') : '') + (pruebaOk ? '; y su prueba pasa' : (prueba ? '' : '; sin prueba propia: solo se sabe que no rompe nada')) + '.');
      try{ fs.unlinkSync(estadoF); }catch(_){}
      log('(La copia anterior sigue en ' + e.dir + ' por si quieres volver.)');
    }
  }else if(orden === 'descartar'){
    const e = leer(); if(!e) throw Error('No hay nada iniciado.');
    log('Devolví ' + restaurar(e) + ' archivos a como estaban.'); try{ fs.unlinkSync(estadoF); }catch(_){}
  }else{
    const e = leer();
    log(e ? 'Hay una mejora en marcha (copia en ' + e.dir + '); cambiados hasta ahora: ' + cambiados(e).length + '.' : 'No hay ninguna mejora en marcha. Usa: node herramientas/mejorar.js iniciar');
  }
}catch(err){ console.error('mejorar: ' + (err && err.message || err)); process.exit(1); }

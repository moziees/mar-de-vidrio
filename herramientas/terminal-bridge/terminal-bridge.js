#!/usr/bin/env node
/**
 * terminal-bridge.js — Puente terminal local para Mar de Vidrio.
 *
 * Servidor HTTP local que ejecuta comandos permitidos y devuelve stdout/stderr.
 * Diseñado para que la app pueda lanzar operaciones reales en esta máquina
 * (npm run build, node --version, git status...) sin shell libre.
 *
 * Seguridad:
 *  - Escucha SOLO en 127.0.0.1 (no accesible desde red).
 *  - Exige token de sesión en cada petición (cabecera x-mdv-token).
 *  - Lista blanca de ejecutables; rechaza todo lo demás.
 *  - Directorio de trabajo confinado a la raíz del proyecto.
 *  - Timeout por comando.
 *  - Sin shell: los argumentos se pasan como array, sin interpretación.
 *
 * Uso:
 *   node herramientas/terminal-bridge/terminal-bridge.js --root ..
 *   (el token se imprime al arrancar; se puede fijar con --token=...)
 */

'use strict';

const http = require('http');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawn } = require('child_process');

// ---------- Argumentos ----------
const args = process.argv.slice(2);
function argValor(nombre, porDefecto) {
  const p = args.find(a => a.startsWith(`--${nombre}=`));
  if (p) return p.slice(nombre.length + 3);
  const i = args.indexOf(`--${nombre}`);
  if (i !== -1 && args[i + 1] && !args[i + 1].startsWith('--')) return args[i + 1];
  return porDefecto;
}

const PUERTO = parseInt(argValor('puerto', '4321'), 10);
const RAIZ = path.resolve(argValor('root', path.join(__dirname, '..', '..')));
const TOKEN = argValor('token', crypto.randomBytes(24).toString('hex'));
const TIMEOUT_MS = parseInt(argValor('timeout', '120000'), 10);
const MAX_SALIDA = parseInt(argValor('maxsalida', '200000'), 10);

// ---------- Lista blanca ----------
// Ejecutables permitidos. 'npm' y 'npx' cubren los scripts típicos.
const PERMITIDOS = new Set([
  'node', 'npm', 'npx', 'git',
  'ls', 'cat', 'sha256sum', 'wc', 'head', 'tail', 'find', 'grep',
  'python3', 'python',
]);

// ---------- Utilidades ----------
function fueraDeRaiz(cwd) {
  const resuelto = path.resolve(RAIZ, cwd || '.');
  return resuelto !== RAIZ && !resuelto.startsWith(RAIZ + path.sep);
}

function responder(res, codigo, obj) {
  const cuerpo = JSON.stringify(obj);
  res.writeHead(codigo, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(cuerpo),
  });
  res.end(cuerpo);
}

function ejecutar(comando, argsComando, cwd) {
  return new Promise((resolve) => {
    let salida = '';
    let errorSalida = '';
    let excedido = false;
    let terminado = false;

    const hijo = spawn(comando, argsComando, {
      cwd,
      shell: false,
      env: { ...process.env, NO_COLOR: '1' },
      windowsHide: true,
    });

    const temporizador = setTimeout(() => {
      if (!terminado) {
        excedido = true;
        try { hijo.kill('SIGKILL'); } catch (_) {}
      }
    }, TIMEOUT_MS);

    hijo.stdout.on('data', (b) => {
      if (salida.length < MAX_SALIDA) salida += b.toString('utf8');
    });
    hijo.stderr.on('data', (b) => {
      if (errorSalida.length < MAX_SALIDA) errorSalida += b.toString('utf8');
    });

    hijo.on('error', (e) => {
      if (terminado) return;
      terminado = true;
      clearTimeout(temporizador);
      resolve({ ok: false, codigo: -1, salida, error: String(e.message || e), excedido });
    });

    hijo.on('close', (codigo) => {
      if (terminado) return;
      terminado = true;
      clearTimeout(temporizador);
      resolve({
        ok: codigo === 0 && !excedido,
        codigo: codigo === null ? -1 : codigo,
        salida,
        error: errorSalida,
        excedido,
      });
    });
  });
}

// ---------- Servidor ----------
const servidor = http.createServer((req, res) => {
  // CORS mínimo para localhost (la app puede abrirse desde file:// o localhost)
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('access-control-allow-headers', 'content-type, x-mdv-token');
  res.setHeader('access-control-allow-methods', 'POST, GET, OPTIONS');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/salud') {
    responder(res, 200, { ok: true, servicio: 'terminal-bridge', raiz: RAIZ, version: 1 });
    return;
  }

  if (req.method !== 'POST' || req.url !== '/ejecutar') {
    responder(res, 404, { ok: false, error: 'Ruta no encontrada' });
    return;
  }

  // Token
  const tokenRecibido = req.headers['x-mdv-token'];
  if (!tokenRecibido || tokenRecibido !== TOKEN) {
    responder(res, 401, { ok: false, error: 'Token inválido' });
    return;
  }

  let cuerpo = '';
  req.on('data', (chunk) => {
    cuerpo += chunk;
    if (cuerpo.length > 1_000_000) {
      try { req.destroy(); } catch (_) {}
    }
  });

  req.on('end', async () => {
    let datos;
    try {
      datos = JSON.parse(cuerpo || '{}');
    } catch (_) {
      responder(res, 400, { ok: false, error: 'JSON inválido' });
      return;
    }

    const { comando, args: argsComando, cwd } = datos;

    if (typeof comando !== 'string' || !comando) {
      responder(res, 400, { ok: false, error: 'Falta "comando"' });
      return;
    }
    if (!PERMITIDOS.has(comando)) {
      responder(res, 403, {
        ok: false,
        error: `Comando no permitido: ${comando}`,
        permitidos: [...PERMITIDOS],
      });
      return;
    }
    if (argsComando !== undefined && !Array.isArray(argsComando)) {
      responder(res, 400, { ok: false, error: '"args" debe ser array' });
      return;
    }
    if (fueraDeRaiz(cwd)) {
      responder(res, 403, { ok: false, error: 'cwd fuera de la raíz permitida' });
      return;
    }

    const directorio = path.resolve(RAIZ, cwd || '.');
    if (!fs.existsSync(directorio)) {
      responder(res, 400, { ok: false, error: `Directorio no existe: ${directorio}` });
      return;
    }

    const resultado = await ejecutar(comando, argsComando || [], directorio);
    responder(res, 200, {
      ...resultado,
      comando,
      args: argsComando || [],
      cwd: directorio,
      fecha: new Date().toISOString(),
    });
  });
});

servidor.listen(PUERTO, '127.0.0.1', () => {
  console.log('==============================================');
  console.log(' terminal-bridge — Mar de Vidrio');
  console.log('==============================================');
  console.log(` Escuchando en : http://127.0.0.1:${PUERTO}`);
  console.log(` Raíz permitida: ${RAIZ}`);
  console.log(` Token sesión  : ${TOKEN}`);
  console.log(` Timeout       : ${TIMEOUT_MS} ms`);
  console.log('');
  console.log(' Comandos permitidos:');
  console.log('   ' + [...PERMITIDOS].join(', '));
  console.log('');
  console.log(' Prueba rápida:');
  console.log(`   curl -s http://127.0.0.1:${PUERTO}/salud`);
  console.log('');
  console.log(' Ejemplo:');
  console.log(`   curl -s -X POST http://127.0.0.1:${PUERTO}/ejecutar \\`);
  console.log(`     -H "content-type: application/json" \\`);
  console.log(`     -H "x-mdv-token: ${TOKEN}" \\`);
  console.log(`     -d '{"comando":"node","args":["--version"]}'`);
  console.log('==============================================');
});

process.on('SIGINT', () => {
  console.log('\nCerrando terminal-bridge...');
  servidor.close(() => process.exit(0));
});
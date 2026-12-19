// Verificación de la lógica de limpieza de forjas.
// Sin dependencias: el sandbox solo permite require relativo del conjunto declarado.

const HTML_BUENO = `<!DOCTYPE html>
<html lang="es"><head><title>x</title></head>
<body>
<div class="panel-body" hidden="" id="sec-forjas"></div>
<div class="panel-body" hidden="" id="sec-red"></div>
<div class="side-modulos" id="forjaBar"><nav><button onclick="forjaVer('vjuegos')">Videojuegos</button><button onclick="abrirModuloSocial('galeria')">Galeria</button></nav></div>
<div class="side-modulos" id="motorForjaBar"><details><summary>Motores</summary></details></div>
<script src="core/runtime.js"></script>
<script src="core/motores.js"></script>
<script src="workspace/arbol.js"></script>
<script src="memoria/indice.js"></script>
<script src="forjas/motores-forjas.js"></script>
<script src="forjas/videojuegos.js"></script>
</body>
</html>`;

const HTML_MALO = `<!DOCTYPE html>
<html><body>
<div id="sideModulosSociales"></div>
<script src="core/runtime.js"></script>
</body></html>
<script>var x=1;</script>`;

function cuenta(s, lit) {
  return s.split(lit).length - 1;
}

function verificar(html) {
  const fallos = [];
  const chk = (n, ok, d) => { if (!ok) fallos.push(n + (d !== undefined ? ' · ' + d : '')); };

  chk('empieza con DOCTYPE', html.trim().toLowerCase().startsWith('<!doctype html'));
  chk('tiene body', html.indexOf('<body') !== -1);
  chk('tiene </body>', html.indexOf('</body>') !== -1);
  chk('termina en </html>', html.trim().endsWith('</html>'));
  const ab = cuenta(html, '<script');
  const ce = cuenta(html, '</script>');
  chk('balance script', ab === ce, ab + '/' + ce);
  chk('carga forjas/motores-forjas.js', html.indexOf('<script src="forjas/motores-forjas.js"') !== -1);
  chk('carga forjas/videojuegos.js', html.indexOf('<script src="forjas/videojuegos.js"') !== -1);
  for (const h of ['id="forjaBar"', 'id="motorForjaBar"', 'abrirModuloSocial', 'forjaVer']) {
    chk('presente ' + h, html.indexOf(h) !== -1);
  }
  chk('forjaBar una sola vez', cuenta(html, 'id="forjaBar"') === 1, cuenta(html, 'id="forjaBar"'));
  chk('motorForjaBar una sola vez', cuenta(html, 'id="motorForjaBar"') === 1, cuenta(html, 'id="motorForjaBar"'));
  for (const f of ['core/runtime.js', 'core/motores.js', 'workspace/arbol.js', 'memoria/indice.js']) {
    chk('carga ' + f, html.indexOf('<script src="' + f + '"') !== -1);
  }
  chk('un solo </html>', cuenta(html, '</html>') === 1, cuenta(html, '</html>'));
  chk('sec-forjas presente', html.indexOf('id="sec-forjas"') !== -1);
  chk('sec-forjas sin desactivar', html.indexOf('data-forjas-desactivadas') === -1);
  return fallos;
}

const bien = verificar(HTML_BUENO);
if (bien.length) throw new Error('El HTML limpio NO debe fallar: ' + bien.join(' | '));
console.log('OK · HTML limpio supera las 13 comprobaciones');

const mal = verificar(HTML_MALO);
if (mal.length < 4) throw new Error('El HTML sucio debería acumular fallos, solo dio ' + mal.length);
console.log('OK · HTML sucio detectado con ' + mal.length + ' fallos:');
for (const f of mal) console.log('   · ' + f);

console.log('');
console.log('TODAS LAS COMPROBACIONES SUPERADAS');
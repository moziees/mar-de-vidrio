const fs=require('fs'), path=require('path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('Mar_de_Vidrio.html');
const hist=read('redes/historias.js');
const social=read('redes/social.js');
const wa=read('fuentes/workspace/archivos.js');
const wp=read('workspace/proyectos.js');
const mi=read('memoria/indice.js');
const chats=read('fuentes/memoria/chats.js');
const perfiles=read('fuentes/memoria/perfiles.js');
const copias=read('fuentes/memoria/copias.js');
let ok=0;
function test(name,cond){if(!cond){console.error('FAIL',name);process.exitCode=1}else{console.log('OK  ',name);ok++}}
const redMain=(html.match(/<button[^>]*data-sec="red"[^>]*>/g)||[]).length;
test('una sola entrada principal data-sec=red',redMain===1);
test('no existe sec-p2p paralelo',!html.includes('id="sec-p2p"'));
test('redP2P existe una sola vez',(html.match(/id="redP2P"/g)||[]).length===1);
const secRed=html.indexOf('id="sec-red"'), redP2P=html.indexOf('id="redP2P"'), nextPanel=html.indexOf('id="sec-escuela"');
test('redP2P pertenece fisicamente a sec-red',secRed>=0&&redP2P>secRed&&(nextPanel<0||redP2P<nextPanel));
test('router social interno existe',/function\s+redAbrirModuloInterno\s*\(/.test(hist));
test('abrirModuloSocial corta antes de ventanas para sociales',/const interno=.*MDV_MODULOS_SOCIALES[\s\S]{0,350}if\(interno\)[\s\S]{0,250}return;/.test(hist));
test('barra interna usa router interno',social.includes("redAbrirModuloInterno(b.dataset.moduloSocial)"));
test('forja cierra antes de abrir workspace',hist.includes("ocultarModuloSocial(nombre,false);openPanel('workspace')"));
test('forja cierra antes de abrir galeria',hist.includes("ocultarModuloSocial(nombre,false);abrirModuloSocial('galeria')"));
// Workspace: archivos.js es propietario del handle y de IO; proyectos es capa de integración.
test('wsHandle se declara en archivos.js',/let\s+wsHandle\s*=/.test(wa));
test('proyectos no redeclara wsHandle',!/\b(?:let|const|var)\s+wsHandle\b/.test(wp));
test('proyectos persiste a PC mediante wsWrite',wp.includes('await wsWrite('));
test('proyectos mantiene metadatos separados',wp.includes("const PY_LS = 'mdv_proyectos_v1'"));
// Memoria: cada almacén conserva dueño propio y el índice agrega por lectura/referencia.
test('indice posee solo mdv_memoria_v1',mi.includes("const MDV_MEM_KEY = 'mdv_memoria_v1'"));
test('indice recolecta perfiles/proyectos sin sustituir sus almacenes',mi.includes('profiles.forEach')&&mi.includes('mdvProyLeer().forEach'));
test('chats conserva almacén propio',chats.includes("const CHATS_KEY = 'mdv_chats_v1'"));
test('perfiles conserva almacén propio',perfiles.includes("const PROF_KEY = 'mdv_profiles_v1'"));
test('copias escribe manifiestos en mdv_copias',copias.includes("'mdv_copias/copia_'"));
test('Corazón ya no forma parte del proyecto',!fs.existsSync(path.join(root,'memoria/corazon.js'))&&!html.includes('id="sec-corazon"')&&!html.includes('memoria/corazon.js'));
console.log(`\n${ok} comprobaciones aprobadas`);

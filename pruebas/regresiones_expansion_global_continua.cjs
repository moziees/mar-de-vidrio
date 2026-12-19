const fs=require('fs');
function read(p){return fs.readFileSync(p,'utf8')}
const vg=read('forjas/videojuegos.js'), html=read('Mar_de_Vidrio.html'), social=read('redes/social.js'), hist=read('redes/historias.js'), caps=read('fuentes/workspace/capacidades.js'), agente=read('fuentes/workspace/agente.js');
const tests=[];function t(name,ok){tests.push([name,!!ok])}
t('Videojuegos admite plantilla narrativo abierta', /j\.plantilla==='narrativo'/.test(vg)&&/function vgNarrativo\(/.test(vg)&&/data-vp="narrativo"/.test(html));
t('Narrativa conserva escenas, decisiones y referencia NarraForge', /vgNarrativaAEscenas/.test(vg)&&/vgCrearDesdeNarrativa/.test(vg)&&/narrativaRef/.test(vg));
t('Proyecto de videojuego es portable y reabrible', /mdv-videojuego-v1/.test(vg)&&/vgProyectoGaleria/.test(vg)&&/vgProyectoRedes/.test(vg)&&/vgProyectoP2P/.test(vg)&&/vgImportarProyectoPortable/.test(vg));
t('Galería puede volver al origen Videojuegos', /kind==='videojuego'/.test(hist)&&/vgImportarProyectoPortable/.test(hist));
t('Adjuntar P2P usa transporte compartido, no bucle manual duplicado', /p2pFile'[\s\S]{0,900}mdvRedEnviarArchivoP2P/.test(social)&&!/p2pFile'[\s\S]{0,1800}const CH = redChatChunkBytes\(\)/.test(social));
t('Inventario incluye Redes/P2P/Compositor/PC/vendor', ['social.redes','social.p2p','studio.compositor','workspace.pcusb','engines.vendor'].every(x=>caps.includes(x)));
t('Inventario incluye Forjas de base ampliadas', ['forja.mundo','forja.ojos','forja.motor','forja.oficio','forja.tiempo','forja.git'].every(x=>caps.includes(x)));
t('Agente recibe inventario real antes de trabajar', /mdvCapabilityInventoryPrompt/.test(agente)&&/INVENTARIO REAL DEL ENTORNO/.test(caps));
for(const [n,ok] of tests)console.log((ok?'OK ':'FAIL ')+n);
const fail=tests.filter(x=>!x[1]);console.log(`TOTAL ${tests.length} · OK ${tests.length-fail.length} · FAIL ${fail.length}`);process.exit(fail.length?1:0);

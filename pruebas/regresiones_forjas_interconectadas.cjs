const fs=require('fs'),path=require('path'),assert=require('assert');
const R=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(R,p),'utf8');let ok=0;
function t(n,f){try{f();console.log('OK',n);ok++}catch(e){console.error('FAIL',n,e.message);process.exitCode=1}}
const mundo=read('forjas/mundo-ojos-git.js'),motor=read('forjas/motor-oficio.js'),tiempo=read('forjas/tiempo.js'),vg=read('forjas/videojuegos.js'),gal=read('redes/historias.js'),mont=read('estudios/montaje.js'),html=read('Mar_de_Vidrio.html');
t('MundoForge sin topes obligatorios',()=>{assert(mundo.includes('tope_global: 0'));assert(mundo.includes("0 = sin límite"));assert(html.includes('0 = sin límite'))});
t('MundoForge y Ojos inicializan botones reales',()=>{assert(mundo.includes('function initMd()'));assert(mundo.includes('function initOj()'));assert(mundo.includes("mdBtnPedir"));assert(mundo.includes("ojBtnMedir"))});
t('MundoForge comparte por almacenes existentes',()=>{for(const x of ['mdObjetoGaleria','mdObjetoRedes','mdObjetoP2P','mdObjetoPC','mdObjetoJuego'])assert(mundo.includes(x))});
t('Videojuegos admite referencias MundoForge',()=>{assert(vg.includes('window.vgAdjuntarMundo'));assert(vg.includes('mundoRefs'));assert(vg.includes('mdv_vg_mundo_pendiente_v1'))});
t('Motor y Oficio reutilizan Galería/Redes/P2P',()=>{for(const x of ['mfGaleria','mfRedes','mfP2P','ofGaleria','ofRedes','ofP2P'])assert(motor.includes(x))});
t('TiempoForge exporta sin borrar estado',()=>{for(const x of ['tfGaleria','tfP2P','tfRedes','tfImportarPortable'])assert(tiempo.includes(x));assert(tiempo.includes('fusionado sin borrar lo existente'))});
t('Galería abre origen real y no manda todo texto a Narra',()=>{assert(gal.includes('mdvGaleriaAbrirOrigen'));assert(gal.includes("kind==='mundo'"));assert(gal.includes("kind==='oficio'"));assert(gal.includes("kind==='tiempoforge'"));assert(gal.includes("p.kind==='text' && (p.narrativaId||p.sourceRef?.kind==='narraforge')"))});
t('Galería ofrece PC y P2P',()=>{assert(gal.includes('Guardar en PC/USB'));assert(gal.includes('Enviar P2P/E2E'))});
t('Compositor conserva origen de Galería',()=>{assert(mont.includes("kind:'gallery',uid:item.uid"));assert(mont.includes('sourceRef:item.sourceRef'))});
t('Compositor tiene proyecto portable PC/P2P/importación',()=>{for(const x of ['mdvMontajeProyectoPortable','mdvMontajeProyectoPC','mdvMontajeProyectoP2P','mdvMontajeImportarArchivos'])assert(mont.includes(x));for(const id of ['mtProyectoPC','mtProyectoP2P','mtProyectoImportBtn'])assert(html.includes(`id="${id}"`))});
console.log(`forjas interconectadas: ${ok}/10`);if(ok!==10)process.exitCode=1;

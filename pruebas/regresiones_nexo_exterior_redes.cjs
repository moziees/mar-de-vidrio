const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const nexo=fs.readFileSync(path.join(root,'redes/nexo.js'),'utf8');
const hist=fs.readFileSync(path.join(root,'redes/historias.js'),'utf8');
const html=fs.readFileSync(path.join(root,'Mar_de_Vidrio.html'),'utf8');
let ok=0,fail=0;function t(n,f){try{f();console.log('OK '+n);ok++}catch(e){console.error('FAIL '+n+' :: '+e.message);fail++}}
t('botones exteriores tienen implementación real',()=>{for(const n of ['mdvNexoCompartir','mdvNexoCopiar','mdvNexoGuardar','mdvNexoAbrirPegado','mdvNexoDesdeRed'])assert(nexo.includes('W.'+n+'='),n)});
t('salida exterior cubre redes dibujadas',()=>{for(const n of ['x','facebook','linkedin','telegram','whatsapp','instagram','tiktok','youtube','discord'])assert(nexo.includes(n),n)});
t('Nexo no publica fuera automáticamente',()=>{assert(nexo.includes('twitter.com/intent/tweet'));assert(nexo.includes('facebook.com/sharer/sharer.php'));assert(nexo.includes('Texto copiado'));assert(!nexo.includes('api.instagram.com'))});
t('entrada exterior guarda procedencia',()=>{assert(nexo.includes("sourceRef:{kind:'external'"));assert(nexo.includes("origen:redExterior(url)"));assert(nexo.includes("mdv_nexo_v1"))});
t('Nexo conecta con Galería P2P Redes y PC',()=>{for(const n of ['galGuardar','mdvRedEnviarArchivoP2P','redPublicar','wsRawWrite'])assert(nexo.includes(n),n)});
t('Nexo importa archivos exteriores accesibles sin fingir redes bloqueadas',()=>{assert(nexo.includes('mdvNexoImportarContenidoURL'));assert(nexo.includes("fetch(url,{mode:'cors'"));assert(nexo.includes("sourceRef:{kind:'external'"));assert(nexo.includes('La red exterior no permite importar el contenido directamente'))});
t('paquete Nexo mantiene compatibilidad v1 y v2',()=>{assert(nexo.includes("['mdv-nexo-1','mdv-nexo-2']"));assert(nexo.includes("formato:'mdv-nexo-2'"))});
t('Red social muestra Galería Escuela y Talleres',()=>{assert(html.includes("abrirModuloSocial('galeria')"));assert(html.includes("mdvRedAbrirEscuela('cursos')"));assert(html.includes("mdvRedAbrirEscuela('taller')"))});
t('Escuela y Talleres usan la sección existente',()=>{assert(hist.includes("abrirVentana('escuela')"));assert(hist.includes("#escBar [data-e=\""));assert(hist.includes("modo==='taller'?'taller':'cursos'"))});
t('Nexo sigue siendo puente y no reemplaza módulos sociales',()=>{for(const s of ['data-r="muro"','data-modulo-social="videos"','data-modulo-social="mensajes"','data-r="autores"','data-modulo-social="comunidades"','data-modulo-social="foro"','data-modulo-social="nexo"'])assert(html.includes(s),s)});
console.log(`NEXO_EXTERIOR ${ok}/${ok+fail}`);if(fail)process.exit(1);

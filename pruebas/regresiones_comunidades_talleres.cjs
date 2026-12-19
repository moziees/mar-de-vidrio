const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const checks=[
 ['taller portable',read('forjas/escuela.js').includes("schema:'mdv-taller-v1'")],
 ['taller destinos',/esTallerGaleria/.test(read('forjas/escuela.js'))&&/esTallerRedes/.test(read('forjas/escuela.js'))&&/esTallerP2P/.test(read('forjas/escuela.js'))&&/esTallerPC/.test(read('forjas/escuela.js'))],
 ['oficio vivo portable',read('fuentes/workspace/oficios.js').includes("schema:'mdv-oficio-vivo-v1'")],
 ['oficio destinos',/mdvTradeGaleria/.test(read('fuentes/workspace/oficios.js'))&&/mdvTradeRedes/.test(read('fuentes/workspace/oficios.js'))&&/mdvTradeP2P/.test(read('fuentes/workspace/oficios.js'))],
 ['comunidad portable',/schema:'mdv-comunidad-v[12]'/.test(read('redes/social.js'))&&read('redes/social.js').includes("['mdv-comunidad-v1','mdv-comunidad-v2']")],
 ['comunidad no exporta secreto por defecto',/redComunidadPortable\(false\)/.test(read('redes/social.js'))],
 ['chat privado portable',/schema:'mdv-chat-privado-v[12]'/.test(read('redes/social.js'))],
 ['chat usa transporte común',/redPrivP2P/.test(read('redes/social.js'))&&/mdvRedEnviarArchivoP2P/.test(read('redes/social.js'))],
 ['UI comunidad destinos',/redComunidadGaleria/.test(read('Mar_de_Vidrio.html'))&&/redComunidadP2P/.test(read('Mar_de_Vidrio.html'))&&/redComunidadPC/.test(read('Mar_de_Vidrio.html'))]
];let fail=0;for(const [n,ok] of checks){console.log((ok?'OK ':'FAIL ')+n);if(!ok)fail++}console.log(`${checks.length-fail}/${checks.length}`);process.exit(fail?1:0);

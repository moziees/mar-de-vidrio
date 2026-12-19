const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const esc=fs.readFileSync(path.join(root,'forjas/escuela.js'),'utf8');
const soc=fs.readFileSync(path.join(root,'redes/social.js'),'utf8');
const his=fs.readFileSync(path.join(root,'redes/historias.js'),'utf8');
const checks=[
 ['Escuela no redefine mdCfg global',!/^function mdCfg\(/m.test(esc)],
 ['Curso portable',esc.includes("schema:'mdv-curso-v1'")&&esc.includes('esCursoPortable')],
 ['Curso a Galería/Red/P2P/PC',['esCursoGaleria','esCursoRed','esCursoP2P','esCursoPC'].every(x=>esc.includes(x))],
 ['Curso reabrible desde Galería',his.includes("kind==='curso'")&&his.includes('esImportarCurso')],
 ['Perfil distingue juegos/historias/cursos/forjas',['videojuego','narraforge','curso','motorforge'].every(x=>soc.includes(x))],
 ['Perfil compartible',soc.includes("compartir.textContent='Compartir perfil'")],
 ['Privados exportables PC/USB',soc.includes('redPrivExportarPC')&&soc.includes('p2pPrivPC')]
];
let ok=0;for(const [n,v] of checks){console.log((v?'OK ':'FAIL ')+n);if(v)ok++;}console.log(ok+'/'+checks.length);process.exit(ok===checks.length?0:1);

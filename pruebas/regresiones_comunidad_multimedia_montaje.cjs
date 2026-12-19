const fs=require('fs');
const social=fs.readFileSync('redes/social.js','utf8');
const hist=fs.readFileSync('redes/historias.js','utf8');
const mont=fs.readFileSync('estudios/montaje.js','utf8');
const html=fs.readFileSync('Mar_de_Vidrio.html','utf8');
const checks=[
 ['comunidad v2',social.includes("schema:'mdv-comunidad-v2'")],
 ['comunidad conserva obras',social.includes('const obras=posts.filter')&&social.includes('multimedia=obras.filter')],
 ['comunidad sin secreto por defecto',social.includes('if(incluirSecreto)d.invitacion=sala.invitacion')],
 ['import comunidad v1/v2',social.includes("['mdv-comunidad-v1','mdv-comunidad-v2']")],
 ['galeria reabre comunidad',hist.includes("if(kind==='comunidad')")&&hist.includes('redComunidadImportarPortable')],
 ['comunidad reabrible',hist.includes("'perfil-social','comunidad','montaje'" )],
 ['montaje a galeria',mont.includes('async function mdvMontajeProyectoGaleria()')],
 ['montaje a redes',mont.includes('async function mdvMontajeProyectoRedes()')&&mont.includes("'Montaje'" )],
 ['montaje sourceRef estable',mont.includes("sourceRef:{kind:'montaje',id:proyecto.id}" )],
 ['boton proyecto galeria',html.includes('id="mtProyectoGaleria"')],
 ['boton proyecto redes',html.includes('id="mtProyectoRedes"')],
 ['proyecto editable separado render',mont.includes("prov:'Compositor Multimedia · proyecto editable'")&&mont.includes("schema:'mdv-video-obra-v1'" )]
];
let ok=0;for(const [n,v] of checks){console.log((v?'OK ':'FAIL ')+n);if(v)ok++;}
console.log(`TOTAL ${ok}/${checks.length}`);process.exit(ok===checks.length?0:1);

const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const social=read('redes/social.js'), montaje=read('estudios/montaje.js'), historias=read('redes/historias.js');
const tests=[
 ['montaje exporta vídeo con identidad de obra', montaje.includes("schema:'mdv-video-obra-v1'") && montaje.includes("sourceRef:{kind:'montaje',id:proyectoId}")],
 ['publicación conserva metadatos de montaje', social.includes('montajeRef:piece.montajeRef') && social.includes('revisionMontaje:piece.revisionMontaje')],
 ['vídeo social es portable', /schema:'mdv-video-social-v[12]'/.test(social) && social.includes('function redVideoPortable')],
 ['vídeo puede volver a Galería', social.includes('function redVideoGaleria')],
 ['vídeo puede ir a PC USB', social.includes('function redVideoPC') && social.includes("mdv_red/videos/" )],
 ['vídeo usa P2P común', social.includes('function redVideoP2P') && social.includes('mdvRedEnviarArchivoP2P')],
 ['vista de vídeo ofrece abrir origen', /Abrir (?:proyecto de montaje|origen)/.test(social)],
 ['router reconoce montaje', historias.includes("if(kind==='montaje')") && historias.includes("'montaje','narraforge'")],
 ['listas de vídeo son portables', social.includes("schema:'mdv-video-listas-v1'") && social.includes('function redListasVideoImportar')],
 ['listas exportan e importan desde UI', social.includes("'Guardar listas'") && social.includes("'Importar listas'")]
];
let ok=0;for(const [n,v] of tests){console.log((v?'OK ':'FAIL ')+n);if(v)ok++;}
console.log(`${ok}/${tests.length}`);process.exit(ok===tests.length?0:1);

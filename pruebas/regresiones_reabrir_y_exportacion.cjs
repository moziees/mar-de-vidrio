const fs=require('fs'),p=require('path');const root=p.resolve(__dirname,'..');const read=f=>fs.readFileSync(p.join(root,f),'utf8');
const checks=[
 ['taller importable',read('forjas/escuela.js').includes('window.esImportarTaller=esImportarTaller')],
 ['oficio vivo importable',read('fuentes/workspace/oficios.js').includes('globalThis.mdvTradeImportar=mdvTradeImportar')],
 ['chat portable v2',read('redes/social.js').includes("schema:'mdv-chat-privado-v2'")],
 ['chat reimportable',read('redes/social.js').includes('window.redPrivImportarPortable=redPrivImportarPortable')],
 ['galeria reabre taller',read('redes/historias.js').includes("kind==='taller'")],
 ['galeria reabre oficio vivo',read('redes/historias.js').includes("kind==='oficio-vivo'")],
 ['galeria reabre chat',read('redes/historias.js').includes("kind==='chat-privado'")],
 ['export checkpoint',read('estudios/montaje.js').includes("MONTAJE_EXPORT_LS='mdv_montaje_export_v1'")],
 ['export interruption state',read('estudios/montaje.js').includes("mdvMontajeExportCheckpoint('interrumpida'")],
 ['export completion state',read('estudios/montaje.js').includes("mdvMontajeExportCheckpoint('completada'")]
];let ok=0;for(const [n,v] of checks){console.log((v?'OK ':'FAIL ')+n);if(v)ok++;}console.log(ok+'/'+checks.length);process.exit(ok===checks.length?0:1);

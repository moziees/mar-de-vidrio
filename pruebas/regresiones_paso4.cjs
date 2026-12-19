const fs=require('fs');
const social=fs.readFileSync('redes/social.js','utf8');
const ses=fs.readFileSync('redes/sesion-compartida.js','utf8');
const gal=fs.readFileSync('fuentes/galeria/estudio.js','utf8');
const pre=fs.readFileSync('fuentes/distribucion/prepublicacion.js','utf8');
const fail=[];const ok=(x,m)=>{if(!x)fail.push(m)};
ok(/indexedDB\.open\('mdv_red_binarios',3\)/.test(social)&&social.includes("createObjectStore('assets'"),'Paso 4 no tiene almacén canónico de assets');
// comprobación textual robusta del id content-addressed
ok(social.includes("id='sha256:'+hash")||social.includes("id=\'sha256:\'+hash")||social.includes("id='sha256:' + hash")||social.includes("id=\"sha256:\"+hash")||social.includes("id='sha256:'+hash"),'asset no está direccionado por SHA-256');
ok(social.includes('async function redChatAssetGC')&&social.includes("redChatAll('files')")&&social.includes("redChatAll('assets')"),'falta GC por referencias reales');
ok(social.includes('sourceRef')&&social.includes("ref.kind==='gallery'"),'files P2P no resuelven referencias a Galería');
ok(ses.includes("sourceRef:{kind:'gallery',uid:item.uid}"),'compartir Galería sigue copiando el Blob al estado P2P');
ok(gal.includes("redChatMaterializeGalleryRefs(uid,it.blob)"),'borrar Galería puede romper referencias externas');
ok(social.includes('redAdjuntoPutDesdeGaleria')&&social.includes("rec.sourceRef={kind:'gallery',uid:piece.uid}"),'Muro sigue duplicando piezas persistidas de Galería');
ok(social.includes('redAdjuntoPutBlob')&&social.includes('assetId=asset.id'),'adjuntos remotos no usan activo canónico');
ok(social.includes('delete out.sourceRef')&&social.includes('assetId:asset.id'),'materialización al borrar Galería no migra referencias a activo canónico');
ok(social.includes("await redChatChunkPut(fid,m.i,redChatBytesAB64(plano),'')"),'Muro P2P todavía escribe chunks fuera del estado valid');
ok(pre.includes("['mdv_red_binarios','assets']")&&pre.includes("['mdv_red_binarios','transfers']"),'preflight no audita assets/transfers');
if(fail.length){console.error('FAIL Paso 4\n- '+fail.join('\n- '));process.exit(1)}
console.log('OK Paso 4: assets canónicos por hash, referencias de Galería/Muro y limpieza por referencias');

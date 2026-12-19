const fs=require('fs');
const jobs=fs.readFileSync('fuentes/modelos/descarga.js','utf8');
const backups=fs.readFileSync('fuentes/memoria/copias.js','utf8');
const social=fs.readFileSync('redes/social.js','utf8');
const fail=[];const ok=(x,m)=>{if(!x)fail.push(m)};
const saveJobs=jobs.slice(jobs.indexOf('function saveJobs'),jobs.indexOf('function currentJob'));
ok(saveJobs.includes("guardarColeccionLocal(JOBS_KEY,jobs")&&!/blob|b64|ArrayBuffer/i.test(saveJobs),'trabajos guardan cuerpos binarios');
const newJob=jobs.slice(jobs.indexOf('function newJob'),jobs.indexOf('function renderJobPanel'));
ok(newJob.includes('files: []')&&newJob.includes("goal: g")&&!/blob:|b64:/i.test(newJob),'estructura de trabajo contiene binarios');
const copia=backups.slice(backups.indexOf('async function copiaSeguridad'),backups.indexOf('async function copiaDiaria'));
ok(copia.includes('chatRefs')&&copia.includes('jobs')&&!copia.includes('galeriaItems')&&!copia.includes('adjuntosMuro'),'copia incremental duplica galería/adjuntos');
ok(backups.includes('mdv_copias/chats/')&&backups.includes('chatRefs'),'copias no deduplican cuerpos de chat');
ok(social.includes("{archivoId,b64:undefined,manifest:rec.manifest}"),'historial P2P podría guardar cuerpo además de archivoId');
ok(!/redChatGuarda\([^\n]+b64\s*:\s*redChatBytesAB64/.test(social),'historial P2P guarda Base64 del binario');
if(fail.length){console.error('FAIL Paso 4 estado ligero\n- '+fail.join('\n- '));process.exit(1)}
console.log('OK Paso 4 estado ligero: trabajos/memoria/copias guardan estado o referencias, no copias binarias');

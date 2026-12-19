const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const social=fs.readFileSync(path.join(root,'redes/social.js'),'utf8');
const adj=fs.readFileSync(path.join(root,'fuentes/workspace/adjuntos.js'),'utf8');
const hist=fs.readFileSync(path.join(root,'redes/historias.js'),'utf8');
const archivos=fs.readFileSync(path.join(root,'fuentes/workspace/archivos.js'),'utf8');
const dist=fs.readFileSync(path.join(root,'fuentes/distribucion/prepublicacion.js'),'utf8');
function no(re,msg){assert(!re.test(social+adj+hist+archivos),msg)}
no(/RED_SOCIAL_MAX|200\s*MiB|Máximo 8 MB|MAX_ATTACH\s*=|MAX_IMG\s*=|MAX_TEXTO_EN_CHAT\s*=/,'reapareció un tope fijo de red/adjuntos');
assert(!social.includes('entradas.slice(0,30)'),'muro P2P vuelve a cortar a 30');
assert(!social.includes('.slice(-100)'),'respuestas/acuses vuelven a cortar a 100');
assert(!social.includes("leerJSON('muro',bytes,8*1024**2)"),'muro vuelve a 8 MiB');
assert(!social.includes('Ya se está recibiendo un archivo.'),'solo una transferencia simultánea');
assert(social.includes('esperas:new Map()'),'faltan esperas múltiples');
assert(social.includes('envioCola:Promise.resolve()'),'falta cola de envío no destructiva');
assert(/indexedDB\.open\('mdv_red_binarios',\d+\)/.test(social)&&social.includes("createObjectStore('files'")&&social.includes("createObjectStore('chunks'")&&social.includes("createObjectStore('transfers'"),'binarios/transferencias P2P no están persistidos en IndexedDB');
assert(social.includes('redSocialPacket')&&social.includes('redChatChunkAssemble'),'faltan bloques cifrados/ensamblado');
assert(!hist.includes('lista.slice(-30)'),'historias vuelven a cortar a 30');
assert(!archivos.includes('out.length >= 300')&&!archivos.includes('depth > 3'),'workspace vuelve a 300/profundidad 3');
assert(adj.includes('mdvAdjuntoInlineBudget')&&adj.includes('mdvAdjuntoPreviewDimension'),'adjuntos no son adaptativos');
assert(dist.includes('mdvDistribucionRespaldarIndexedDB')&&dist.includes('mdvDistribucionRestaurarIndexedDB'),'falta migración de datos pesados');
console.log('BLOQUE9 OK · P2P por bloques, transferencias múltiples, sin retenciones fijas, workspace completo y migración IndexedDB');

// Regresiones adicionales: ningún recorte/timeout fijo debe volver ocultamente.
const chats=fs.readFileSync(path.join(root,'fuentes/memoria/chats.js'),'utf8');
const inicio=fs.readFileSync(path.join(root,'fuentes/core/inicio.js'),'utf8');
const py=fs.readFileSync(path.join(root,'fuentes/sandbox/adjuntos-python.js'),'utf8');
const gal=fs.readFileSync(path.join(root,'fuentes/galeria/estudio.js'),'utf8');
const trabajos=fs.readFileSync(path.join(root,'fuentes/modelos/descarga.js'),'utf8');
assert(!/limpio\.length\s*>\s*12000|slice\(0\s*,\s*12000\)/.test(chats),'web vuelve a recortarse a 12.000 caracteres');
assert(chats.includes('mdvWebDocStore')&&chats.includes('mdvWebDocLines')&&chats.includes('mdvWebContextualize'),'falta persistencia/rangos webdoc');
assert(chats.includes("req.kind==='doc'"),'falta lectura web:doc por líneas');
assert(!chats.includes('Math.max(5000, localNet.firstMs)')&&!chats.includes('Math.max(5000, localNet.idleMs)'),'timeout local mínimo fijo reintroducido');
// Local: sin límite fijo (carga lenta en PC/móvil). Nube: solo vigilante de conexión muerta (≥ 2 min sin un byte), nunca un tope de trabajo.
assert(/LOCAL_NET_DEF\s*=\s*\{firstMs:0,\s*idleMs:0/.test(inicio),'los modelos locales vuelven a tener timeout fijo por defecto');
{const f=/CHAT_FIRST_MS\s*=\s*(\d+)\s*,\s*CHAT_IDLE_MS\s*=\s*(\d+)/.exec(inicio);assert(f&&Number(f[1])>=120000&&Number(f[2])>=120000,'el vigilante de la nube es demasiado corto o desapareció (el chat se quedaría varado)');}
assert(!/aiConsoleBuf\.length\s*>\s*200/.test(inicio+py),'consola vuelve a cortar su historial a 200 líneas');
assert(!/slice\(0\s*,\s*30000\)/.test(gal),'Edge TTS vuelve a truncar a 30.000 caracteres');
assert(!/JOB_PLAN_MAX|JOB_FILES_MAX|JOB_LOG_MAX|JOB_DIGEST_MAX|JOB_SUMMARY_MAX|JOB_RETRY_DELAYS/.test(trabajos),'Trabajos vuelve a tener topes fijos de plan/archivos/bitácora/reintentos');
assert(!/goal:\s*g\.slice\(0,\s*500\)|J\.goal\s*=\s*t\.slice\(0,\s*500\)/.test(trabajos),'Trabajos vuelve a truncar objetivo');
assert(trabajos.includes('function jobContextChars()'),'falta ventana adaptativa del contexto de trabajo');
assert(!chats.includes('MAX_TEXTO_EN_CHAT'),'queda referencia al límite eliminado de texto adjunto');
console.log('BLOQUE9 REGRESIONES EXTRA OK · webdoc, consola, TTS, proyectos y timeouts adaptativos');

// No reintroducir límites fijos de Auto por trabajo.
const htmlAuto = require('fs').readFileSync(require('path').join(__dirname,'..','Mar_de_Vidrio.html'),'utf8');
if (/máximo\s+12\s+turnos\s+por\s+trabajo/i.test(htmlAuto)) throw new Error('Regresión: reaparece el límite fijo de 12 turnos en Auto');

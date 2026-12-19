const fs=require('fs');
function text(p){return fs.readFileSync(p,'utf8')}
const social=text('redes/social.js'), ses=text('redes/sesion-compartida.js'), game=text('estudios/p2p-juegos.js');
const exec=text('fuentes/sandbox/ejecucion.js'), ai=text('sandbox/ia-worker.js'), html=text('Mar_de_Vidrio.html');
const fail=[];
function ok(cond,msg){if(!cond)fail.push(msg)}
ok(html.includes('redes/sesion-compartida.js'),'la sesión compartida no carga en el HTML');
ok(html.includes('estudios/p2p-juegos.js'),'el cliente P2P de juegos no carga en el HTML');
ok(social.includes('mdvSesionCompartidaConectar'),'social.js no conecta la sesión a la sala existente');
ok(social.includes("CustomEvent('mdv:red-file-ready'"),'no hay evento al completar un archivo P2P');
ok(ses.includes("makeAction('mdvSesion')"),'la sesión no usa una acción P2P propia');
ok(ses.includes("mdvCifrar(body,S.ctx.frase"),'señalización de sesión no está cifrada');
ok(ses.includes('redChatChunkBytes()'),'archivos conjuntos no reutilizan transferencia por bloques');
ok(ses.includes("type:'file-have'"),'falta confirmación de archivo completo para liberar fuente de reanudación');
ok(ses.includes('resume:true'),'reconexión no vuelve a anunciar transferencias incompletas');
ok(ses.includes("type:'file-need'") && ses.includes('missingRanges:st.missingRanges') && ses.includes('missing.length<=256?st.missing:undefined') && ses.includes('wantFinal:true'),'reanudación no usa rangos ni conserva compatibilidad selectiva + cierre');
ok(ses.includes('redChatSha256Hex(buf)') && ses.includes('rootHash'),'emisor no calcula integridad por bloque/raíz');
ok(social.includes('expectedHash&&hash!==expectedHash'),'receptor no valida hash de cada bloque');
ok(social.includes('t.fin.rootHash') && social.includes('redChatManifestHash'),'receptor no valida hash raíz antes de ensamblar');
ok(!ses.includes("if(m.type==='file-offer'){ await requestMissing"),'el anuncio inicial vuelve a pedir todo el archivo y duplica tráfico');

ok(ses.includes('archivoId'),'la sesión no referencia el binario compartido por ID');
ok(ses.includes("type:'playback'"),'falta sincronización de reproducción');
ok(ses.includes("timeupdate"),'falta corrección de deriva durante reproducción larga');
ok(ses.includes('async function applyState'),'un participante tardío no puede recuperar el estado actual');
ok(ses.includes("type:'game'"),'falta canal de eventos de juego');
ok(ai.includes("self.p2p ="),'sandbox no expone puente p2p');
ok(ai.includes("type:'p2p-send'"),'sandbox no envía eventos al hilo principal');
ok(!ai.includes('mdvCifrar') && !ai.includes('mdvDescifrar') && !ai.includes('ctx.frase') && !ai.includes('AES-GCM'),'el sandbox no debe recibir ni operar con el secreto E2E');
ok(exec.includes("d.type === 'p2p-send'"),'ejecución no enruta el puente p2p');
ok(game.includes("mdv:p2p:send") && game.includes("mdv:p2p:recv"),'cliente de juego no usa el puente del padre');
for(const p of ['estudios/ultraforge.html','estudios/pixelforge.html']) ok(text(p).includes('p2p-juegos.js'),p+' no carga cliente P2P');
if(fail.length){console.error('FAIL sesión compartida\n- '+fail.join('\n- '));process.exit(1)}
console.log('OK sesión compartida: E2E, archivos, reproducción y juegos/sandbox');

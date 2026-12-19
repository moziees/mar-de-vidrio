const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const chats=fs.readFileSync(path.join(root,'fuentes/memoria/chats.js'),'utf8');
const copias=fs.readFileSync(path.join(root,'fuentes/memoria/copias.js'),'utf8');
const runtime=fs.readFileSync(path.join(root,'core/runtime.js'),'utf8');
const html=fs.readFileSync(path.join(root,'Mar_de_Vidrio.html'),'utf8');
function ok(cond,msg){if(!cond){console.error('FAIL',msg);process.exitCode=1}else console.log('OK',msg)}
ok(!/\bCHATS_MAX\b/.test(chats),'sin máximo fijo de chats');
ok(/CHAT_DB_NAME\s*=\s*['"]mdv_chats_store/.test(chats),'cuerpos de chat separados en IndexedDB');
ok(/sorted\.map\(chatMeta\)/.test(chats),'localStorage guarda índice ligero de chats');
ok(/chatRefs\s*,\s*jobs/.test(copias),'copia diaria usa referencias de chat deduplicadas');
ok(!/\bchats\s*:\s*loadChats\(\)\s*,\s*jobs/.test(copias),'copia diaria no incrusta cuerpos completos');
ok(/version\s*:\s*2/.test(copias),'formato incremental de copia v2');
ok(!/files\.length\s*-\s*10|slice\(\s*-10\s*\)/.test(copias),'sin retención fija de 10 copias');
ok(!/filter\(Boolean\)\.slice\(0,\s*3\)/.test(copias),'Mesa no limitada a tres modelos');
ok(!/class=["'][^"']*msg\s+(?:user|assistant)/i.test(html),'HTML distribuible sin historial de chat incrustado');
ok(runtime.includes('mdvCopiaGuardarChatsDedup') && runtime.includes('CHAT_DB_NAME'), 'runtime reconstruido conserva separación/deduplicación');
if(process.exitCode)process.exit(process.exitCode);

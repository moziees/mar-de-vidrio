// Regla de la casa: nada se borra sin doble confirmación («¿Estás seguro?» y «¿Realmente estás seguro?»).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const cuerpo=(src,cab)=>{const i=src.indexOf(cab);assert.ok(i>=0,cab);return src.slice(i,i+900);};
const chats=read('fuentes/memoria/chats.js'),tokens=read('fuentes/memoria/tokens.js');
for(const [src,cab] of [[chats,'function clearChatHistory('],[chats,'async function clearAllChats('],[chats,'function wipeAllData('],[tokens,"if(t === 'borrar tokens'"]]){
  const c=cuerpo(src,cab);
  assert.match(c,/¿Estás seguro\?/,cab+' sin primera confirmación');
  assert.match(c,/¿Realmente estás seguro\?/,cab+' sin segunda confirmación');
  const borra=c.search(/removeItem|chatDbClear|persistChats\(/);const pide=c.indexOf('¿Realmente estás seguro?');
  assert.ok(pide>0&&pide<borra,cab+': pregunta después de borrar');
}
console.log('OK historial, todos los chats, Borrar TODO y «borrar tokens» piden doble confirmación antes de borrar');
{
 // Lo que borra del disco del PC también pide doble confirmación.
 const arch=read('fuentes/workspace/archivos.js'),ag=read('fuentes/workspace/agente.js'),pr=read('fuentes/workspace/proyecto.js'),co=read('fuentes/memoria/copias.js');
 const n=(s,t)=>s.split(t).length-1;
 assert.ok(n(arch,'¿Realmente estás seguro?')>=6,'archivos.js: duplicados, restos, mover, destino parcial, papelera y borrar con doble confirmación');
 for(const [s,nom] of [[ag,'deshacer'],[pr,'revertir'],[co,'copias sin referencias']])assert.match(s,/¿Realmente estás seguro\?/,nom+' sin doble confirmación');
 assert.ok(!/if\(!confirm\('¿Borrar estos duplicados|if\(!confirm\('¿Borrar estos archivos o carpetas del PC/.test(arch),'quedan borrados del PC con una sola confirmación');
 console.log('OK duplicados, restos, mover, papelera, deshacer, revertir y copias: doble confirmación antes de borrar del PC');
}

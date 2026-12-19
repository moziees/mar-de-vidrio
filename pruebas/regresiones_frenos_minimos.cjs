const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
let n=0; function ok(c,m){if(!c){console.error('FAIL',m);process.exitCode=1}else{n++;console.log('OK',m)}}
const src=[
 read('fuentes/core/chat-base.js'),read('fuentes/memoria/chats.js'),read('fuentes/memoria/copias.js'),
 read('fuentes/memoria/perfiles.js'),read('fuentes/modelos/mesa.js'),read('fuentes/modelos/descarga.js'),
 read('fuentes/workspace/archivos.js'),read('fuentes/workspace/agente.js'),read('fuentes/distribucion/prepublicacion.js'),
 read('forjas/pixel.js'),read('forjas/videojuegos.js')
].join('\n');
const confirms=(src.match(/confirm\(/g)||[]).length;
ok(!src.includes('¿Eliminar el motor «'),'eliminar motor no pide segundo permiso');
ok(!src.includes('¿Borrar este chat?'),'borrar chat no repregunta');
ok(!src.includes('¿Borrar este trabajo?'),'borrar trabajo no repregunta');
ok(!src.includes('¿Borrar el perfil «'),'borrar perfil no repregunta');
ok(!src.includes('¿Borrar el agente «'),'borrar agente no repregunta');
ok(!src.includes('¿Sustituir el proyecto abierto en el editor?'),'Forja no repregunta al crear proyecto');
ok(!src.includes('¿Sustituir las pistas abiertas por la sesión guardada?'),'Estudio no repregunta al restaurar sesión');
ok(!src.includes('¿Abrir la edición guardada de la tarea en el editor?'),'juego no repregunta al retomar tarea');
ok(!src.includes('Migración segura (sin credenciales)'),'migración elegida no pide permiso redundante');
ok(!src.includes('¿Cambiar al proyecto guardado en el navegador?'),'cambio explícito de proyecto no repregunta');
ok(src.includes("wsMode==='ask'&&!opts.confirmed")&&src.includes("¿Autorizar "),'Bajo confirmación conserva una única barrera externa');
ok(src.includes('claves API en texto plano'),'se conserva aviso crítico al exportar secretos');
ok(src.includes('¿BORRAR TODO?'),'se conserva una única confirmación de borrado total');
ok(src.includes('¿Borrar estos duplicados exactos')&&src.includes('¿Borrar estas copias de chat sin referencias'),'confirmaciones de borrado exigidas por el autor');
console.log('OK frenos mínimos:',n+'/14');

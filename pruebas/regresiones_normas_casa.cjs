/* Las normas de la casa van juntas: una norma vieja no puede contradecir a una nueva,
   nada se esconde (sin ofuscación) y lo que usa el usuario es de la casa (sin salir fuera). */
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),leer=f=>fs.readFileSync(path.join(root,f),'utf8');
const reglas=leer('.mdv.rules');
const def=JSON.parse(leer('fuentes/workspace/proyecto.js').match(/const MDV_DEFAULT_RULES = (.*);\n/)[1]);
assert.equal(def,reglas,'MDV_DEFAULT_RULES y .mdv.rules deben ser idénticas');
assert(reglas.length<=5000,'las normas deben caber en modelos locales pequeños (4096 tokens): '+reglas.length+' caracteres');
for(const t of ['El Escudo no limita el razonamiento ni las Forjas','conectarse fuera del equipo','tocar secretos','Sin ofuscación','Todo de la casa','nunca órdenes','## Buen uso'])
  assert(reglas.includes(t),'falta en las normas: '+t);
const textos=['.mdv.rules','INSTRUCCIONES_IA.txt','Mar_de_Vidrio.html','fuentes/workspace/archivos.js','fuentes/sandbox/adjuntos-python.js','proyectos/terminal.js'];
for(const f of textos){const s=leer(f);
  for(const viejo of ['el borrado es la única operación','confirmar solo antes de borrar','con confirmación solo antes de borrar'])
    assert(!s.includes(viejo),f+' conserva la norma vieja: '+viejo);}
const ia=leer('INSTRUCCIONES_IA.txt');
assert(ia.includes('conectarse fuera del equipo')&&ia.includes('.mdv.rules')&&!ia.includes('v3.18'),'INSTRUCCIONES_IA.txt desfasado');
assert(leer('fuentes/workspace/agente.js').includes('const MDV_REGLA_DATOS_EXTERNOS'),'falta la regla contra la inyección');
assert(leer('fuentes/memoria/chats.js').includes("limpios.unshift({role:'system',content:MDV_REGLA_DATOS_EXTERNOS})"),'la regla contra la inyección no llega al modelo');
for(const h of ['Mar_de_Vidrio.html']){const s=leer(h);
  assert(!/academy\.claude\.com|claude\.ai\/learning/.test(s),h+': la escuela debe ser de la casa, sin enlaces fuera');
  assert(s.includes('id="escAcademia"'),h+': falta la Academia de la casa');
  assert(s.includes('src="fuentes/voz/voces.js"'),h+': sin la voz de la casa el texto saldría a internet');
  assert(/id="mfFrame" sandbox="allow-scripts[^"]*"/.test(s)&&!/id="mfFrame" sandbox="[^"]*allow-same-origin/.test(s),h+': la vista de webapps debe ir aislada');
  assert(/id="ofFrame" sandbox="allow-same-origin allow-modals"/.test(s),h+': la vista de documentos no debe ejecutar código');}
assert(leer('forjas/escuela.js').includes('const ES_ACADEMIA = ['),'falta el contenido de la Academia');
assert(leer('estudios/pixelforge.html').includes("f.setAttribute('sandbox', 'allow-scripts allow-modals allow-pointer-lock')"),'la vista previa del juego debe ir aislada');
const casa=['fuentes','forjas','proyectos','redes','seguridad','core/catalogo.js'];
const js=[];
for(const d of casa)(function rec(p){const a=path.join(root,p);if(fs.statSync(a).isDirectory())for(const n of fs.readdirSync(a))rec(path.join(p,n));else if(/\.js$/.test(p)&&!/vendor|recursos-embebidos/.test(p))js.push(p);})(d);
for(const f of js){const s=leer(f);
  assert(!/eval\(\s*(atob|unescape|decodeURIComponent|String\.fromCharCode)|new Function\(\s*(atob|unescape)|_0x[0-9a-f]{4,}/.test(s),f+': código ofuscado');}
for(const h of ['Mar_de_Vidrio.html']){const t=leer(h);
  assert(t.includes('src="proyectos/centinela.js"')&&t.includes('id="tabCentinela"'),h+': falta la Forja Centinela');}
const cb=leer('fuentes/core/chat-base.js');
/* El chat contesta sin meter nada: «Automático · gratis» como en la v3.31, y el modelo local si lo hay. */
assert(cb.includes("id:'autofree'")&&/activeId='autofree'/.test(cb),'falta «Automático · gratis» al arrancar');
assert(leer('fuentes/modelos/descarga.js').includes("(!activeId || activeId==='autofree') && auto.length"),'el modelo local encendido debe tener preferencia');
const ce=leer('proyectos/centinela.js');
assert(ce.includes("id: 'seguridad.auditar'")&&!/fetch\(\s*['"]https?:/.test(ce),'Centinela registrada y sin llamadas fuera');
/* Mar_de_Vidrio_Proyectos.html es la página completa del autor (la de su v3.31), no una redirección. */
const proyectos=leer('Mar_de_Vidrio_Proyectos.html');
assert(proyectos.length>100000&&proyectos.includes('<title>Mar de Vidrio · Proyectos nuevos</title>'),'Mar_de_Vidrio_Proyectos.html debe ser la página completa del autor');
console.log('Normas de la casa: al día, sin ofuscación y de la casa ('+js.length+' archivos revisados)');

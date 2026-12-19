/* v3.45: los botones funcionan al pulsarlos, CalcoForge es una forja como las demás, las IAs trabajan en
   todas las forjas (forja.*) y el Gemini que falla con 404 se recupera aunque la lista de modelos llegue a la vez. */
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');const t=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=t('Mar_de_Vidrio.html');
/* Cada onclick de la página tiene que ser JavaScript válido (en v3.44 trece botones llevaban \" y no hacían nada). */
const desescapar=v=>v.replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
let n=0;
for(const m of html.matchAll(/\son(click|change|input|submit|keydown)=("([^"]*)"|'([^']*)'|([^\s>]+))/g)){
  const codigo=desescapar(m[3]??m[4]??m[5]);n++;
  assert.ok(m[5]===undefined,'atributo on'+m[1]+' sin comillas: '+m[0].slice(0,80));
  try{new Function('event',codigo);}catch(e){assert.fail('on'+m[1]+' roto ('+e.message+'): '+codigo.slice(0,80));}
}
assert.ok(n>100,'no se encontraron los botones');
console.log('OK '+n+' manejadores on* válidos');
/* Barra de forjas: todas con icono, las herramientas (Terminal, Proceso, Centinela) después de las forjas. */
const barra=html.slice(html.indexOf('<nav aria-label="Herramientas de creación">'),html.indexOf('</nav>',html.indexOf('<nav aria-label="Herramientas de creación">')));
const botones=[...barra.matchAll(/<button[^>]*id="(\w+)"[^>]*>(.*?)<\/button>/gs)].map(m=>({id:m[1],icono:m[2].includes('<svg')}));
for(const b of botones)assert.ok(b.icono,'botón de forja sin icono: '+b.id);
const pos=id=>botones.findIndex(b=>b.id===id);
assert.ok(pos('tabCalico')<pos('tabPubliForge')&&pos('tabBibliotecasPF')<pos('tabTerminal')&&pos('tabTerminal')<pos('tabCentinela'),'orden de la barra de forjas');
console.log('OK barra de forjas: '+botones.length+' botones con icono, herramientas al final');
/* CalcoForge con su pestaña de la casa (animación con la voz de la casa). */
const pc=t('estudios/forjas-pc.js');
assert.ok(/calcoforge: \['calco:animacion'\]/.test(pc)&&pc.includes('function mdvCalcoCasa(casa)'),'CalcoForge sin herramientas de la casa');
/* Las IAs: capacidades forja.* y Calico 2D registradas, y el puente del estudio en el paquete. */
for(const id of ['forja.lista','forja.abrir','forja.leer','forja.cambiar','forja.accion','forja.juego2d','forja.juego3d','calico2d.mundo','calico2d.html'])
  assert.ok(pc.includes("id:'"+id+"'"),'falta la capacidad '+id);
assert.ok(pc.includes("mdvForjaIAPermiso('cambiar")&&pc.includes("modo === 'read'"),'forja.cambiar debe pasar por el Escudo');
assert.ok(t('PubliForge/src/App.tsx').includes('host.estudio = puente'),'el estudio no publica su puente para las IAs');
assert.ok(t('PubliForge/dist-mdv/forjas-mdv.js').includes('Se puede deshacer con «Deshacer»'),'el paquete compilado no lleva el puente');
assert.ok(t('forjas/contrato-oro.js').includes('con forja.lista ves cuáles hay'),'el aviso a las IAs no nombra las forjas nuevas');
console.log('OK las IAs pueden trabajar en todas las forjas');
/* Gemini: un solo escaneo de modelos a la vez y la recuperación del 404 usa el modelo que se pidió de verdad. */
const base=t('fuentes/core/chat-base.js'),chats=t('fuentes/memoria/chats.js');
assert.ok(base.includes('const geminiScanEnCurso = {}')&&base.includes('return geminiScanEnCurso[id]'),'escaneos de Gemini duplicados');
assert.equal((chats.match(/err\.mdvModelo = /g)||[]).length,2,'los dos caminos (con y sin streaming) deben anotar el modelo pedido');
assert.ok(chats.includes('const antes = (err && err.mdvModelo) || m.model'),'la recuperación de Gemini no usa el modelo pedido');
console.log('OK Gemini se recupera del 404 aunque la lista llegue a la vez');

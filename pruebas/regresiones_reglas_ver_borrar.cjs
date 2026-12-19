// Reglas de la casa: carpeta «ver» aparte del Escudo, ninguna IA borra, todo se declara, borrar = doble confirmación.
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..'),t=p=>fs.readFileSync(path.join(root,p),'utf8');
const ver=t('fuentes/workspace/ver.js');
assert(!/removeEntry|\.remove\(|unlink/.test(ver),'ver.js no puede tener ninguna forma de borrar');
assert(/mdvVerNombreLibre/.test(ver)&&/keepExistingData/.test(ver),'ver.js nunca pisa archivos');
assert(/REGISTRO_IA\.md/.test(ver)&&/Declara para qué/.test(ver),'cada IA declara lo que crea');
assert(/copias-limpias/.test(ver),'rehacer va a copia limpia');
assert(/¿Estás seguro\?/.test(ver)&&/¿Realmente estás seguro\?/.test(ver),'borrar pide doble confirmación');
assert(!/wsHandle\s*=/.test(ver),'la carpeta «ver» no sustituye la del Escudo');
const adj=t('fuentes/workspace/adjuntos.js');assert(/mdvVerElegir/.test(adj)&&!/clipPickFolder[\s\S]{0,300}pickWorkspace\(\{shareOnly/.test(adj),'«Abrir carpeta» ya no pisa la carpeta del Escudo');
assert(JSON.parse(t('fuentes/orden.json')).some(f=>/workspace\/ver\.js$/.test(f)),'ver.js entra en el runtime');
const term=t('proyectos/terminal.js');assert(/dobleConfirmarBorrado/.test(term)&&/quiereBorrar\(cmd, c\)/.test(term)&&/¿Realmente estás seguro\?/.test(term),'borrar desde la terminal pide doble confirmación por cualquier camino');
assert(!/MDV_CHAT_MAX_OPS/.test(t('fuentes/memoria/chats.js')+t('fuentes/workspace/agente.js')),'sin tope de 40 operaciones: las tareas terminan solas');
assert(/mdvBorrarSeguro/.test(t('redes/nexo.js'))&&/mdvBorrarSeguro/.test(t('fuentes/memoria/perfiles.js')),'Nexo y perfiles borran con doble confirmación');
for(const [f,fn] of [['fuentes/galeria/estudio.js','galBorrar'],['fuentes/memoria/chats.js','deleteChat'],['fuentes/core/chat-base.js','borrarMotorSeleccionado'],['fuentes/core/chat-base.js','limpiarMotoresCaidos']]){
  const src=t(f),i=src.indexOf('function '+fn+'(');assert(i>=0,fn);assert(/mdvBorrarSeguro|Realmente estás seguro/.test(src.slice(i,i+900)),fn+' debe pedir doble confirmación');}
assert(/¿Realmente estás seguro\?[\s\S]{0,80}Segunda y última/.test(t('fuentes/workspace/archivos.js')),'borrar archivos del PC pide doble confirmación');
// Mundos: aislado, piezas desde «ver», sin marcas ajenas
const mh=t('estudios/mundos.html'),mj=t('estudios/mundos.js');
assert(/sandbox', 'allow-scripts allow-pointer-lock'/.test(mj),'Mundos va aislado (sin acceso a la casa)');
assert(/e\.source !== marco\.contentWindow/.test(mj),'solo se atienden mensajes de la ventana de Mundos');
assert(/MDVVer\.listar/.test(mj)&&/creaciones\/juegos/.test(mj),'las piezas salen de la carpeta «ver»');
assert(/ultraforge\/vendor\/three\.min\.js/.test(mh)&&!/https?:\/\//.test(mh),'Mundos usa three.js de la casa, sin internet');
assert(!/\b(GTA|Roblox|Minecraft|LEGO|Lego|Star Wars)\b/.test(mh),'Mundos no usa marcas ajenas');
assert(/id="tabMundos"/.test(t('Mar_de_Vidrio.html'))&&/mdvAbrirMundos/.test(t('redes/nexo.js')),'Mundos está en el menú y en el Nexo');
// Mundos multijugador: por la sala P2P cifrada de la casa; la clave no entra en el juego.
assert(/mdv:p2p:send/.test(mh)&&/mdv:p2p:recv/.test(mh)&&!/mdvCifrar|frase/.test(mh.replace(/la frase/g,'')),'Mundos juega por la sala P2P de la casa sin ver la clave');
assert(/mundos-bloque/.test(mh)&&/recibirJugador/.test(mh),'se comparten jugadores y bloques');
assert(/redConectar\(\)/.test(mj)&&/mdvP2P\?\.connected/.test(mj),'«Jugar con amigos» usa la sala de Redes');
// Misiones en equipo, choques entre amigos y publicar en el Muro (sin la frase y preguntando antes)
assert(/soyLider/.test(mh)&&/mundos-mision-hecha/.test(mh)&&/reunion/.test(mh),'misiones en equipo con líder y reunión');
assert(/mundos-choque/.test(mh),'los coches de los amigos chocan');
assert(/redPublicarCreacion/.test(mj)&&/confirm\('¿Publicar esto en el Muro/.test(mj)&&/La frase de la sala NO se publica/.test(mj),'publicar en el Muro pregunta antes y no pone la frase');
// Consola automática como en la v3.31: casilla propia apagada al empezar; en automático solo pregunta BORRAR (doble).
assert(/let pedirPermisoConsola = false/.test(term)&&/Pedirme permiso antes de que una IA ejecute \(apagado = automático total\)/.test(term),'la consola vuelve a su casilla, apagada = automático total');
assert(!/Control total, pero (SOBRESCRIBIR|CONECTARSE|una orden OPACA|los SECRETOS)/.test(term),'en automático total no pregunta nada más que borrar');
console.log('REGLAS_VER_BORRAR_OK');


/* ═══════════ FORJA DE VIDEOJUEGOS v2.1 · motor con calidad visual ═══════════
   Sobre la v2 verificada: sprites con degradado+sombra+pupilas, zonas con
   texturas (ladrillo/arena/olas/hierba), árboles en muros pequeños, partículas,
   sacudida de pantalla, diálogos y combate con retrato y barras de degradado. */
const VG_LS = 'mdv_forjas_juegos_v1';
let vgJuego = null, vgRun = null, vgPlantilla = 'rpg', vgInitDone = false;

function forjaVer(cual){
  const spec=FORJAS_VENTANAS[cual];
  if(!spec)return;
  abrirModuloSocial('forja-'+cual);
}

function vgStat(txt, tipo){ const s = document.getElementById('vgStat'); if(s){ s.textContent = txt || ''; s.className = 'vg-stat' + (tipo ? ' ' + tipo : ''); } }

/* ---------- llamada al modelo (sin cerrarFrase: el JSON es frágil) ---------- */
function vgContextoTrabajo(){
  const J=currentJob();if(!J||J.status!=='activo')return '';
  return JSON.stringify({objetivo:J.goal,plan:J.plan,resumen:J.summary,archivos:J.files,relato:J.relatoForja?.relato?.titulo,pistasEstudio:J.mezclaEstudio?.length,ultimaEdicion:J.juegoForja});
}
async function vgIA(prompt){
  const contexto=vgContextoTrabajo();
  if(contexto)prompt+='\nContexto de la tarea activa para esta petición: '+contexto;
  const m = forjaModeloActual();
  if(!m) throw new Error('Elige un modelo activo en Motores y modelos');
  const sig = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(240000) : null;
  let txt = await chatCall(m, [{ role:'user', content: prompt }], false, false, sig);
  txt = stripThinking(txt || '');
  let json = vgExtraerJSON(txt);
  if(!json){
    const sig2 = (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) ? AbortSignal.timeout(240000) : null;
    const mas = await chatCall(m, [{ role:'user', content: prompt + '\n\nTu respuesta anterior no fue un JSON válido:\n' + txt.slice(0, 900) + '\n\nResponde de nuevo, COMPLETA: sólo el JSON, nada de texto alrededor.' }], false, false, sig2);
    json = vgExtraerJSON(stripThinking(mas || ''));
  }
  if(!json) throw new Error('El modelo no devolvió JSON válido. Puedes corregirlo a mano en el editor y pulsar «Montar».');
  return json;
}
function vgExtraerJSON(t){
  t = String(t || '').replace(/```[a-z]*\s*/gi, '').replace(/```/g, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if(a < 0 || b <= a) return null;
  try{ return JSON.parse(t.slice(a, b + 1)); }catch(_){ return null; }
}

/* ---------- validador ---------- */
function vgValidar(j){
  if(typeof j === 'string'){ try{ j = JSON.parse(j); }catch(_){ throw new Error('El spec debe ser un objeto, no un string. Si lo tienes como texto, haz JSON.parse() antes o pasa el objeto directamente.'); } }
  if(!j || typeof j !== 'object') throw new Error('El spec debe ser un objeto JSON con al menos {plantilla:"tablero"} o {plantilla:"narrativo"}. Ejemplo: {plantilla:"tablero",nombre:"Mi juego"}');
  const num = (v, a, b, d) => { v = Number(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
  const col = (v, d) => (typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v)) ? v : d;
  const arr = (v) => Array.isArray(v) ? v : [];
  if(j.plantilla==='tablero'){
    for(const [clave,lista] of Object.entries(vgOpcionesTablero)){if(!Number.isInteger(j[clave])||j[clave]<0||j[clave]>=lista.length)j[clave]=0;}
    j.nombre=String(j.nombre||'Tablero').slice(0,60);j.jugador ||= {};return j;
  }
  if(j.plantilla==='narrativo'){
    j.nombre=String(j.nombre||'Historia jugable').slice(0,80);
    j.modo=String(j.modo||'paper').slice(0,40);
    j.resolucion=Array.isArray(j.resolucion)?j.resolucion:[480,300];
    j.narrativaRef=j.narrativaRef&&j.narrativaRef.id?{id:String(j.narrativaRef.id),schema:String(j.narrativaRef.schema||'mdv-narrativa-v1'),titulo:String(j.narrativaRef.titulo||'')}:null;
    j.escenas=arr(j.escenas).map((e,i)=>({
      id:String(e?.id||('escena_'+(i+1))),
      titulo:String(e?.titulo||('Escena '+(i+1))).slice(0,120),
      texto:String(e?.texto||'').slice(0,12000),
      actoId:String(e?.actoId||''),
      fondo:String(e?.fondo||''),
      imagenUid:String(e?.imagenUid||''),audioUid:String(e?.audioUid||''),videoUid:String(e?.videoUid||''),
      siguiente:String(e?.siguiente||''),
      opciones:arr(e?.opciones).map(o=>({texto:String(o?.texto||'Continuar').slice(0,160),a:String(o?.a||o?.destino||'')})).filter(o=>o.texto)
    }));
    if(!j.escenas.length)j.escenas=[{id:'inicio',titulo:j.nombre,texto:'Añade escenas o enlaza una historia de NarraForge.',actoId:'',fondo:'',imagenUid:'',audioUid:'',videoUid:'',siguiente:'',opciones:[]}];
    const ids=new Set(j.escenas.map(e=>e.id));
    for(let i=0;i<j.escenas.length;i++){
      const e=j.escenas[i];
      if(!e.siguiente&&i+1<j.escenas.length)e.siguiente=j.escenas[i+1].id;
      if(e.siguiente&&!ids.has(e.siguiente))e.siguiente='';
      e.opciones=e.opciones.map(o=>({texto:o.texto,a:ids.has(o.a)?o.a:''}));
    }
    j.inicio=ids.has(j.inicio)?j.inicio:j.escenas[0].id;
    j.jugador ||= {};
    j.multimedia=arr(j.multimedia).map(m=>({id:String(m?.id||crypto.randomUUID()),uid:String(m?.uid||''),rol:String(m?.rol||'intro'),trigger:String(m?.trigger||'inicio'),destino:String(m?.destino||'videojuegos'),volver:m?.volver!==false,titulo:String(m?.titulo||'')})).filter(m=>m.uid);
    return j;
  }
  j.plantilla = ['rpg','supervivencia','plataformas'].includes(j.plantilla) ? j.plantilla : 'rpg';
  j.nombre = String(j.nombre || 'Juego sin nombre').slice(0, 60);
  j.multimedia = arr(j.multimedia).map(m=>({id:String(m?.id||crypto.randomUUID()),uid:String(m?.uid||''),rol:String(m?.rol||'intro'),trigger:String(m?.trigger||'inicio'),destino:String(m?.destino||'videojuegos'),volver:m?.volver!==false,titulo:String(m?.titulo||'')})).filter(m=>m.uid);
  const top = j.plantilla === 'plataformas';
  j.jugador = Object.assign({ x: 40, y: 40, velocidad: 85, color: '#f43f5e', vidas: 3 }, top ? {} : {}, j.jugador || {});
  j.jugador.x = num(j.jugador.x, 4, 1990, 40); j.jugador.y = num(j.jugador.y, 4, 1990, 40);
  j.jugador.velocidad = num(j.jugador.velocidad, 20, 220, 85);
  j.jugador.color = col(j.jugador.color, '#f43f5e');
  j.jugador.vidas = Math.max(1, Math.round(num(j.jugador.vidas, 1, 99, 3)));
  if(typeof j.jugador.sprite !== 'string' || !/^data:image\//.test(j.jugador.sprite)) delete j.jugador.sprite;
  j.jugador.frames = arr(j.jugador.frames).filter(f => typeof f === 'string' && /^data:image\//.test(f));
  if(!j.jugador.frames.length) delete j.jugador.frames;
  if(top){
    j.niveles = arr(j.niveles);
    if(!j.niveles.length) throw new Error('La plantilla plataformas necesita «niveles» (plataformas, enemigos, monedas y meta por nivel)');
    j.niveles = j.niveles.map(n => ({
      fondo: col(n.fondo, '#0f172a'),
      plataformas: arr(n.plataformas).map(p => Array.isArray(p) ? [num(p[0],0,2000,0), num(p[1],0,2000,0), num(p[2],8,600,60), num(p[3],4,200,8)] : [num(p&&p.x,0,2000,0), num(p&&p.y,0,2000,0), num(p&&p.w,8,600,60), num(p&&p.h,4,200,8)]),
      enemigos: arr(n.enemigos).map(e => ({ x: num(e&&e.x,0,2000,100), y: num(e&&e.y,0,2000,80), rango: num(e&&e.rango,0,400,60), velocidad: num(e&&e.velocidad,5,120,25), color: col(e&&e.color,'#7c3aed') })),
      monedas: arr(n.monedas).map(c => ({ x: num(c&&c.x,0,2000,0), y: num(c&&c.y,0,2000,0) })),
      meta: { x: num(n.meta&&n.meta.x,0,2000,300), y: num(n.meta&&n.meta.y,0,2000,0) },
    }));
    j.hambre = Object.assign({ activo: false, porSegundo: 0, danio: 1 }, j.hambre || {});
    j.dia = Object.assign({ activo: false, duracionSegundos: 45 }, j.dia || {});
    j.meta = Object.assign({ tipo: 'niveles', texto: '¡Completa todos los niveles!' }, j.meta || {});
    return j;
  }
  j.mundo = Object.assign({ ancho: 480, alto: 300, fondo: '#3a8d43', zonas: [] }, j.mundo || {});
  j.mundo.ancho = num(j.mundo.ancho, 200, 2000, 480); j.mundo.alto = num(j.mundo.alto, 200, 2000, 300);
  j.mundo.fondo = col(j.mundo.fondo, '#3a8d43');
  j.mundo.zonas = arr(j.mundo.zonas).map(z => ({ tipo: ['muro','agua','hierba','camino','arbusto'].includes(z&&z.tipo) ? z.tipo : 'muro', x: num(z&&z.x,0,2000,0), y: num(z&&z.y,0,2000,0), w: num(z&&z.w,4,2000,30), h: num(z&&z.h,4,2000,30), altura:num(z?.altura,0,64,0), evento:String(z?.evento||'').slice(0,120), textura:typeof z?.textura==='string' && /^data:image\/png;base64,/.test(z.textura) ? z.textura : undefined, color: col(z&&z.color, null) }));
  j.npcs = arr(j.npcs).map(n => ({ nombre: String(n&&n.nombre || 'Amigo').slice(0,24), x: num(n&&n.x,4,1990,60), y: num(n&&n.y,4,1990,60), color: col(n&&n.color,'#42a5f5'), dialogo: arr(n&&n.dialogo).map(d => String(d).slice(0,160)), regalo: String((n&&n.regalo) || '').slice(0,24) }));
  j.objetos = arr(j.objetos).map(o => ({ nombre: String(o&&o.nombre || 'objeto').slice(0,20), x: num(o&&o.x,4,1990,50), y: num(o&&o.y,4,1990,50), color: col(o&&o.color,'#ff7043'), cura: num(o&&o.cura,0,10,0), reaparece: !!(o&&o.reaparece) }));
  j.criaturas = arr(j.criaturas).map(c => ({ nombre: String(c&&c.nombre || 'Criatura').slice(0,24), x: num(c&&c.x,4,1990,200), y: num(c&&c.y,4,1990,150), color: col(c&&c.color,'#7c3aed'), hp: num(c&&c.hp,1,99,6), ataque: num(c&&c.ataque,1,9,2), velocidad: num(c&&c.velocidad,0,120,20), movil: c&&c.movil !== false, jefe: !!c.jefe, rango: num(c&&c.rango,10,400,60) }));
  j.encuentros = arr(j.encuentros).map(e => ({ nombre: String(e&&e.nombre || 'Salvaje').slice(0,24), color: col(e&&e.color,'#16a34a'), hp: num(e&&e.hp,1,99,5), ataque: num(e&&e.ataque,1,9,1), zona: String((e&&e.zona) || 'hierba'), probabilidad: num(e&&e.probabilidad,0,1,0.35) }));
  j.capturas = Math.max(0, Math.round(num(j.capturas, 0, 99, 3)));
  j.hambre = Object.assign({ activo: j.plantilla === 'supervivencia', porSegundo: 1.2, danio: 1 }, j.hambre || {});
  j.dia = Object.assign({ activo: j.plantilla === 'supervivencia', duracionSegundos: 45 }, j.dia || {});
  j.meta = Object.assign({ tipo: 'jefe', texto: 'Derrota al jefe' }, j.meta || {});
  if(j.meta.tipo === 'jefe' && !j.criaturas.some(c => c.jefe)){
    if(j.criaturas[0]) j.criaturas[0].jefe = true; else j.meta.tipo = 'objeto';
  }
  return j;
}

/* ---------- demos de fábrica ---------- */
const VG_DEMOS = {
  rpg: { nombre: 'El Valle Encantado', plantilla: 'rpg', descripcion: 'Demo: valle con hierba alta, un profesor, bayas y el Rey Slime.',
    jugador: { x: 60, y: 240, velocidad: 85, color: '#f43f5e', vidas: 3 },
    mundo: { ancho: 480, alto: 300, fondo: '#3a8d43', zonas: [
      { tipo:'camino', x:0, y:230, w:480, h:26, color:'#c9a227' },
      { tipo:'hierba', x:40, y:60, w:150, h:90, color:'#1b5e20' },
      { tipo:'hierba', x:260, y:120, w:140, h:80, color:'#1b5e20' },
      { tipo:'agua', x:210, y:210, w:70, h:50, color:'#1d4ed8' },
      { tipo:'muro', x:0, y:0, w:480, h:10, color:'#14532d' },
      { tipo:'muro', x:0, y:288, w:480, h:12, color:'#14532d' },
      { tipo:'muro', x:0, y:0, w:10, h:300, color:'#14532d' },
      { tipo:'muro', x:470, y:0, w:10, h:300, color:'#14532d' },
      { tipo:'muro', x:180, y:60, w:16, h:40, color:'#166534' },
      { tipo:'muro', x:390, y:50, w:16, h:40, color:'#166534' },
    ] },
    npcs: [
      { nombre:'Prof. Sauce', x:120, y:250, color:'#42a5f5', dialogo:['¡Hola! Estudio los slimes de este valle.','Te doy una poción: si te ves mal, busca bayas para curarte.','¿Ves la hierba oscura? Ahí saltan slimes salvajes.'], regalo:'poción' },
      { nombre:'Niña Ada', x:340, y:250, color:'#f59e0b', dialogo:['El Rey Slime vive arriba, en la roca.','Nadie lo ha vencido. ¡Tú puedes!'] },
    ],
    objetos: [
      { nombre:'baya', x:80, y:200, color:'#ff7043', cura:4, reaparece:true },
      { nombre:'baya', x:300, y:80, color:'#ff7043', cura:4, reaparece:true },
      { nombre:'poción', x:430, y:260, color:'#e879f9', cura:6 },
    ],
    criaturas: [
      { nombre:'Rey Slime', x:240, y:30, color:'#a855f7', hp:12, ataque:3, velocidad:12, movil:true, jefe:true, rango:50 },
      { nombre:'Slime Real', x:280, y:60, color:'#8b5cf6', hp:7, ataque:2, velocidad:18, movil:true, rango:40 },
    ],
    encuentros: [
      { nombre:'Slime Verde', color:'#16a34a', hp:4, ataque:1, zona:'hierba', probabilidad:0.4 },
      { nombre:'Ratón Chispa', color:'#facc15', hp:3, ataque:1, zona:'hierba', probabilidad:0.3 },
    ],
    capturas: 3,
    meta: { tipo:'jefe', texto:'Derrota al Rey Slime' } },
  narrativo: { nombre:'La puerta de cristal', plantilla:'narrativo', modo:'paper', descripcion:'Demo narrativa abierta: Paper / WebCartoon / CD-i / aventura / visual novel.', resolucion:[480,300],
    escenas:[
      {id:'inicio',titulo:'La puerta',texto:'Una puerta de cristal aparece donde ayer solo había pared. Al tocarla, oyes dos voces al otro lado.',opciones:[{texto:'Abrir la puerta',a:'jardin'},{texto:'Buscar otra entrada',a:'pasillo'}]},
      {id:'jardin',titulo:'El jardín imposible',texto:'Tras la puerta hay un jardín bajo un cielo que no pertenece a tu mundo.',opciones:[{texto:'Seguir las huellas',a:'final'}]},
      {id:'pasillo',titulo:'El pasillo',texto:'Encuentras un corredor cubierto de dibujos. Uno representa exactamente la puerta que acabas de dejar atrás.',opciones:[{texto:'Volver y abrirla',a:'jardin'},{texto:'Leer los dibujos',a:'final'}]},
      {id:'final',titulo:'El espejo',texto:'Comprendes que el lugar está respondiendo a tus decisiones. La historia puede continuar desde aquí.',opciones:[]}
    ],inicio:'inicio',jugador:{}},
  supervivencia: { nombre: 'Isla sin fin', plantilla: 'supervivencia', descripcion: 'Demo: sobrevive 3 días en la isla. Recoge bayas, cuidado con los lobos de noche.',
    jugador: { x: 240, y: 150, velocidad: 90, color: '#fbbf24', vidas: 3 },
    mundo: { ancho: 480, alto: 300, fondo: '#4d7c2a', zonas: [
      { tipo:'agua', x:0, y:0, w:480, h:22, color:'#0e7490' },
      { tipo:'agua', x:0, y:278, w:480, h:22, color:'#0e7490' },
      { tipo:'agua', x:0, y:0, w:22, h:300, color:'#0e7490' },
      { tipo:'agua', x:458, y:0, w:22, h:300, color:'#0e7490' },
      { tipo:'camino', x:210, y:120, w:60, h:60, color:'#a3a3a3' },
    ] },
    npcs: [ { nombre:'Marinero', x:40, y:150, color:'#38bdf8', dialogo:['La marea nos dejó aquí.','De noche vienen lobos: quédate cerca de las bayas.','Reúne fuerzas y aguanta 3 días.'] } ],
    objetos: [
      { nombre:'baya', x:90, y:80, color:'#ff7043', cura:2, reaparece:true },
      { nombre:'baya', x:360, y:90, color:'#ff7043', cura:2, reaparece:true },
      { nombre:'baya', x:130, y:220, color:'#ff7043', cura:2, reaparece:true },
      { nombre:'baya', x:330, y:230, color:'#ff7043', cura:2, reaparece:true },
    ],
    criaturas: [
      { nombre:'Lobo', x:420, y:60, color:'#94a3b8', hp:6, ataque:2, velocidad:26, movil:true, rango:120 },
      { nombre:'Lobo', x:60, y:60, color:'#64748b', hp:6, ataque:2, velocidad:26, movil:true, rango:120 },
    ],
    encuentros: [],
    capturas: 0,
    hambre: { activo:true, porSegundo:1.4, danio:1 },
    dia: { activo:true, duracionSegundos:40 },
    meta: { tipo:'sobrevivir', dias:3, texto:'Sobrevive 3 días' } },
  plataformas: { nombre: 'Torre de salto', plantilla: 'plataformas', descripcion: 'Demo: 3 niveles. Monedas, enemigos y la campana dorada.',
    jugador: { velocidad: 95, color: '#f43f5e', vidas: 3 },
    niveles: [
      { fondo:'#0f172a', plataformas:[[0,170,320,10],[40,130,70,8],[150,100,70,8],[250,70,60,8]], enemigos:[{x:100,y:160,rango:60,velocidad:28,color:'#7c3aed'}], monedas:[{x:60,y:120},{x:170,y:90},{x:270,y:60}], meta:{x:300,y:60} },
      { fondo:'#1e1b4b', plataformas:[[0,170,320,10],[30,120,60,8],[130,90,60,8],[220,60,80,8]], enemigos:[{x:60,y:160,rango:80,velocidad:34,color:'#dc2626'},{x:200,y:52,rango:50,velocidad:26,color:'#dc2626'}], monedas:[{x:50,y:110},{x:150,y:80},{x:250,y:50}], meta:{x:290,y:50} },
      { fondo:'#052e16', plataformas:[[0,170,320,10],[20,140,50,8],[110,110,50,8],[200,80,50,8],[280,55,36,8]], enemigos:[{x:90,y:160,rango:100,velocidad:40,color:'#f97316'},{x:180,y:72,rango:40,velocidad:30,color:'#f97316'}], monedas:[{x:40,y:130},{x:130,y:100},{x:220,y:70},{x:290,y:45}], meta:{x:290,y:45} },
    ] },
};

/* ---------- prompt del generador ---------- */
function vgPromptGeneracion(){
  const p = vgPlantilla, desc = (document.getElementById('vgDescripcion').value || '').trim();
  const base = 'Eres un diseñador de videojuegos. Genera UN juego para el motor de Mar de Vidrio (canvas 2D, PC modesto). Descripción del usuario: «' + (desc || 'un juego divertido y corto') + '».\nResponde SOLO con un JSON válido, sin texto fuera del JSON, con esta forma EXACTA:\n';
  const reglas = '\nReglas: coordenadas dentro de ancho/alto; los tipos de zona válidos son muro/agua/hierba/camino/arbusto; muro y agua BLOQUEAN y no deben cubrir al jugador ni a los NPCs ni encerrar al jefe; los muros pequeños (hasta 22×22) se dibujan como árboles; hp y ataque entre 1 y 12; diálogos en español, cortos, con personalidad; nada de texto fuera del JSON.';
  if(p === 'narrativo'){
    return base + '{"nombre":"...","plantilla":"narrativo","modo":"paper","resolucion":[480,300],"escenas":[{"id":"inicio","titulo":"...","texto":"...","opciones":[{"texto":"...","a":"escena_2"}]},{"id":"escena_2","titulo":"...","texto":"...","opciones":[]}],"inicio":"inicio"}\nCrea una historia jugable abierta. Puede funcionar como Paper, WebCartoon, CD-i, aventura gráfica o visual novel. Conserva texto, escenas y decisiones; no conviertas la historia en imágenes ni la cierres a un formato concreto. Cada opción debe apuntar a un id de escena existente.';
  }
  if(p === 'plataformas'){
    return base + '{"nombre":"...","plantilla":"plataformas","jugador":{"velocidad":95,"color":"#f43f5e","vidas":3},"niveles":[{"fondo":"#0f172a","plataformas":[[0,170,320,10],[40,130,70,8]],"enemigos":[{"x":100,"y":160,"rango":60,"velocidad":28,"color":"#7c3aed"}],"monedas":[{"x":60,"y":120}],"meta":{"x":300,"y":60}}]}\nGenera 3-5 niveles que suban de dificultad (la meta de un nivel = campana para pasar al siguiente).' + reglas;
  }
  if(p === 'supervivencia'){
    return base + '{"nombre":"...","plantilla":"supervivencia","jugador":{"x":240,"y":150,"velocidad":90,"color":"#fbbf24","vidas":3},"mundo":{"ancho":480,"alto":300,"fondo":"#4d7c2a","zonas":[{"tipo":"agua","x":0,"y":0,"w":480,"h":22,"color":"#0e7490"},{"tipo":"camino","x":200,"y":130,"w":70,"h":50,"color":"#a3a3a3"}]},"npcs":[{"nombre":"...","x":60,"y":150,"color":"#38bdf8","dialogo":["...","..."]}],"objetos":[{"nombre":"baya","x":90,"y":80,"color":"#ff7043","cura":2,"reaparece":true}],"criaturas":[{"nombre":"Lobo","x":420,"y":60,"color":"#94a3b8","hp":6,"ataque":2,"velocidad":26,"movil":true,"rango":120}],"encuentros":[],"hambre":{"activo":true,"porSegundo":1.4},"dia":{"activo":true,"duracionSegundos":40},"meta":{"tipo":"sobrevivir","dias":3,"texto":"Sobrevive 3 días"}}\nEl mundo debe ser una isla o claro rodeado de agua/muros, con comida reapareciente y peligros móviles.' + reglas;
  }
  return base + '{"nombre":"...","plantilla":"rpg","jugador":{"x":60,"y":240,"velocidad":85,"color":"#f43f5e","vidas":3},"mundo":{"ancho":480,"alto":300,"fondo":"#3a8d43","zonas":[{"tipo":"hierba","x":40,"y":60,"w":150,"h":90,"color":"#1b5e20"},{"tipo":"muro","x":0,"y":0,"w":480,"h":10,"color":"#14532d"},{"tipo":"agua","x":210,"y":210,"w":70,"h":50,"color":"#1d4ed8"}]},"npcs":[{"nombre":"...","x":120,"y":250,"color":"#42a5f5","dialogo":["...","..."],"regalo":"poción"}],"objetos":[{"nombre":"baya","x":80,"y":200,"color":"#ff7043","cura":4,"reaparece":true}],"criaturas":[{"nombre":"Jefe ...","x":240,"y":30,"color":"#a855f7","hp":12,"ataque":3,"velocidad":12,"movil":true,"jefe":true,"rango":50}],"encuentros":[{"nombre":"...","color":"#16a34a","hp":4,"ataque":1,"zona":"hierba","probabilidad":0.4}],"capturas":3,"meta":{"tipo":"jefe","texto":"Derrota al jefe"}}\nDebe haber al menos 2 NPCs, 2-4 objetos, encuentros en hierba y UNA criatura jefe que da la victoria.' + reglas;
}

/* ---------- sonido ---------- */
let vgAudio = null;
function vgBeep(freq, dur, tipo, vol){
  try{
    if(!vgAudio) vgAudio = new (window.AudioContext || window.webkitAudioContext)();
    if(vgAudio.state === 'suspended') vgAudio.resume();
    const o = vgAudio.createOscillator(), g = vgAudio.createGain();
    o.type = tipo || 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(vol || 0.04, vgAudio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, vgAudio.currentTime + (dur || 0.08));
    o.connect(g); g.connect(vgAudio.destination);
    o.start(); o.stop(vgAudio.currentTime + (dur || 0.08));
  }catch(_){}
}

/* ═══════════ MOTOR ═══════════ */
const vgOpcionesTablero={
  movimiento:['Paso','Zancada (Mayús)','Salto (Mayús)'],
  terreno:['Plaza abierta','Pasillos','Islas de muros'],
  objetivo:['Llegar a la salida','Recoger los cuatro sellos','Activar en orden','Llevar los sellos a la base'],
  peligro:['Patrulla horizontal','Patrulla vertical','Casillas intermitentes']
};
function vgNarrativo(canvas,j){
  const ctx=canvas.getContext('2d');
  const mapa=new Map(j.escenas.map(e=>[e.id,e]));
  let actual=mapa.get(j.inicio)||j.escenas[0],historial=[],activo=false;
  const hit=[];
  function wrap(text,max){const palabras=String(text||'').split(/\s+/),lineas=[];let l='';for(const p of palabras){const t=l?l+' '+p:p;if(ctx.measureText(t).width>max&&l){lineas.push(l);l=p}else l=t}if(l)lineas.push(l);return lineas}
  function fondo(){
    const g=ctx.createLinearGradient(0,0,canvas.width,canvas.height);g.addColorStop(0,'#101827');g.addColorStop(1,'#291d3a');ctx.fillStyle=g;ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='rgba(255,255,255,.035)';for(let y=0;y<canvas.height;y+=24)for(let x=(y/24%2)*12;x<canvas.width;x+=24)ctx.fillRect(x,y,1,1);
  }
  function pintar(){
    if(!activo)return;fondo();hit.length=0;const pad=22,w=canvas.width-pad*2;
    ctx.fillStyle='#f8fafc';ctx.font='bold 18px system-ui,sans-serif';ctx.fillText(actual.titulo||j.nombre,pad,38);
    ctx.fillStyle='#cbd5e1';ctx.font='13px system-ui,sans-serif';let y=66;
    for(const l of wrap(actual.texto,w)){ctx.fillText(l,pad,y);y+=19;if(y>canvas.height-105)break}
    const opciones=actual.opciones?.length?actual.opciones:(actual.siguiente?[{texto:'Continuar',a:actual.siguiente}]:[]);
    if(!opciones.length){ctx.fillStyle='#94a3b8';ctx.font='12px system-ui,sans-serif';ctx.fillText('Fin de esta rama · ← vuelve a la escena anterior',pad,canvas.height-22);return}
    y=Math.max(y+14,canvas.height-Math.min(88,opciones.length*28+14));
    opciones.slice(0,4).forEach((o,i)=>{const h=24,yy=y+i*28;ctx.fillStyle='rgba(139,92,246,.24)';ctx.fillRect(pad,yy,w,h);ctx.strokeStyle='rgba(196,181,253,.65)';ctx.strokeRect(pad+.5,yy+.5,w-1,h-1);ctx.fillStyle='#ede9fe';ctx.font='12px system-ui,sans-serif';ctx.fillText((i+1)+'. '+o.texto,pad+9,yy+16);hit.push({x:pad,y:yy,w,h,a:o.a})});
  }
  function ir(id){const e=mapa.get(id);if(!e)return;historial.push(actual.id);actual=e;pintar();}
  function elegir(i){const opciones=actual.opciones?.length?actual.opciones:(actual.siguiente?[{a:actual.siguiente}]:[]),o=opciones[i];if(o?.a)ir(o.a)}
  function key(e){if(!activo)return;if(['1','2','3','4'].includes(e.key)){e.preventDefault();elegir(Number(e.key)-1)}else if(e.key==='ArrowLeft'||e.key==='Backspace'){if(historial.length){e.preventDefault();actual=mapa.get(historial.pop())||actual;pintar()}}else if((e.key==='Enter'||e.key===' ')&&(actual.opciones?.length||actual.siguiente)){e.preventDefault();elegir(0)}}
  function click(e){if(!activo)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;const h=hit.find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);if(h?.a)ir(h.a)}
  return {lienzo:canvas,iniciar(){activo=true;canvas.tabIndex=0;canvas.addEventListener('keydown',key);canvas.addEventListener('click',click);try{canvas.focus()}catch(_){}pintar()},parar(){activo=false;canvas.removeEventListener('keydown',key);canvas.removeEventListener('click',click)},_j:j,_escena:()=>actual};
}
function vgTablero(canvas,j){
  const ctx=canvas.getContext('2d'), lado=11, n=lado*lado;
  const celda=Math.min(canvas.width/lado,(canvas.height-24)/lado),ox=(canvas.width-lado*celda)/2;
  const sellos=[10,60,110,119], hechos=new Set();
  let pos=0,turno=0,carga=false,fin='',pausa=false;
  function muro(x,y){
    if(x===10 && y===10)return false;
    if(j.terreno===1)return x%3===2 && y!==0 && y!==10 && y!==5;
    return j.terreno===2 && x%3===1 && y%3===1;
  }
  function riesgo(i,t){
    if(j.peligro===0)return i===33+t%11;
    if(j.peligro===1)return i===3+(t%11)*11;
    return i!==0 && i!==120 && i%8===3 && t%3===0;
  }
  function pintar(){
    ctx.fillStyle='#151b28';ctx.fillRect(0,0,canvas.width,canvas.height);
    for(let i=0;i<n;i++){
      const x=i%lado,y=Math.floor(i/lado);
      ctx.fillStyle=muro(x,y)?'#475569':riesgo(i,turno)?'#ed725d':i===120?'#51b789':i===0?'#739ee5':'#24364b';
      ctx.fillRect(ox+x*celda,y*celda,celda-1,celda-1);
      if(j.objetivo && sellos.includes(i)&&!hechos.has(i)){
        ctx.fillStyle='#ffe48b';ctx.font='bold '+Math.floor(celda*.8)+'px sans-serif';ctx.fillText(String(sellos.indexOf(i)+1),ox+x*celda+2,(y+1)*celda-2);
      }
    }
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ox+(pos%lado+.5)*celda,(Math.floor(pos/lado)+.5)*celda,celda*.32,0,Math.PI*2);ctx.fill();
    ctx.font='11px sans-serif';ctx.fillText(fin|| (pausa?'Pausa · Esc':('Turno '+turno+' · '+(carga?'Vuelve a la base':vgOpcionesTablero.objetivo[j.objetivo]))),3,canvas.height-5);
  }
  function tecla(e){
    const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(e.key==='Escape'){pausa=!pausa;pintar();return}
    if(!dirs[e.key] && e.key!==' ')return;
    e.preventDefault();if(fin||pausa)return;
    const [dx,dy]=dirs[e.key]||[0,0], pasos=e.shiftKey&&j.movimiento?2:1;
    const x=pos%lado,y=Math.floor(pos/lado),nx=x+dx*pasos,ny=y+dy*pasos;
    if(nx<0||ny<0||nx>=lado||ny>=lado||muro(nx,ny)||(pasos===2&&j.movimiento===1&&muro(x+dx,y+dy)))return;
    pos=ny*lado+nx;turno++;
    if(riesgo(pos,turno))fin='Fin de partida · pulsa Jugar para reintentar';
    else{
      if(j.objetivo===1 || (j.objetivo===2 && pos===sellos[hechos.size]) || (j.objetivo===3&&!carga)){
        if(sellos.includes(pos)&&!hechos.has(pos)){hechos.add(pos);carga=j.objetivo===3}
      }
      if(!pos)carga=false;
      if(pos===120 && (!j.objetivo || (hechos.size===4&&!carga)))fin='Objetivo completado';
    }
    pintar();
  }
  return {lienzo:canvas,iniciar(){canvas.tabIndex=0;canvas.focus();canvas.addEventListener('keydown',tecla);pintar()},parar(){canvas.removeEventListener('keydown',tecla)}};
}
const MDV_VG_EMB=globalThis.MDV_VIDEOJUEGOS_EMBEBIDOS;
if(!MDV_VG_EMB) throw new Error('Falta forjas/videojuegos/recursos-embebidos.js antes de videojuegos.js');
const {tallerRecursos,tallerLib,tallerBase,catAtlas,copaBase,partyBase,partyMotor}=MDV_VG_EMB;
function tallerAldea(cfg, guardar, exportar){
  const $=id=>document.getElementById(id), c=$('mapa'),ctx=c.getContext('2d');
  const atlas=new Image(),heroes=new Image();atlas.src=cfg.arte;heroes.src=cfg.heroes;
  const p=cfg.proyecto,W=32,H=18,N=W*H;
  let modo='editar',brush=4,keys=new Set(),engine,hero,raf=0,anterior=0,resto=0,restantes=new Set();
  const frames=(cfg.animacion||[]).map(url=>{const im=new Image();im.onload=()=>dibujar();im.src=url;return im});
  const sembradas=new Map();let reloj=0;
  let rumbo=[1,0], excavados=new Set(),tableroPapel=false;
  if(cfg.tipo){
    document.querySelector('h2').textContent=cfg.nombre;
    const print=document.createElement('button');print.textContent='Imprimir tablero y reglas';
    const reglas=document.createElement('p');reglas.textContent=cfg.tipo==='ruta'?'Visita las balizas en orden numérico. En papel, avanza una casilla libre por turno.':cfg.tipo==='jardin'?'Pulsa Espacio mirando a una parcela para sembrar y cosechar. En papel, marca la siembra y espera tres turnos antes de cosechar.':cfg.tipo==='mina'?'Por turnos, mueve tu ficha una casilla en horizontal o vertical, o excava el bloque contiguo. Marca los bloques excavados y recoge todos los minerales.':cfg.tipo==='nave'?'Por turnos, avanza una casilla libre. Si estás junto a una consola, dedica un turno a repararla. Marca cada sistema reparado hasta completar la nave.':'Cada turno, avanza una casilla libre. Gana quien recoja más tesoros.';
    c.after(print,reglas);print.onclick=()=>{parar();tableroPapel=true;dibujar();window.print();tableroPapel=false;dibujar()};
    const css=document.createElement('style');css.textContent='@media print{@page{size:landscape}body{color:black;background:white}main>*{display:none!important}main>h2,main>canvas,main>canvas+button+p{display:block!important}main{max-width:none}}';document.head.append(css);
  }
  const roles=['Suelo','Decoración','Obstáculo','Tesoro','Inicio','Borrar objeto'];
  function sprite(im,i,x,y){if(im.naturalWidth)ctx.drawImage(im,(i%12)*16,Math.floor(i/12)*16,16,16,x,y,16,16)}
  function dibujar(){
    ctx.imageSmoothingEnabled=false;
    for(let i=0;i<N;i++){
      const x=i%W*16,y=Math.floor(i/W)*16;sprite(atlas,p.suelo[i],x,y);
      if(p.obj[i]>=0 && !(modo==='jugar'&&excavados.has(i)) && !(modo==='jugar'&&p.rol[i]===3&&!restantes.has(i)))sprite(atlas,p.obj[i],x,y);
    }
    const x=hero?hero.position.x-8:p.inicio%W*16,y=hero?hero.position.y-8:Math.floor(p.inicio/W)*16;
    const frame=frames[modo==='jugar'&&keys.size?Math.floor(reloj/8)%frames.length:0];
    if(frame?.naturalWidth)ctx.drawImage(frame,x,y,16,16);else sprite(heroes,p.heroe,x,y);
    if(cfg.tipo==='ruta'||cfg.tipo==='jardin'){
      let n=0;ctx.font='bold 9px monospace';for(let i=0;i<N;i++)if(p.rol[i]===3){
        n++;if(modo==='jugar'&&!restantes.has(i))continue;
        const tx=i%W*16,ty=Math.floor(i/W)*16;
        const label=cfg.tipo==='ruta'?String(n):!sembradas.has(i)?'+':reloj-sembradas.get(i)>=150?'✓':'·';
        ctx.fillStyle='#143037';ctx.fillRect(tx+6,ty,10,10);ctx.fillStyle='#fff';ctx.fillText(label,tx+7,ty+8);
      }
    }
    if(tableroPapel){ctx.strokeStyle='#ffffff66';ctx.lineWidth=.5;for(let i=0;i<N;i++)ctx.strokeRect(i%W*16,Math.floor(i/W)*16,16,16)}

  }
  function estado(t){$('estado').textContent=t}
  function aplicar(e){
    if(modo!=='editar')return;
    const r=c.getBoundingClientRect(), x=Math.floor((e.clientX-r.left)*W/r.width),y=Math.floor((e.clientY-r.top)*H/r.height);
    if(x<0||x>=W||y<0||y>=H)return;
    const i=y*W+x,rol=+$('rol').value;
    if(rol===4){if(p.rol[i]===2||p.rol[i]===3)return;p.inicio=i}
    else if(rol===0)p.suelo[i]=brush;
    else if(rol===5){p.obj[i]=-1;p.rol[i]=0}
    else if(i!==p.inicio||rol===1){p.obj[i]=brush;p.rol[i]=rol}
    dibujar();
  }
  function parar(){cancelAnimationFrame(raf);if(engine)Matter.Engine.clear(engine);engine=hero=null;modo='editar';keys.clear();dibujar()}
  function jugar(){
    parar();excavados.clear();sembradas.clear();reloj=0;modo='jugar';c.focus();engine=Matter.Engine.create({gravity:{x:0,y:0}});restantes=new Set();
    const cuerpos=[],wall=(x,y,w,h)=>cuerpos.push(Matter.Bodies.rectangle(x,y,w,h,{isStatic:true}));
    for(let i=0;i<N;i++){if(p.rol[i]===2)wall(i%W*16+8,Math.floor(i/W)*16+8,16,16);if(p.rol[i]===3)restantes.add(i)}
    wall(-8,144,16,320);wall(520,144,16,320);wall(256,-8,544,16);wall(256,296,544,16);
    hero=Matter.Bodies.circle(p.inicio%W*16+8,Math.floor(p.inicio/W)*16+8,5,{friction:0,frictionAir:0});
    Matter.Composite.add(engine.world,[...cuerpos,hero]);anterior=performance.now();resto=0;
    estado(cfg.tipo==='ruta'?'Sigue las balizas desde la número 1.':cfg.tipo==='jardin'?'Siembra con Espacio mirando hacia una parcela.':cfg.tipo==='nave'?'Acércate a las consolas y pulsa Espacio para repararlas.':cfg.tipo==='mina'?'Excava con Espacio y recoge el mineral.':restantes.size?'Recoge los '+restantes.size+' tesoros.':'Exploración libre');
    function paso(t){
      resto+=Math.min(80,t-anterior);anterior=t;
      while(resto>=1000/60){
        const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
        const v=p.velocidad/60/(Math.hypot(dx,dy)||1);
        Matter.Body.setVelocity(hero,{x:dx*v,y:dy*v});Matter.Engine.update(engine,1000/60);resto-=1000/60;
        const tile=Math.floor(hero.position.y/16)*W+Math.floor(hero.position.x/16);
        reloj++;if(cfg.tipo==='ruta'&&tile===restantes.values().next().value&&restantes.delete(tile))estado(restantes.size?'Baliza alcanzada. Sigue la numeración.':'Expedición completada.');
        if(!['nave','ruta','jardin'].includes(cfg.tipo)&&restantes.delete(tile))estado(restantes.size?'Tesoros pendientes: '+restantes.size:'Todos los tesoros recuperados.');
      }
      dibujar();raf=requestAnimationFrame(paso);
    }
    raf=requestAnimationFrame(paso);
  }
  for(const [i,n] of roles.entries())$('rol').add(new Option(n,i));
  const elegir=i=>{brush=i;$('pieza').textContent='Pieza '+(i+1)};
  $('atlas').src=cfg.arte;$('atlas').onclick=e=>{const r=e.target.getBoundingClientRect();elegir(Math.min(11,Math.floor((e.clientX-r.left)*12/r.width))+12*Math.min(10,Math.floor((e.clientY-r.top)*11/r.height)))};
  const av=$('avatar');for(const [i,n] of [[84,'Maga'],[85,'Aldeana'],[96,'Caballero'],[97,'Guardián'],[108,'Espectro']])av.add(new Option(n,i));av.value=p.heroe;
  av.onchange=()=>{p.heroe=+av.value;dibujar();guardar?.(p)};
  $('vel').value=p.velocidad;$('vel').onchange=e=>{p.velocidad=Number(e.target.value);guardar?.(p)};
  c.onpointerdown=e=>{c.focus();if(modo==='editar'){c.setPointerCapture(e.pointerId);aplicar(e)}};
  c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))aplicar(e)};
  c.onlostpointercapture=()=>guardar?.(p);
  c.onkeydown=e=>{
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];if(dir)rumbo=dir;
    if(modo==='jugar'&&e.code==='Space'&&cfg.tipo){
      e.preventDefault();if(e.repeat)return;const x=Math.floor(hero.position.x/16)+rumbo[0],y=Math.floor(hero.position.y/16)+rumbo[1],i=y*W+x;
      if(x<0||y<0||x>=W||y>=H)return;
      if(cfg.tipo==='jardin'&&restantes.has(i)){
        if(!sembradas.has(i)){sembradas.set(i,reloj);estado('Semilla plantada. Cosecha cuando aparezca la marca.')}
        else if(reloj-sembradas.get(i)>=150){restantes.delete(i);estado(restantes.size?'Cosechado. Parcelas restantes: '+restantes.size:'Huerto cosechado.')}
      }
      if(cfg.tipo==='nave'&&restantes.delete(i))estado(restantes.size?'Sistemas pendientes: '+restantes.size:'Nave reparada.');
      if(cfg.tipo==='mina'&&x>0&&y>0&&x<W-1&&y<H-1&&p.rol[i]===2&&!excavados.has(i)){
        const body=Matter.Composite.allBodies(engine.world).find(b=>b.isStatic&&b.position.x===x*16+8&&b.position.y===y*16+8);if(body){Matter.Composite.remove(engine.world,body);excavados.add(i)}
      }
    }
    if(e.key.startsWith('Arrow')){e.preventDefault();keys.add(e.key)}};
  c.onkeyup=e=>keys.delete(e.key);c.onblur=()=>keys.clear();
  $('jugar').onclick=jugar;$('editar').onclick=()=>{parar();estado('Edición del mapa')};
  $('exportar').hidden=!exportar;if(exportar)$('exportar').onclick=()=>exportar(p);
  window.addEventListener('message',e=>{if(guardar&&e.source===parent&&e.data==='aldea-pausar')parar()});
  atlas.onload=heroes.onload=dibujar;dibujar();if(!guardar)jugar();
}

function aldeaInicial(){
  const suelo=Array(576).fill(0),obj=Array(576).fill(-1),rol=Array(576).fill(0);
  const poner=(x,y,pieza,r=2)=>{obj[y*32+x]=pieza;rol[y*32+x]=r};
  for(let y=0;y<18;y++)for(let x=0;x<32;x++){const i=y*32+x;suelo[i]=y===9||y===10||x===15?25:(x*17+y*11)%13===0?2:(x+y)%5===0?1:0;
    if((y===0||y===17||x===0||x===31)&&i%4!==1)poner(x,y,[4,16,28][i%3])}
  for(const [x,y,base] of [[4,4,48],[19,3,52],[24,12,48]]){
    for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++)poner(x+dx,y+dy,dy===2?[84,85,87][dx]:base+dy*12+dx)}
  for(const [x,y] of [[5,12],[23,8],[27,4]])poner(x,y,103,3);
  return {suelo,obj,rol,inicio:9*32+2,heroe:96,velocidad:80};
}
function abrirAldea(){
  const frame=document.getElementById('aldeaVista');
  if(!frame.hidden){frame.hidden=true;frame.removeAttribute('srcdoc');return}
  let proyecto=aldeaInicial();
  try{const prev=JSON.parse(localStorage.getItem('mdv_aldea_v1'));if(prev&&['suelo','obj','rol'].every(k=>Array.isArray(prev[k])&&prev[k].length===576))proyecto=prev}catch(_){}
  const cfg={...tallerRecursos,proyecto};
  const html=(p,local)=>tallerBase+'<script>'+tallerLib+';('+tallerAldea.toString()+')('+JSON.stringify({...cfg,proyecto:p}).replace(/</g,'\\u003c')+','+(local?"p=>parent.postMessage({tipo:'aldea-guardar',p},'*')":"null")+','+(local?"p=>parent.postMessage({tipo:'aldea-exportar',p},'*')":"null")+');<\/script></html>';
  if(!frame.dataset.iniciado){
    frame.dataset.iniciado='1';
    window.addEventListener('message',e=>{
      if(frame.hidden||e.source!==frame.contentWindow||!e.data?.p)return;
      if(e.data.tipo==='aldea-guardar'){try{localStorage.setItem('mdv_aldea_v1',JSON.stringify(e.data.p))}catch(_){vgStat('No se pudo guardar el mapa en este navegador.','err')}}
      if(e.data.tipo==='aldea-exportar')downloadBlob(new Blob([html(e.data.p,false)],{type:'text/html'}),'Aldea-Mar-de-Vidrio.html');
    });
  }
  frame.hidden=false;frame.srcdoc=html(proyecto,true);
}

const catKey='mdv_catalogo_escenarios_1';
function catLeer(){return JSON.parse(localStorage.getItem(catKey)||'[]')}
function catLista(id){const sel=document.getElementById('catJuegos');sel.replaceChildren(...catLeer().map(g=>new Option(g.nombre,g.id)));if(id)sel.value=id}
function catMapa(tipo){
 const p=aldeaInicial();if(tipo==='aldea')return p;
 p.obj.fill(-1);p.rol.fill(0);p.inicio=2*32+2;
 const poner=(x,y,v,r)=>{p.obj[y*32+x]=v;p.rol[y*32+x]=r};
 for(let y=0;y<18;y++)for(let x=0;x<32;x++){
   p.suelo[y*32+x]=(x+y*3)%12;
   if(!x||!y||x===31||y===17)poner(x,y,13,2);
   else if(tipo==='ruta'&&[7,17,24].includes(x)&&y>2&&y<15&&y!==8)poner(x,y,13,2);
   else if(tipo==='jardin'&&[4,10,15].includes(y)&&x%8>=2&&x%8<=4)poner(x,y,16,2);
   else if(tipo==='nave'&&((x===10||x===21)&&![4,12].includes(y)||y===9&&![5,16,26].includes(x)))poner(x,y,16,2);
   else if(tipo==='mina'&&y!==2&&x!==2&&(x*7+y*3)%11<8)poner(x,y,12+(x*y)%50,2);
 }
 for(const [x,y] of [[5,5],[15,3],[27,6],[7,13],[17,14],[27,14]])poner(x,y,tipo==='ruta'||tipo==='jardin'?62:tipo==='nave'?24:26,3);
 return p;
}
function copaEspacial(nombre){
 const $=s=>document.getElementById(s),canvas=$('arena'),ctx=canvas.getContext('2d'),ui=$('ui');
 const colores=['#ed5864','#5393ff','#5bce81','#ffd451','#f18cc0','#ae8dff','#ff9b55','#58ddcf'];
 const nombres=['Rojo','Azul','Verde','Amarillo','Rosa','Morado','Naranja','Turquesa'];
 const rondas=['Carrera de carga','Bóveda de monedas','Escondite en el invernadero','Quiz de la tripulación','Arena orbital'];
 const preguntas=[['¿Qué planeta se conoce como el planeta rojo?','Marte','Venus','Júpiter','Neptuno'],['¿Cuántas patas tiene un insecto?','Seis','Cuatro','Ocho','Diez'],['¿Qué instrumento mide la temperatura?','Termómetro','Brújula','Barómetro','Cronómetro'],['¿Qué figura tiene tres lados?','Triángulo','Rombo','Trapecio','Pentágono'],['¿Qué gas necesitamos para respirar?','Oxígeno','Helio','Argón','Neón']];
 const limites=[60,45,30,10,35],reglas=['Flechas para correr. Espacio para saltar cajas y huecos. Gana el menor tiempo hasta la bandera.','Usa las flechas. Recoge monedas de 1 y 5 puntos. A mitad del turno aparece el núcleo de 10 puntos.','Sobrevive 30 segundos. Los maceteros bloquean el paso y las hojas ocultan al personaje.','Responde cinco preguntas. Cada acierto suma 5 puntos y la respuesta correcta más rápida gana 2 adicionales.','Muévete con las flechas. Evita las baldosas que desaparecen y los empujadores. Gana quien aguante más.'];
 let jugadores=[],ronda=0,turno=0,marcas=[],fase='',raf=0,prev=0,t=0,p,monedas,indice,respuestas,tiempoPregunta,camara;
 const keys=new Set(),macetas=[[170,85,44,64],[320,150,56,42],[430,65,45,62]],hojas=[[85,205],[290,65],[490,211]],huecos=[[365,423],[705,764]],cajas=[240,565,870];
 function limpia(f){fase=f;cancelAnimationFrame(raf);keys.clear();ui.replaceChildren();canvas.hidden=true;$('hud').textContent=''}
 function texto(s){const e=document.createElement('p');e.textContent=s;ui.append(e);return e}
 function boton(s,fn){const b=document.createElement('button');b.textContent=s;b.onclick=fn;ui.append(b);return b}
 function titulo(s){$('titulo').textContent=s}
 function menu(){limpia('menu');titulo(nombre);texto('Copa local para 2–8 personas. Comparte el teclado por turnos. Cada participante juega el mismo escenario.');boton('Jugar',seleccion);boton('Cómo jugar',()=>{limpia('reglas');titulo('Cómo jugar');reglas.forEach((s,i)=>texto(rondas[i]+' · '+s));boton('Volver',menu)})}
 function seleccion(){limpia('seleccion');titulo('Tripulación');const campos=[];colores.forEach((c,i)=>{const l=document.createElement('label'),on=document.createElement('input'),n=document.createElement('input');on.type='checkbox';on.checked=i<2;n.value=nombres[i];n.maxLength=24;l.style.borderLeft='6px solid '+c;l.append(on,n);ui.append(l);campos.push([on,n])});const error=texto('');boton('Entrar en la sala',()=>{jugadores=campos.flatMap(([a,b],i)=>a.checked?[{nombre:b.value.trim()||nombres[i],c:colores[i],pts:0}]:[]);if(jugadores.length<2){error.textContent='Selecciona al menos dos tripulantes.';return}ronda=turno=0;marcas=[];sala()})}
 function sala(){limpia('sala');titulo(rondas[ronda]);texto('Ronda '+(ronda+1)+' de 5 · '+jugadores.map(j=>j.nombre).join(' / '));texto(reglas[ronda]);boton('Preparar turno',preparar)}
 function preparar(){limpia('previa');titulo(jugadores[turno].nombre+' · '+rondas[ronda]);texto(reglas[ronda]);boton('Empezar',inicio)}
 function inicio(){limpia('juego');canvas.hidden=false;canvas.focus();t=0;prev=0;indice=0;respuestas=[];tiempoPregunta=0;camara=0;p={x:ronda===4?300:45,y:ronda===0?197:165,vy:0,z:0};monedas=Array.from({length:20},(_,i)=>({x:70+i%7*73,y:62+Math.floor(i/7)*78,v:i%5===0?5:1}));if(ronda===3)quiz();raf=requestAnimationFrame(loop)}
 function quiz(){ui.replaceChildren();const q=preguntas[indice];texto(q[0]);for(let i=0;i<4;i++){let k=(i+indice+turno+1)%4;boton(q[k+1],()=>contestar(k===0))}}
 function contestar(ok){if(fase!=='juego'||ronda!==3)return;respuestas.push(ok?t-tiempoPregunta:null);if(++indice===5){fin(respuestas);return}tiempoPregunta=t;quiz()}
 function fin(v){limpia('resultado');marcas.push(v);titulo('Turno completado');texto(jugadores[turno].nombre+' · '+(ronda===3?v.filter(n=>n!==null).length+' aciertos':ronda===0?(v===null?'Tiempo agotado':v.toFixed(2)+' s'):ronda===4?v.toFixed(2)+' s':v+' puntos'));if(++turno<jugadores.length)boton('Siguiente participante',preparar);else clasificar()}
 function clasificar(){const pts=marcas.map((v,i)=>{if(ronda===0)return v!==null&&v===Math.min(...marcas.filter(n=>n!==null))?10:0;if(ronda===4)return v===Math.max(...marcas)?20:v>=35?10:0;if(ronda===3)return v.reduce((a,n,k)=>a+(n===null?0:5+(n===Math.min(...marcas.map(m=>m[k]??Infinity))?2:0)),0);return v});pts.forEach((n,i)=>jugadores[i].pts+=n);limpia('tabla');titulo('Clasificación · '+rondas[ronda]);[...jugadores].sort((a,b)=>b.pts-a.pts).forEach(j=>texto(j.nombre+' · '+j.pts+' puntos (+'+pts[jugadores.indexOf(j)]+')'));boton(ronda===4?'Ver podio':'Siguiente ronda',()=>{if(ronda===4){podio();return}turno=0;marcas=[];ronda++;sala()})}
 function podio(){limpia('podio');const max=Math.max(...jugadores.map(j=>j.pts)),gan=jugadores.filter(j=>j.pts===max);titulo(gan.map(j=>j.nombre).join(' y ')+' · '+max+' puntos');canvas.hidden=false;ctx.fillStyle='#122137';ctx.fillRect(0,0,600,280);for(let i=0;i<110;i++){ctx.fillStyle=colores[i%8];ctx.fillRect(i*73%600,i*41%220,4,7)}gan.forEach((j,i)=>actor(600*(i+1)/(gan.length+1),150,j.c));try{const a=new AudioContext();[392,494,587,784].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.035;o.connect(g).connect(a.destination);o.start(a.currentTime+i*.14);o.stop(a.currentTime+i*.14+.12)});setTimeout(()=>a.close(),950)}catch{}boton('Jugar otra vez',menu)}
 function actor(x,y,c){const paso=Math.sin(t*12)*(keys.size?3:1);ctx.fillStyle=c;ctx.fillRect(x-9,y-6,5,10);ctx.fillRect(x-6,y+5+paso,5,7);ctx.fillRect(x+2,y+5-paso,5,7);ctx.beginPath();ctx.ellipse(x,y-2,9,12,0,0,7);ctx.fill();ctx.fillStyle='#abecff';ctx.fillRect(x-2,y-9,11,5)}
 function disco(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
 function loop(now){if(fase!=='juego')return;const dt=prev?Math.min(.05,(now-prev)/1000):0;prev=now;t+=dt;
 let dx=+keys.has('ArrowRight')-+keys.has('ArrowLeft'),dy=+keys.has('ArrowDown')-+keys.has('ArrowUp');const len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;
 ctx.fillStyle=['#16263b','#243b45','#213e37','#272642','#1c2134'][ronda];ctx.fillRect(0,0,600,280);ctx.strokeStyle='#ffffff15';for(let i=0;i<600;i+=32){ctx.strokeRect(i,0,32,280)}for(let i=0;i<280;i+=32)ctx.strokeRect(0,i,600,32);
 if(ronda===0){p.x=Math.max(12,p.x+dx*145*dt);if(keys.has(' ')&&p.z===0)p.vy=265;p.vy-=590*dt;p.z=Math.max(0,p.z+p.vy*dt);if(!p.z)p.vy=0;
 if((huecos.some(([a,b])=>p.x>a&&p.x<b)&&!p.z)||cajas.some(x=>Math.abs(x-p.x)<13&&p.z<24)){p.x=Math.max(12,p.x-45);p.z=p.vy=0}
 camara=Math.max(0,p.x-260);ctx.save();ctx.translate(-camara,0);ctx.fillStyle='#638295';ctx.fillRect(0,209,1160,12);for(const [a,b] of huecos){ctx.fillStyle='#16263b';ctx.fillRect(a,209,b-a,12)}for(const x of cajas){ctx.fillStyle='#c3864b';ctx.fillRect(x-10,185,20,24);ctx.strokeRect(x-9,186,18,22)}ctx.fillStyle='#71e3bd';ctx.fillRect(1050,152,3,57);ctx.fillRect(1053,152,22,12);actor(p.x,p.y-p.z,jugadores[turno].c);ctx.restore();if(p.x>=1050)return fin(t)}
 if([1,2,4].includes(ronda)){const x=Math.max(12,Math.min(588,p.x+dx*136*dt)),y=Math.max(15,Math.min(265,p.y+dy*136*dt));if(ronda!==2||!macetas.some(([a,b,w,h])=>x>a-7&&x<a+w+7&&y>b-8&&y<b+h+8)){p.x=x;p.y=y}
 if(ronda===1){if(t>=22.5&&!p.bonus){p.bonus=true;monedas.push({x:550,y:230,v:10})}monedas=monedas.filter(m=>{disco(m.x,m.y,m.v===10?11:7,m.v===1?'#bdcbd6':'#ffd65a');if(Math.hypot(m.x-p.x,m.y-p.y)<16){p.puntos=(p.puntos||0)+m.v;return false}return true});if(!monedas.length&&p.bonus)return fin(p.puntos||0)}
 if(ronda===2){for(const [a,b,w,h] of macetas){ctx.fillStyle='#926645';ctx.fillRect(a,b,w,h)}for(const [a,b] of hojas)disco(a,b,23,'#477b49');const x=300+220*Math.sin(t*.9),y=141+95*Math.cos(t*1.2);actor(x,y,'#e87f4d');if(Math.hypot(x-p.x,y-p.y)<18&&!hojas.some(([a,b])=>Math.hypot(a-p.x,b-p.y)<23))return fin(0)}
 if(ronda===4){const radio=128-1.9*t;disco(300,140,radio,'#436b77');for(let i=0;i<3;i++){const x=250+50*i,y=90+52*i;if((Math.floor(t/4)+i)%3===0){disco(x,y,12,'#161d2f');if(Math.hypot(p.x-x,p.y-y)<11)return fin(t)}}const bx=300+100*Math.sin(t*1.65);ctx.fillStyle='#dd9250';ctx.fillRect(bx-13,127,26,26);if(Math.abs(p.x-bx)<21&&Math.abs(p.y-140)<22)p.x+=Math.sign(Math.cos(t*1.65))*210*dt;if(Math.hypot(p.x-300,p.y-140)>radio)return fin(t)}
 actor(p.x,p.y,jugadores[turno].c)}
 if(ronda===3){actor(300,140,jugadores[turno].c);if(t-tiempoPregunta>=10){contestar(false);if(fase!=='juego')return}}
 $('hud').textContent=jugadores[turno].nombre+' · '+Math.max(0,Math.ceil(limites[ronda]-(ronda===3?t-tiempoPregunta:t)))+' s'+(ronda===1?' · '+(p.puntos||0)+' puntos':'');
 if(ronda!==3&&t>=limites[ronda])return fin([null,p.puntos||0,10,null,35][ronda]);raf=requestAnimationFrame(loop)}
 window.addEventListener('keydown',e=>{if(fase==='juego'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)&&ronda!==3){e.preventDefault();keys.add(e.key)}});window.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>keys.clear());menu()
}

function partyHtml(g){
 const cfg=JSON.stringify({id:g.id,nombre:g.nombre,reto:g.reto||0,meta:g.meta||1,reglas:g.reglas||null}).replace(/</g,'\\u003c');
 return partyBase+'<script>window.partyConfig='+cfg+';<\/script><script type="module">'+partyMotor+'<\/script></body></html>';
}
const partySpecs={"1": ["Riesgo inicial", 0, 35, 12], "2": ["Intervalo de búsqueda (ms)", 200, 2000, 700], "3": ["Segundos por pregunta", 3, 60, 10], "4": ["Intentos de votación", 1, 3, 3], "5": ["Tiempo de persecución (s)", 5, 120, 30], "6": ["Penalización por fallo", 0, 20, 10], "7": ["Probabilidad de bloqueo rival (%)", 0, 100, 0], "8": ["Tiempo para ver un fallo (ms)", 200, 3000, 700], "9": ["Intervalo de secuencia (ms)", 700, 2000, 700], "10": ["Victorias para ganar", 1, 12, 3], "11": ["Fallos permitidos", 2, 12, 6], "12": ["Palabras para ganar", 1, 4, 4], "13": ["Intervalo de avance rival (ms)", 80, 500, 180], "14": ["Espera mínima (ms)", 200, 4000, 1500], "15": ["Duración mínima de música (ms)", 300, 5000, 1800], "16": ["Aciertos necesarios", 1, 3, 2], "17": ["Puntos que cuesta una pregunta", 0, 20, 10], "18": ["Número máximo del bombo", 9, 50, 15], "19": ["Aciertos necesarios", 1, 5, 3], "20": ["Velocidad de los obstáculos", 2, 7, 4], "21": ["Puntos por descubrir al impostor", 10, 500, 150], "22": ["Grosor del pincel", 1, 18, 5]};
function partyReglas(datos={}){
 const id=Number(document.getElementById('partyReto').value),spec=partySpecs[id],host=document.getElementById('partyCampos');
 document.getElementById('partyEditor').hidden=!spec||document.getElementById('catTipo').value!=='party';host.replaceChildren();if(!spec)return;
 const [nombre,min,max,def]=spec,l=document.createElement('label'),n=document.createElement('input');n.type='number';n.id='partyValor';n.min=min;n.max=max;n.value=datos.valor??def;l.append(nombre+' ',n);host.append(l);
 if(id===8){const wrap=document.createElement('div');wrap.id='partyPares';host.append(wrap);
 const add=v=>{const inp=document.createElement('input');inp.value=v;inp.maxLength=16;inp.size=7;inp.placeholder='Pareja';inp.setAttribute('aria-label','Símbolo de pareja');wrap.append(inp)};
 (datos.parejas||['🔴','🔵','🟡','🟢','🟣','🟠','🩵','🩷']).forEach(add);
 host.append(' Deja vacías las parejas que quieras quitar. ');const b=document.createElement('button');b.textContent='Añadir pareja';b.onclick=()=>add('');host.append(b)}
 if(id===20){const wrap=document.createElement('div');wrap.id='partyPista';host.append(wrap);
 const add=w=>{const box=document.createElement('label'),n=document.createElement('input'),b=document.createElement('button');n.type='range';n.min=12;n.max=60;n.value=w;const vista=document.createElement('span');vista.style.cssText='display:inline-block;background:#ed4662;height:18px';n.oninput=()=>vista.style.width=n.value+'px';n.oninput();b.textContent='Quitar';b.onclick=()=>box.remove();box.append('Bloque ',n,vista,b);wrap.append(box)};
 (datos.pista||[]).forEach(add);const b=document.createElement('button');b.textContent='Añadir obstáculo al recorrido';b.onclick=()=>add(28);host.append(b,' Sin bloques se usa el recorrido aleatorio.')}
}
function partyLeerReglas(){
 const id=Number(document.getElementById('partyReto').value);if(!id)return null;
 const n=document.getElementById('partyValor'),valor=n.valueAsNumber;
 if(!Number.isInteger(valor)||!n.checkValidity())throw Error('El valor debe estar entre '+n.min+' y '+n.max);
 const out={valor};if(id===8){out.parejas=Array.from(document.querySelectorAll('#partyPares input'),n=>n.value.trim()).filter(Boolean);if(out.parejas.length<2||new Set(out.parejas).size!==out.parejas.length)throw Error('Elige dos o más parejas con símbolos distintos.')}
 if(id===20)out.pista=Array.from(document.querySelectorAll('#partyPista input'),n=>Number(n.value));return out;
}
function partyGuardarEdicion(){try{const lista=catLeer(),g=lista.find(g=>g.id===document.getElementById('catJuegos').value);if(g?.tipo!=='party'||g.reto!==Number(document.getElementById('partyReto').value))throw Error('Selecciona una variante del mismo minirreto.');g.reglas=partyLeerReglas();guardarColeccionLocal(catKey,lista,'las reglas');abrirEscenario()}catch(e){vgStat(e.message,'err')}}
function partyElegir(){partyReglas();document.getElementById('partyConfig').hidden=document.getElementById('catTipo').value!=='party'}
function partyMarca(){
 const g=catLeer().find(g=>g.id===document.getElementById('catJuegos').value);
 document.getElementById('partyHist').textContent=g?.tipo==='party'&&g.reto?'Intentos: '+(g.intentos||0)+' · Mejor puntuación: '+(g.record||0):'';
}
window.addEventListener('message',e=>{
 const f=document.getElementById('catFrame'),d=e.data;
 if(!f||e.source!==f.contentWindow||d?.tipo!=='party-resultado'||!Number.isFinite(d.pts))return;
 const lista=catLeer(),g=lista.find(j=>j.id===f.dataset.juego&&j.id===d.juego&&j.tipo==='party'&&j.reto===d.reto);
 if(g){g.intentos=(g.intentos||0)+1;g.record=Math.max(g.record||0,d.pts);guardarColeccionLocal(catKey,lista,'el resultado');partyMarca()}
});
function crearEscenario(){
 const tipo=document.getElementById('catTipo').value,nombre=document.getElementById('catNombre').value.trim()||({party:document.getElementById('partyReto').selectedOptions[0].textContent,copa:'Copa de la tripulación',ruta:'Expedición de las seis balizas',jardin:'El jardín de las estaciones',nave:'Estación orbital',mina:'Galerías de cristal',aldea:'Aldea del camino'})[tipo];
 try{const juegos=catLeer(),g={id:crypto.randomUUID(),nombre,tipo,reglas:tipo==="party"?partyLeerReglas():null,meta:Number(document.getElementById("partyMeta").value)||1,reto:tipo==="party"?Number(document.getElementById("partyReto").value):undefined,proyecto:["party","copa"].includes(tipo)?{}:catMapa(tipo)};juegos.push(g);guardarColeccionLocal(catKey,juegos,'el catálogo');catLista(g.id);abrirEscenario()}catch(e){vgStat(e.message,'err')}
}
function catHtml(g,editor){
 if(g.tipo==='party')return partyHtml(g);
 if(g.tipo==='copa')return copaBase+'<script>('+copaEspacial.toString()+')('+JSON.stringify(g.nombre).replace(/</g,'\\u003c')+');<\/script></html>';
 const cfg={...tallerRecursos,animacion:g.animacion,arte:catAtlas[g.tipo]||tallerRecursos.arte,nombre:g.nombre,tipo:g.tipo,proyecto:g.proyecto};
 const callback=tipo=>editor?"p=>parent.postMessage({tipo:'"+tipo+"',p},'*')":"null";
 return tallerBase+'<script>'+tallerLib+';('+tallerAldea.toString()+')('+JSON.stringify(cfg).replace(/</g,'\\u003c')+','+callback('catalogo-guardar')+','+callback('catalogo-exportar')+');<\/script></html>';
}
function catPersonaje(){
 try{
   const juegos=catLeer(),g=juegos.find(g=>g.id===document.getElementById('catJuegos').value);
   if(g?.tipo==='party')throw Error('Este reto usa su propio reparto.');if(g?.tipo==='copa')throw Error('Esta copa usa los ocho colores de la tripulación.');if(!g||!pxInit)throw Error('Selecciona un juego y dibuja el personaje en ArtForge.');
   pxGuardaFrame();g.animacion=pxFrames.slice();guardarColeccionLocal(catKey,juegos,'el personaje');abrirEscenario();
 }catch(e){vgStat(e.message,'err')}
}
function abrirEscenario(){
 const g=catLeer().find(g=>g.id===document.getElementById('catJuegos').value);if(!g)return;
 const old=document.getElementById('catFrame'),frame=old.cloneNode(false);old.replaceWith(frame);frame.dataset.juego=g.id;frame.hidden=false;frame.srcdoc=catHtml(g,true);if(g.tipo==='party'){document.getElementById('catTipo').value='party';document.getElementById('partyReto').value=g.reto||0;partyElegir();partyReglas(g.reglas||{})}partyMarca();
}
window.addEventListener('message',e=>{
 const frame=document.getElementById('catFrame');if(!frame||e.source!==frame.contentWindow||!['catalogo-guardar','catalogo-exportar'].includes(e.data?.tipo))return;
 try{const juegos=catLeer(),g=juegos.find(g=>g.id===frame.dataset.juego);if(!g)return;
 g.proyecto=e.data.p;if(e.data.tipo==='catalogo-guardar')guardarColeccionLocal(catKey,juegos,'el escenario');
 else downloadBlob(new Blob([catHtml(g,false)],{type:'text/html'}),nfSlug(g.nombre)+'.html');
 }catch(err){vgStat(err.message,'err')}
});
catLista();partyElegir();
function vgConfigurarTablero(){
  const host=document.getElementById('vgReglas');
  for(const [clave,valores] of Object.entries(vgOpcionesTablero)){
    const label=document.createElement('label');label.textContent=clave+' ';
    const select=document.createElement('select');select.name=clave;
    valores.forEach((v,i)=>select.add(new Option(v,i)));label.append(select);host.append(label);
  }
  const btn=document.createElement('button');btn.className='panel-btn';btn.textContent='Crear proyecto con estas reglas';
  btn.onclick=()=>{
    const juego={plantilla:'tablero',jugador:{},nombre:'Tablero'};
    for(const select of host.querySelectorAll('select'))juego[select.name]=Number(select.value);
    juego.nombre=vgOpcionesTablero.objetivo[juego.objetivo]+' · '+vgOpcionesTablero.terreno[juego.terreno];
    vgParar();vgJuego=vgValidar(juego);vgLlenarEditor();vgStat('Proyecto preparado. Pulsa Jugar.');
  };
  host.append(btn);
}

function vgMotor(lienzo, juego){
  if(juego.plantilla==='narrativo')return vgNarrativo(lienzo,juego);
  if(juego.plantilla==='tablero')return vgTablero(lienzo,juego);
  const ctx = lienzo.getContext('2d');
  const W = lienzo.width, H = lienzo.height;
  const j = juego;
  const top = j.plantilla === 'plataformas';
  const vgImgs = {};
  function vgImg(url){ if(!url) return null; if(!vgImgs[url]){ const i = new Image(); i.src = url; vgImgs[url] = i; } return vgImgs[url]; }
  const heroFrames = (j.jugador.frames || []).map(vgImg).filter(Boolean);
  const heroImg = j.jugador.sprite ? vgImg(j.jugador.sprite) : null;
  function dibujaHeroe(x, y, w, h, dir, bobOn){
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 1, w * 0.55, 2.4, 0, 0, 7); ctx.fill();
    let im = null;
    if(heroFrames.length > 1) im = heroFrames[Math.floor(S.anim / 5) % heroFrames.length];
    else if(heroImg) im = heroImg;
    if(im && im.complete && im.naturalWidth){
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(im, x, y, w, h);
      return;
    }
    sprite(x, y, w, h, j.jugador.color, dir, { bob: bobOn, seed: 0 });
  }
  let teclas = {}, estado = 'inicio', rafId = null, tPrev = 0, tGlobal = 0;
  const S = {
    jugador: { x: j.jugador.x, y: j.jugador.y, w: 10, h: 10, vx: 0, vy: 0, hp: 10, hpMax: 10, dir: 1, anim: 0, enSuelo: false },
    cam: { x: 0, y: 0 },
    vidas: j.jugador.vidas, puntos: 0, bolas: j.capturas || 0,
    inv: [], hambre: 100, diaT: 0, diaNum: 1,
    dialogo: null, combate: null, sel: 0, pausa: false, msj: null, msjT: 0,
    nivel: 0, nivelEstado: null, entregados: {}, recogidos: {},
    fx: [], shake: 0,
  };
  const estrellas = Array.from({ length: 26 }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H * 0.8, v: 4 + Math.random() * 10, r: Math.random() * 1.2 + 0.4 }));
  /* --- utilidades de color y textura --- */
  function vgTono(hex, amt){
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if(amt >= 0){ r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    else { r *= (1 + amt); g *= (1 + amt); b *= (1 + amt); }
    return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
  }
  /* ═══ FORJA DE TEXTURAS: tiles procedurales ricos (ruido, vetas, sombras) ═══ */
  const patCache = {};
  function texForja(tipo, color, seed){
    const T = 48;
    const c = document.createElement('canvas'); c.width = T; c.height = T;
    const cc = c.getContext('2d');
    let sd = seed || 7;
    const rnd = () => { sd = (sd * 16807 + 11) % 2147483647; return (sd % 1000) / 1000; };
    cc.fillStyle = color; cc.fillRect(0, 0, T, T);
    /* ruido suave en manchas (2 pasadas de blobs translúcidos) */
    for(let paso = 0; paso < 2; paso++){
      const a = paso === 0 ? 0.10 : 0.07;
      for(let i = 0; i < 26; i++){
        const x = rnd() * T, y = rnd() * T, r = 3 + rnd() * 9;
        const claro = rnd() > 0.5;
        const g = cc.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, vgTono(color, claro ? 0.16 : -0.18).replace('rgb', 'rgba').replace(')', ',' + a + ')'));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        cc.fillStyle = g;
        cc.beginPath(); cc.arc(x, y, r, 0, 7); cc.fill();
      }
    }
    /* grano fino 1px */
    for(let i = 0; i < 260; i++){
      cc.fillStyle = vgTono(color, (rnd() - 0.5) * 0.3);
      cc.globalAlpha = 0.35;
      cc.fillRect(Math.floor(rnd() * T), Math.floor(rnd() * T), 1, 1);
    }
    cc.globalAlpha = 1;
    if(tipo === 'muro' || tipo === 'ladrillo'){
      cc.fillStyle = vgTono(color, -0.34);
      for(let y = 0; y < T; y += 8) cc.fillRect(0, y, T, 1.4);
      for(let y = 0; y < T; y += 8){
        const off = (y / 8) % 2 ? 8 : 0;
        for(let x = off; x < T; x += 16){ cc.fillRect(x, y, 1.4, 8); cc.fillStyle = vgTono(color, 0.10); cc.fillRect(x + 2, y + 1.6, 12, 1.2); cc.fillStyle = vgTono(color, -0.34); }
      }
    } else if(tipo === 'hierba'){
      for(let i = 0; i < 90; i++){
        const x = rnd() * T, y = rnd() * T, h = 2 + rnd() * 4;
        cc.fillStyle = vgTono(color, (rnd() - 0.42) * 0.5);
        cc.fillRect(x, y, 1.2, h);
        cc.fillRect(x + 1, y + 1, 0.8, h * 0.6);
      }
    } else if(tipo === 'agua'){
      for(let y = 0; y < T; y += 6){
        cc.fillStyle = vgTono(color, 0.14);
        const amp = 1.5;
        cc.beginPath();
        for(let x = 0; x <= T; x += 3) cc.lineTo(x, y + Math.sin((x + y * 2) * 0.35) * amp);
        cc.stroke();
        cc.strokeStyle = vgTono(color, 0.14); cc.lineWidth = 1.2;
        cc.stroke();
      }
    } else if(tipo === 'camino' || tipo === 'arena'){
      for(let i = 0; i < 16; i++){
        const x = rnd() * T, y = rnd() * T;
        cc.fillStyle = vgTono(color, -0.24);
        cc.beginPath(); cc.arc(x, y, 1.4 + rnd() * 1.6, 0, 7); cc.fill();
        cc.fillStyle = vgTono(color, 0.20);
        cc.beginPath(); cc.arc(x - 0.8, y - 0.8, 0.7, 0, 7); cc.fill();
      }
    } else if(tipo === 'madera'){
      for(let y = 0; y < T; y++){
        cc.fillStyle = vgTono(color, Math.sin(y * 0.55) * 0.10 + (rnd() - 0.5) * 0.05);
        cc.fillRect(0, y, T, 1);
      }
      cc.fillStyle = vgTono(color, -0.35);
      for(let i = 0; i < 3; i++){ const x = rnd() * T; cc.fillRect(x, 0, 1, T); }
    } else if(tipo === 'arbusto'){
      for(let i = 0; i < 60; i++){
        const x = rnd() * T, y = rnd() * T, r = 1.5 + rnd() * 3;
        cc.fillStyle = vgTono(color, (rnd() - 0.4) * 0.45);
        cc.beginPath(); cc.arc(x, y, r, 0, 7); cc.fill();
      }
    } else if(tipo === 'piedra' || tipo === 'ladera'){
      cc.fillStyle = vgTono(color, -0.2);
      for(let i = 0; i < 7; i++){
        const x = rnd() * T, y = rnd() * T, r = 4 + rnd() * 7;
        cc.beginPath(); cc.arc(x, y, r, 0, 7); cc.fill();
        cc.fillStyle = vgTono(color, 0.15);
        cc.beginPath(); cc.arc(x - r * 0.3, y - r * 0.3, r * 0.5, 0, 7); cc.fill();
        cc.fillStyle = vgTono(color, -0.2);
      }
    }
    /* luz diagonal suave + sombra esquina para volumen */
    const lg = cc.createLinearGradient(0, 0, T, T);
    lg.addColorStop(0, 'rgba(255,255,255,0.10)');
    lg.addColorStop(0.5, 'rgba(255,255,255,0)');
    lg.addColorStop(1, 'rgba(0,0,0,0.12)');
    cc.fillStyle = lg; cc.fillRect(0, 0, T, T);
    return c;
  }
  function vgPatron(tipo, color){
    const clave = tipo + color;
    if(patCache[clave]) return patCache[clave];
    const mapa = { muro: 'muro', hierba: 'hierba', agua: 'agua', camino: 'camino', arbusto: 'arbusto' };
    let sd = 0;
    for(const ch of (tipo + color)) sd = (sd * 31 + ch.charCodeAt(0)) % 2147483647;
    const pat = ctx.createPattern(texForja(mapa[tipo] || 'piedra', color, sd || 7), 'repeat');
    patCache[clave] = pat;
    return pat;
  }
  function redondeo(x, y, w, h, r){
    if(ctx.roundRect){ ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
    else { ctx.beginPath(); ctx.rect(x, y, w, h); }
  }
  /* --- sprite con degradado, sombra, luz y pupilas --- */
  function sprite(x, y, w, h, color, dir, opts){
    opts = opts || {};
    const bob = opts.bob ? Math.sin(tGlobal * 5 + (opts.seed || 0)) * 1 : 0;
    const yy = y + bob;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 1, w * 0.55, 2.4, 0, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, yy, 0, yy + h);
    g.addColorStop(0, vgTono(color, 0.32));
    g.addColorStop(0.55, color);
    g.addColorStop(1, vgTono(color, -0.32));
    ctx.fillStyle = g;
    redondeo(x, yy, w, h, Math.min(3, w / 3)); ctx.fill();
    ctx.strokeStyle = vgTono(color, -0.5); ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fillRect(x + 1.5, yy + 1.5, w - 3, 2);
    ctx.fillStyle = '#fff';
    const ex = dir === 1 ? x + w * 0.40 : x + w * 0.14;
    ctx.fillRect(ex, yy + h * 0.24, 2.6, 2.6); ctx.fillRect(ex + 3.6, yy + h * 0.24, 2.6, 2.6);
    ctx.fillStyle = '#0b0f19';
    const px = dir === 1 ? 1.2 : 0;
    ctx.fillRect(ex + px, yy + h * 0.24 + 0.8, 1.5, 1.5); ctx.fillRect(ex + 3.6 + px, yy + h * 0.24 + 0.8, 1.5, 1.5);
    if(opts.cola){ ctx.fillStyle = vgTono(color, -0.15); ctx.fillRect(dir === 1 ? x - 2 : x + w, yy + h * 0.45, 2.5, 2); }
  }
  function arbol(x, y, w, h, color){
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 1, w * 0.6, 2.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6b4226'; ctx.fillRect(x + w / 2 - 2, y + h * 0.55, 4, h * 0.45);
    const c1 = vgTono(color, 0.15), c2 = color, c3 = vgTono(color, -0.28);
    ctx.fillStyle = c3; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.42, w * 0.62, 0, 7); ctx.fill();
    ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(x + w / 2 - 1, y + h * 0.34, w * 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(x + w / 2 - 2, y + h * 0.22, w * 0.34, 0, 7); ctx.fill();
  }
  const zonaColor = (z) => z.color || { muro:'#5d4037', agua:'#1d4ed8', hierba:'#1b5e20', camino:'#c9a227', arbusto:'#166534' }[z.tipo] || '#666';
  const golpea = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const solidas = () => j.mundo.zonas.filter(z => z.tipo === 'muro' || z.tipo === 'agua');
  function vgWrap(t, max){ const pal = String(t).split(' '); const lin = []; let cur = ''; pal.forEach(p => { if((cur + ' ' + p).trim().length > max){ lin.push(cur.trim()); cur = p; } else cur += ' ' + p; }); if(cur.trim()) lin.push(cur.trim()); return lin; }
  function fxTexto(x, y, texto, color){ S.fx.push({ tipo: 'texto', x, y, texto, color: color || '#fff', vida: 1.1 }); }
  function fxChispas(x, y, color){ for(let i = 0; i < 6; i++) S.fx.push({ tipo: 'chispa', x, y, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 50, color, vida: 0.5 }); }

  function msj(t, seg){ S.msj = t; S.msjT = (seg || 2) * 1000; }
  function respawn(){
    S.jugador.x = j.jugador.x; S.jugador.y = j.jugador.y; S.jugador.hp = S.jugador.hpMax;
    if(top) vgNivelMontar(S.nivel);
    msj('¡Otra vez!', 1.5);
  }
  function danioJugador(n){
    S.vidas -= 1; S.shake = 0.18; vgBeep(120, 0.2, 'sawtooth', 0.05);
    fxChispas(S.jugador.x + 5, S.jugador.y + 5, '#f87171');
    if(S.vidas <= 0){ estado = 'gameover'; vgBeep(80, 0.5, 'sawtooth', 0.06); }
    else respawn();
  }
  function iniciarCombate(en){
    teclas = {};
    const e = { nombre: en.nombre, color: en.color || '#7c3aed', hp: en.hp, hpMax: en.hp, ataque: en.ataque, jefe: !!en.jefe };
    S.combate = { e, opciones: e.jefe ? ['Luchar', 'Huir'] : ['Luchar', 'Capturar', 'Huir'], sel: 0, turnoJugador: true };
    S.sel = 0;
    vgBeep(660, 0.1); setTimeout(() => vgBeep(440, 0.14), 120);
  }
  function victoria(){
    estado = 'victoria'; vgBeep(523, 0.12); setTimeout(() => vgBeep(659, 0.12), 130); setTimeout(() => vgBeep(784, 0.25), 260);
    if(typeof mdvJuegoMultimediaDisparar==='function')setTimeout(()=>mdvJuegoMultimediaDisparar(j,'victoria',lienzo.parentElement).then(()=>mdvJuegoMultimediaDisparar(j,'final',lienzo.parentElement)).then(()=>mdvJuegoMultimediaDisparar(j,'creditos',lienzo.parentElement)).catch(()=>{}),300);
  }

  /* ---------- topdown ---------- */
  function pasoTopdown(dt){
    const spd = j.jugador.velocidad * dt;
    let dx = (teclas.d || teclas.ArrowRight ? 1 : 0) - (teclas.a || teclas.ArrowLeft ? 1 : 0);
    let dy = (teclas.s || teclas.ArrowDown ? 1 : 0) - (teclas.w || teclas.ArrowUp ? 1 : 0);
    if(S.dialogo || S.combate || S.pausa){ dx = 0; dy = 0; }
    if(dx && dy){ dx *= 0.707; dy *= 0.707; }
    if(dx) S.jugador.dir = dx > 0 ? 1 : -1;
    const solidasZ = solidas();
    const nuevo = { x: S.jugador.x + dx * spd, y: S.jugador.y, w: S.jugador.w, h: S.jugador.h };
    if(!solidasZ.some(z => golpea(nuevo, z))) S.jugador.x = Math.max(2, Math.min(j.mundo.ancho - S.jugador.w - 2, nuevo.x));
    const nuevoY = { x: S.jugador.x, y: S.jugador.y + dy * spd, w: S.jugador.w, h: S.jugador.h };
    if(!solidasZ.some(z => golpea(nuevoY, z))) S.jugador.y = Math.max(2, Math.min(j.mundo.alto - S.jugador.h - 2, nuevoY.y));
    const entered=j.mundo.zonas.findIndex(z=>z.evento&&golpea(S.jugador,z));
    if(entered>=0&&S.ultimaZonaEvento!==entered)fxTexto(S.jugador.x,S.jugador.y-4,j.mundo.zonas[entered].evento,'#fff');
    S.ultimaZonaEvento=entered;
    if(dx || dy) S.anim += dt * 8;
    S.moviendose = !!(dx || dy);
    S.cam.x = Math.max(0, Math.min(j.mundo.ancho - W, S.jugador.x - W / 2));
    S.cam.y = Math.max(0, Math.min(j.mundo.alto - H, S.jugador.y - H / 2));
    const cercaNpc = j.npcs.find(n => Math.hypot(n.x - (S.jugador.x + 5), n.y - (S.jugador.y + 5)) < 18);
    S.npcCerca = cercaNpc || null;
    if(cercaNpc && teclas.e && !S.dialogo && !S.combate){
      teclas.e = false;
      const clave = cercaNpc.nombre;
      if(cercaNpc.regalo && !S.entregados[clave]){ S.entregados[clave] = true; S.inv.push(cercaNpc.regalo); fxTexto(S.jugador.x + 5, S.jugador.y - 4, '+' + cercaNpc.regalo, '#e879f9'); vgBeep(880, 0.1); }
      S.dialogo = { quien: cercaNpc.nombre, color: cercaNpc.color, lineas: (cercaNpc.dialogo && cercaNpc.dialogo.length ? cercaNpc.dialogo : ['…']), idx: 0 };
    }
    j.objetos.forEach(o => {
      if(S.recogidos[o.nombre + o.x + '_' + o.y] && o.reaparece){
        o._t = (o._t || 0) + dt; if(o._t > 20){ delete S.recogidos[o.nombre + o.x + '_' + o.y]; o._t = 0; }
      }
      if(!S.recogidos[o.nombre + o.x + '_' + o.y] && golpea(S.jugador, { x: o.x - 3, y: o.y - 3, w: 16, h: 16 })){
        S.recogidos[o.nombre + o.x + '_' + o.y] = true;
        S.inv.push(o.nombre); S.puntos += 5;
        if(o.cura) S.jugador.hp = Math.min(S.jugador.hpMax, S.jugador.hp + o.cura);
        if(j.hambre.activo && /baya|comida|fruta|carne/i.test(o.nombre)) S.hambre = Math.min(100, S.hambre + 25);
        vgBeep(988, 0.07); fxTexto(o.x, o.y - 6, '+' + o.nombre, '#fde047'); fxChispas(o.x, o.y, o.color);
      }
    });
    j.criaturas.forEach(c => {
      if(!c.movil) return;
      const min = c.x - (c.rango || 60) / 2, max = c.x + (c.rango || 60) / 2;
      c._dir = c._dir || (Math.random() < 0.5 ? 1 : -1); c._d = c._d || 0;
      const vel = c.velocidad * dt * (j.dia.activo && esDeNoche() ? 1.6 : 1);
      c._d += c._dir * vel;
      if(c._d > (c.rango || 60) / 2){ c._dir *= -1; c._d = 0; }
      const cx = { x: c.x + c._d, y: c.y, w: 12, h: 12 };
      c._pos = cx;
      if(!S.combate && golpea(S.jugador, cx)) iniciarCombate(c);
    });
    if(!S.combate && (dx || dy)){
      const enHierba = j.mundo.zonas.some(z => z.tipo === 'hierba' && golpea(S.jugador, z));
      if(enHierba){
        j.encuentros.filter(e => e.probabilidad > 0).forEach(e => {
          if(Math.random() < e.probabilidad * dt * 2.2) iniciarCombate(e);
        });
      }
    }
    if(j.hambre.activo && !S.pausa){
      S.hambre = Math.max(0, S.hambre - j.hambre.porSegundo * dt);
      if(S.hambre <= 0){ S._danioH = (S._danioH || 0) + dt; if(S._danioH > 3){ S._danioH = 0; S.jugador.hp -= (j.hambre.danio || 1); vgBeep(200, 0.1); if(S.jugador.hp <= 0) danioJugador(1); } }
    }
    if(j.dia.activo){
      S.diaT += dt;
      const ciclo = Math.floor(S.diaT / j.dia.duracionSegundos) + 1;
      if(ciclo > S.diaNum){ S.diaNum = ciclo; msj('Día ' + S.diaNum, 2); vgBeep(523, 0.15); }
      if(j.meta.tipo === 'sobrevivir' && S.diaNum > (j.meta.dias || 3)) victoria();
    }
    if(j.meta.tipo === 'objeto'){
      const nom = (j.meta.objeto || '').toLowerCase();
      if(nom && S.inv.some(i => i.toLowerCase() === nom)) victoria();
    }
  }
  function esDeNoche(){ const t = S.diaT % j.dia.duracionSegundos; return t > j.dia.duracionSegundos * 0.6; }

  /* ---------- plataformas ---------- */
  function vgNivelMontar(n){
    const nivel = j.niveles[n];
    S.nivelEstado = {
      monedas: nivel.monedas.map(m => ({ ...m, cogida: false })),
      enemigos: nivel.enemigos.map(e => ({ ...e, _d: 0, _dir: 1 })),
      plataformas: nivel.plataformas,
      meta: nivel.meta,
      vy: 0, enSuelo: false,
    };
    S.jugador.x = 20; S.jugador.y = 140; S.jugador.hp = S.jugador.hpMax;
    msj('Nivel ' + (n + 1) + ' de ' + j.niveles.length, 2);
  }
  function pasoPlataformas(dt){
    const N = S.nivelEstado; if(!N) return;
    const spd = j.jugador.velocidad * dt;
    S.jugador.vx = ((teclas.d || teclas.ArrowRight ? 1 : 0) - (teclas.a || teclas.ArrowLeft ? 1 : 0)) * spd;
    const puedeDoble = j.dobleSalto && !N.enSuelo && !N._usadoDoble;
    if((teclas.w || teclas.ArrowUp || teclas[' ']) && (N.enSuelo || puedeDoble) && !S.pausa){
      N.vy = -215; N._usadoDoble = !N.enSuelo;
      if(!N.enSuelo){ N.vy = -180; vgBeep(523, 0.08); fxChispas(S.jugador.x + 5, S.jugador.y + 12, '#8b5cf6'); }
      N.enSuelo = false; vgBeep(392, 0.09); fxChispas(S.jugador.x + 5, S.jugador.y + 12, '#cbd5e1');
    }
    N.vy = Math.min(260, N.vy + 560 * dt);
    const nuevoX = { x: S.jugador.x + S.jugador.vx, y: S.jugador.y, w: 10, h: 12 };
    if(!N.plataformas.some(p => golpea(nuevoX, { x: p[0], y: p[1], w: p[2], h: p[3] }))) S.jugador.x = Math.max(0, Math.min(W - 10, nuevoX.x));
    const nuevoY = { x: S.jugador.x, y: S.jugador.y + N.vy * dt, w: 10, h: 12 };
    N.enSuelo = false;
    for(const p of N.plataformas){
      if(golpea(nuevoY, { x: p[0], y: p[1], w: p[2], h: p[3] })){
        if(N.vy > 0){ S.jugador.y = p[1] - 12; N.vy = 0; N.enSuelo = true; }
        else { S.jugador.y = p[1] + p[3]; N.vy = 0; }
        break;
      }
    }
    if(!N.enSuelo) S.jugador.y += N.vy * dt;
    if(S.jugador.y > H + 30){ danioJugador(1); return; }
    N.enemigos.forEach(e => {
      e._d += e._dir * e.velocidad * dt;
      if(Math.abs(e._d) > e.rango / 2) e._dir *= -1;
      const caja = { x: e.x + e._d - 6, y: e.y - 10, w: 12, h: 10 };
      if(golpea(S.jugador, caja)) danioJugador(1);
    });
    N.monedas.forEach(m => {
      if(!m.cogida && Math.hypot(m.x - (S.jugador.x + 5), m.y - (S.jugador.y + 6)) < 12){ m.cogida = true; S.puntos += 10; vgBeep(988, 0.06); fxTexto(m.x, m.y - 6, '+10', '#facc15'); fxChispas(m.x, m.y, '#facc15'); }
    });
    if(Math.hypot(N.meta.x - (S.jugador.x + 5), N.meta.y - (S.jugador.y + 6)) < 14){
      vgBeep(659, 0.15);
      if(S.nivel + 1 < j.niveles.length){ S.nivel++; vgNivelMontar(S.nivel); }
      else victoria();
    }
  }

  /* ---------- combate por turnos ---------- */
  function pasoCombate(dt){
    const C = S.combate; if(!C) return;
    if(teclas.ArrowDown || teclas.s){ C.sel = (C.sel + 1) % C.opciones.length; teclas.ArrowDown = teclas.s = false; vgBeep(330, 0.04); }
    if(teclas.ArrowUp || teclas.w){ C.sel = (C.sel - 1 + C.opciones.length) % C.opciones.length; teclas.ArrowUp = teclas.w = false; vgBeep(330, 0.04); }
    if(teclas.e || teclas.Enter){
      teclas.e = teclas.Enter = false;
      if(!C.turnoJugador) return;
      const op = C.opciones[C.sel];
      if(op === 'Luchar'){
        const d = Math.max(1, 2 + Math.floor(Math.random() * 3));
        C.e.hp -= d; vgBeep(196, 0.12, 'square');
        C.aviso = 'Golpeas a ' + C.e.nombre + ' (−' + d + ')';
        fxChispas(0, 0, C.e.color);
      } else if(op === 'Capturar'){
        if(S.bolas <= 0){ C.aviso = 'No te quedan bolas'; }
        else {
          S.bolas--;
          const prob = 0.85 - (C.e.hp / C.e.hpMax) * 0.55;
          if(Math.random() < prob){ S.inv.push(C.e.nombre); C.aviso = null; S.combate = null; msj('¡Capturaste a ' + C.e.nombre + '!', 2.5); vgBeep(880, 0.1); setTimeout(() => vgBeep(1175, 0.15), 130); S.puntos += 25; return; }
          C.aviso = '¡Se escapó de la bola!';
          vgBeep(233, 0.1);
        }
      } else {
        if(Math.random() < 0.6){ C.aviso = null; S.combate = null; msj('Escapaste', 1.5); return; }
        C.aviso = 'No pudiste huir';
      }
      C.turnoJugador = false;
      setTimeout(() => {
        if(!S.combate) return;
        if(C.e.hp <= 0){ const jefe = C.e.jefe; S.combate = null; S.puntos += jefe ? 100 : 15; msj('¡' + C.e.nombre + ' derrotado!', 2.5); vgBeep(784, 0.2); if(jefe && j.meta.tipo === 'jefe') victoria(); return; }
        const d = Math.max(1, C.e.ataque - Math.floor(Math.random() * 2));
        S.jugador.hp -= d; S.shake = 0.15; vgBeep(147, 0.14, 'sawtooth');
        C.aviso = C.e.nombre + ' te golpea (−' + d + ')';
        if(S.jugador.hp <= 0){ S.combate = null; danioJugador(1); return; }
        C.turnoJugador = true;
      }, 650);
    }
  }

  /* ---------- dibujo ---------- */
  function barra(x, y, w, h, pct, cAlto, cBajo){
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; redondeo(x - 1, y - 1, w + 2, h + 2, 2); ctx.fill();
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, cAlto); g.addColorStop(1, cBajo);
    ctx.fillStyle = g;
    if(pct > 0){ redondeo(x, y, Math.max(2, w * Math.min(1, pct)), h, 1.5); ctx.fill(); }
  }
  function dibujar(){
    ctx.save();
    if(S.shake > 0){ S.shake -= 1 / 60; ctx.translate((Math.random() * 4 - 2) | 0, (Math.random() * 4 - 2) | 0); }
    const fond = top ? j.niveles[S.nivel].fondo : j.mundo.fondo;
    const gFondo = ctx.createLinearGradient(0, 0, 0, H);
    gFondo.addColorStop(0, vgTono(fond, -0.12)); gFondo.addColorStop(1, vgTono(fond, 0.06));
    ctx.fillStyle = gFondo; ctx.fillRect(-4, -4, W + 8, H + 8);
    if(!top && j.mundo.fondoImagen?.imagen?.startsWith('data:image/jpeg;base64,')){
      const fondo=vgImg(j.mundo.fondoImagen.imagen);
      if(fondo?.naturalWidth){const escala=Math.max(W/fondo.width,H/fondo.height);ctx.drawImage(fondo,(W-fondo.width*escala)/2,(H-fondo.height*escala)/2,fondo.width*escala,fondo.height*escala)}
    }
    if(top){
      const N = S.nivelEstado;
      N.plataformas.forEach(p => {
        const g = ctx.createLinearGradient(0, p[1], 0, p[1] + p[3]);
        g.addColorStop(0, vgTono('#475569', 0.25)); g.addColorStop(1, vgTono('#334155', -0.1));
        ctx.fillStyle = g; ctx.fillRect(p[0], p[1], p[2], p[3]);
        ctx.fillStyle = '#4ade80'; ctx.fillRect(p[0], p[1], p[2], 2);
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(p[0], p[1] + 2, p[2], 1);
      });
      N.monedas.forEach(m => {
        if(m.cogida) return;
        const esc = Math.abs(Math.cos(tGlobal * 4 + m.x));
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.ellipse(m.x, m.y, 3.2 * Math.max(0.25, esc), 3.2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(m.x - 1 * esc, m.y - 1, 1, 0, 7); ctx.fill();
      });
      N.enemigos.forEach(e => sprite(e.x + e._d - 6, e.y - 10, 12, 10, e.color, e._dir, { bob: true, seed: e.x, cola: true }));
      ctx.fillStyle = '#6b4226'; ctx.fillRect(N.meta.x - 1.5, N.meta.y - 14, 3, 14);
      const onda = Math.sin(tGlobal * 6) * 1.5;
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.moveTo(N.meta.x + 1.5, N.meta.y - 14); ctx.lineTo(N.meta.x + 11 + onda, N.meta.y - 11); ctx.lineTo(N.meta.x + 1.5, N.meta.y - 7); ctx.closePath(); ctx.fill();
      dibujaHeroe(S.jugador.x, S.jugador.y, 10, 12, S.jugador.vx < -1 ? -1 : S.jugador.vx > 1 ? 1 : S.jugador.dir, N.enSuelo && Math.abs(S.jugador.vx) > 1);
    } else {
      ctx.save(); ctx.translate(-Math.round(S.cam.x), -Math.round(S.cam.y));
      j.mundo.zonas.forEach(z => {
        if(z.textura){const im=vgImg(z.textura);if(im?.naturalWidth){ctx.fillStyle=ctx.createPattern(im,'repeat');ctx.fillRect(z.x,z.y,z.w,z.h);return;}}
        if((z.tipo === 'muro') && z.w <= 22 && z.h <= 22){ arbol(z.x - 2, z.y - 6, z.w + 4, z.h + 8, z.color || '#166534'); return; }
        ctx.fillStyle = vgPatron(z.tipo, zonaColor(z));
        ctx.fillRect(z.x, z.y, z.w, z.h);
        if(z.tipo === 'agua'){
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          for(let i = 0; i < z.w; i += 16) ctx.fillRect(z.x + ((i + tGlobal * 14) % Math.max(1, z.w)), z.y + (z.h * 0.3), 7, 1.5);
        }
        if(z.tipo === 'hierba'){
          ctx.fillStyle = vgTono(zonaColor(z), 0.3);
          for(let i = 6; i < z.w; i += 22) for(let k = 8; k < z.h; k += 20) ctx.fillRect(z.x + i, z.y + k, 1, 3);
        }
      });
      j.objetos.forEach(o => {
        if(!S.recogidos[o.nombre + o.x + '_' + o.y]){
          const fl = Math.sin(tGlobal * 3 + o.x) * 1.2;
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.beginPath(); ctx.ellipse(o.x, o.y + 5, 4, 1.6, 0, 0, 7); ctx.fill();
          const g = ctx.createRadialGradient(o.x - 1, o.y + fl - 1, 0.5, o.x, o.y + fl, 5);
          g.addColorStop(0, vgTono(o.color, 0.5)); g.addColorStop(1, o.color);
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(o.x, o.y + fl, 4.2, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(o.x - 1.5, o.y + fl - 2.5, 1.6, 1.6);
        }
      });
      j.npcs.forEach(n => sprite(n.x - 6, n.y - 10, 12, 14, n.color, 1, { bob: true, seed: n.x }));
      j.criaturas.forEach(c => {
        const pos = c._pos || { x: c.x, y: c.y };
        sprite(pos.x, pos.y, c.jefe ? 17 : 12, c.jefe ? 17 : 12, c.color, c._dir || 1, { bob: true, seed: c.x, cola: true });
        if(c.jefe){
          const fl = Math.sin(tGlobal * 4) * 1;
          ctx.fillStyle = '#facc15';
          ctx.fillRect(pos.x + 3, pos.y - 5 + fl, 10, 3);
          ctx.fillRect(pos.x + 3, pos.y - 7 + fl, 1.6, 2); ctx.fillRect(pos.x + 7, pos.y - 7.5 + fl, 1.6, 2.5); ctx.fillRect(pos.x + 11, pos.y - 7 + fl, 1.6, 2);
        }
      });
      dibujaHeroe(S.jugador.x, S.jugador.y, 10, 10, S.jugador.dir, S.moviendose);
      if(S.npcCerca && !S.dialogo){
        ctx.fillStyle = '#fff'; ctx.font = 'bold 8px monospace';
        const fl = Math.sin(tGlobal * 5) * 1.5;
        ctx.fillText('E', S.npcCerca.x - 2, S.npcCerca.y - 16 + fl);
      }
      ctx.restore();
      if(j.dia.activo){
        const t = S.diaT % j.dia.duracionSegundos, frac = t / j.dia.duracionSegundos;
        if(frac > 0.45 && frac <= 0.6){
          const a = (frac - 0.45) / 0.15;
          ctx.fillStyle = 'rgba(240,120,40,' + (a * 0.16).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
        } else if(frac > 0.6){
          const a = Math.min(1, (frac - 0.6) / 0.25);
          ctx.fillStyle = 'rgba(9,14,40,' + (0.12 + a * 0.33).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          estrellas.forEach((e2, i2) => { const ex = (e2.x + tGlobal * e2.v) % W; if((i2 % 3) !== 0) ctx.fillRect(ex, e2.y, e2.r, e2.r); });
        }
      }
    }
    /* partículas */
    for(let i = S.fx.length - 1; i >= 0; i--){
      const p = S.fx[i];
      p.vida -= 1 / 60;
      if(p.vida <= 0){ S.fx.splice(i, 1); continue; }
      if(p.tipo === 'texto'){
        ctx.globalAlpha = Math.min(1, p.vida);
        ctx.fillStyle = p.color; ctx.font = 'bold 7px monospace';
        ctx.fillText(p.texto, p.x, p.y - (1.1 - p.vida) * 14);
        ctx.globalAlpha = 1;
      } else {
        p.x += p.vx / 60; p.y += p.vy / 60; p.vy += 140 / 60;
        ctx.globalAlpha = Math.min(1, p.vida * 2);
        ctx.fillStyle = p.color; ctx.fillRect(p.x, p.y, 1.6, 1.6);
        ctx.globalAlpha = 1;
      }
    }
    /* HUD */
    ctx.font = '7px monospace';
    ctx.fillStyle = 'rgba(4,8,18,0.62)'; redondeo(3, 3, W - 6, 15, 4); ctx.fill();
    barra(7, 7, 34, 3.4, S.jugador.hp / S.jugador.hpMax, '#f87171', '#dc2626');
    if(j.hambre.activo) barra(7, 12, 34, 3.4, S.hambre / 100, '#fbbf24', '#d97706');
    ctx.fillStyle = '#e2e8f0';
    const hud = '♥' + S.vidas + ' ⭑' + S.puntos + (top ? '' : '  ◉' + S.bolas + (j.dia.activo ? '  ☼d' + S.diaNum : '') + (S.inv.length ? '  ▤' + S.inv.length : ''));
    ctx.fillText(hud, 46, 11);
    /* msj */
    if(S.msj && S.msjT > 0){
      ctx.font = 'bold 7.5px monospace';
      const wtx = ctx.measureText(S.msj).width + 14;
      ctx.fillStyle = 'rgba(4,8,18,0.78)'; redondeo(W / 2 - wtx / 2, 22, wtx, 14, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(139,92,246,0.6)'; ctx.lineWidth = 1; redondeo(W / 2 - wtx / 2, 22, wtx, 14, 5); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillText(S.msj, W / 2 - ctx.measureText(S.msj).width / 2, 32);
    }
    /* diálogo con retrato */
    if(S.dialogo){
      const d = S.dialogo, lin = vgWrap(d.lineas[d.idx] || '', Math.floor(W / 6));
      const bx = 6, by = H - 50, bw = W - 12, bh = 44;
      ctx.fillStyle = 'rgba(6,10,22,0.93)'; redondeo(bx, by, bw, bh, 6); ctx.fill();
      const gB = ctx.createLinearGradient(0, by, 0, by + bh);
      gB.addColorStop(0, 'rgba(139,92,246,0.55)'); gB.addColorStop(1, 'rgba(139,92,246,0.15)');
      ctx.strokeStyle = gB; ctx.lineWidth = 1.4; redondeo(bx, by, bw, bh, 6); ctx.stroke();
      ctx.fillStyle = d.color || '#8b5cf6';
      redondeo(bx + 6, by + 8, 24, 26, 4); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(bx + 11, by + 15, 4, 4); ctx.fillRect(bx + 19, by + 15, 4, 4);
      ctx.fillStyle = '#0b0f19'; ctx.fillRect(bx + 12.5, by + 16.5, 2, 2); ctx.fillRect(bx + 20.5, by + 16.5, 2, 2);
      ctx.fillStyle = '#c4b5fd'; ctx.fillText(d.quien, bx + 36, by + 14);
      ctx.fillStyle = '#f1f5f9'; lin.slice(0, 3).forEach((l, i) => ctx.fillText(l, bx + 36, by + 24 + i * 8));
      if(Math.sin(tGlobal * 6) > 0){ ctx.fillStyle = '#94a3b8'; ctx.fillText('E ▸ ' + (d.idx + 1) + '/' + d.lineas.length, bx + bw - 52, by + bh - 5); }
    }
    /* combate con retrato y degradados */
    if(S.combate){
      const C = S.combate, bx = W / 2 - 92, by = 22, bw = 184, bh = 96;
      ctx.fillStyle = 'rgba(4,7,16,0.95)'; redondeo(bx, by, bw, bh, 7); ctx.fill();
      const gC = ctx.createLinearGradient(bx, by, bx, by + bh);
      gC.addColorStop(0, 'rgba(244,63,94,0.5)'); gC.addColorStop(1, 'rgba(244,63,94,0.1)');
      ctx.strokeStyle = gC; ctx.lineWidth = 1.6; redondeo(bx, by, bw, bh, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(244,63,94,0.08)'; redondeo(bx + 4, by + 4, bw - 8, bh - 8, 5); ctx.fill();
      sprite(bx + 14, by + 14 + Math.sin(tGlobal * 3) * 1.5, 26, 26, C.e.color, 1, { cola: true });
      ctx.fillStyle = '#fca5a5'; ctx.fillText(C.e.nombre + (C.e.jefe ? ' ♛' : ''), bx + 48, by + 16);
      barra(bx + 48, by + 20, 78, 4.4, C.e.hp / C.e.hpMax, '#fb7185', '#be123c');
      ctx.fillStyle = '#e2e8f0'; ctx.fillText('Tú: ♥' + Math.max(0, S.jugador.hp) + '/' + S.jugador.hpMax + '  ◉' + S.bolas, bx + 48, by + 33);
      C.opciones.forEach((op, i) => {
        const sel = i === C.sel;
        if(sel){ ctx.fillStyle = 'rgba(244,63,94,0.25)'; redondeo(bx + 8, by + 38 + i * 12, bw - 16, 11, 4); ctx.fill(); }
        ctx.fillStyle = sel ? '#f43f5e' : '#64748b';
        ctx.beginPath(); ctx.moveTo(bx + 12, by + 41 + i * 12); ctx.lineTo(bx + 17, by + 44.5 + i * 12); ctx.lineTo(bx + 12, by + 48 + i * 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = sel ? '#fff' : '#94a3b8'; ctx.fillText(op, bx + 22, by + 46 + i * 12);
      });
      if(C.aviso){ ctx.fillStyle = '#fbbf24'; ctx.fillText(C.aviso, bx + 10, by + bh - 5); }
      if(!C.turnoJugador){ ctx.fillStyle = '#94a3b8'; ctx.fillText('…', bx + bw - 16, by + 12); }
    }
    /* menús */
    if(estado !== 'juego'){
      const gM = ctx.createLinearGradient(0, 0, 0, H);
      gM.addColorStop(0, 'rgba(2,6,16,0.92)'); gM.addColorStop(1, 'rgba(30,20,60,0.86)');
      ctx.fillStyle = gM; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      estrellas.forEach(e2 => { const ex = (e2.x + tGlobal * e2.v) % W; ctx.fillRect(ex, e2.y, e2.r, e2.r); });
      ctx.textAlign = 'center';
      const gT = ctx.createLinearGradient(0, H / 2 - 34, 0, H / 2 - 16);
      const titulo = estado === 'victoria' ? '¡VICTORIA!' : estado === 'gameover' ? 'GAME OVER' : j.nombre;
      gT.addColorStop(0, estado === 'gameover' ? '#f87171' : '#c4b5fd');
      gT.addColorStop(1, estado === 'gameover' ? '#b91c1c' : '#8b5cf6');
      ctx.fillStyle = gT; ctx.font = 'bold 15px monospace';
      ctx.fillText(titulo, W / 2 + 1, H / 2 - 21);
      ctx.font = '8px monospace'; ctx.fillStyle = '#cbd5e1';
      const linea = estado === 'victoria' ? (j.meta.texto || 'Completado') + ' · puntos: ' + S.puntos : estado === 'gameover' ? 'Puntos: ' + S.puntos + ' · pulsa E para reintentar' : (j.meta.texto || '') + ' · pulsa E para jugar';
      vgWrap(linea, 42).slice(0, 3).forEach((l, i) => ctx.fillText(l, W / 2, H / 2 - 4 + i * 10));
      if(estado === 'inicio'){ ctx.fillStyle = '#64748b'; ctx.fillText('WASD/flechas mover · E hablar · Esc pausa', W / 2, H / 2 + 30); }
      ctx.textAlign = 'left';
    }
    if(S.pausa){
      ctx.fillStyle = 'rgba(2,6,16,0.72)'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = 'bold 13px monospace';
      ctx.fillText('PAUSA', W / 2, H / 2); ctx.font = '8px monospace'; ctx.fillStyle = '#94a3b8';
      ctx.fillText('Esc o E para continuar', W / 2, H / 2 + 12); ctx.textAlign = 'left';
    }
    ctx.restore();
  }

  /* ---------- bucle ---------- */
  function paso(t){
    rafId = requestAnimationFrame(paso);
    const seccion = lienzo.closest('.mdv-win') || document.getElementById('sec-forjas');
    if(seccion && seccion.hidden){ vgParar(); return; }
    const dt = Math.min(0.05, (t - tPrev) / 1000 || 0); tPrev = t; tGlobal += dt;
    if(S.msjT > 0){ S.msjT -= dt * 1000; if(S.msjT <= 0) S.msj = null; }
    if(estado === 'inicio' || estado === 'gameover' || estado === 'victoria'){
      if(teclas.e || teclas.Enter){
        teclas.e = teclas.Enter = false;
        if(estado === 'gameover' || estado === 'victoria'){ S.vidas = j.jugador.vidas; S.puntos = 0; S.inv = []; S.hambre = 100; S.diaT = 0; S.diaNum = 1; S.combate = null; S.dialogo = null; S.recogidos = {}; S.entregados = {}; S.nivel = 0; S.fx = []; }
        if(top) vgNivelMontar(S.nivel); else { S.jugador.x = j.jugador.x; S.jugador.y = j.jugador.y; S.jugador.hp = S.jugador.hpMax; }
        estado = 'juego'; vgBeep(523, 0.1);
      }
    } else if(teclas.Escape){
      S.pausa = !S.pausa; teclas.Escape = false; vgBeep(262, 0.06);
      if(S.pausa) msj('G guardar partida · C cargar', 3);
    } else if(!S.pausa){
      if(teclas.g){
        teclas.g = false;
        try{
          const lista = JSON.parse(localStorage.getItem('mdv_partidas_v1') || '{}');
          lista[j.nombre + '_' + (j.plantilla || '')] = JSON.parse(JSON.stringify({ S, nivel: S.nivel, fecha: new Date().toLocaleString() }));
          localStorage.setItem('mdv_partidas_v1', JSON.stringify(lista));
          msj('💾 Partida guardada', 1.5); vgBeep(784, 0.12);
        }catch(_){}
      }
      if(teclas.c){
        teclas.c = false;
        try{
          const lista = JSON.parse(localStorage.getItem('mdv_partidas_v1') || '{}');
          const guardada = lista[j.nombre + '_' + (j.plantilla || '')];
          if(guardada && guardada.S){
            Object.assign(S, guardada.S);
            if(top && S.nivelEstado === null) vgNivelMontar(S.nivel);
            msj('📥 Partida cargada', 1.5); vgBeep(659, 0.12);
          } else msj('No hay partida guardada de «' + j.nombre + '»', 2);
        }catch(_){}
      }
    } else if(S.pausa){
      /* en pausa: G guarda y C carga la partida */
      if(teclas.g){
        teclas.g = false;
        try{
          const lista = JSON.parse(localStorage.getItem('mdv_partidas_v1') || '{}');
          lista[j.nombre + '_' + (j.plantilla || '')] = JSON.parse(JSON.stringify({ S, nivel: S.nivel, fecha: new Date().toLocaleString() }));
          localStorage.setItem('mdv_partidas_v1', JSON.stringify(lista));
          msj('💾 Partida guardada', 1.5); vgBeep(784, 0.12);
        }catch(_){}
      }
      if(teclas.c){
        teclas.c = false;
        try{
          const lista = JSON.parse(localStorage.getItem('mdv_partidas_v1') || '{}');
          const guardada = lista[j.nombre + '_' + (j.plantilla || '')];
          if(guardada && guardada.S){
            Object.assign(S, guardada.S);
            if(top && S.nivelEstado === null) vgNivelMontar(S.nivel);
            msj('📥 Partida cargada', 1.5); vgBeep(659, 0.12);
          } else msj('No hay partida guardada de «' + j.nombre + '»', 2);
        }catch(_){}
      }
    } else if(!S.pausa){
      if(estado === 'juego'){ if(top) pasoPlataformas(dt); else pasoTopdown(dt); if(S.combate) pasoCombate(dt); }
      if(S.dialogo && teclas.e){
        teclas.e = false;
        S.dialogo.idx++;
        if(S.dialogo.idx >= S.dialogo.lineas.length) S.dialogo = null;
        vgBeep(440, 0.03);
      }
    }
    dibujar();
  }
  function teclaDown(e){
    if(e.key === 'Escape'){ teclas.Escape = true; }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    teclas[k] = true;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key) && vgRun && vgRun.lienzo === lienzo) e.preventDefault();
  }
  function teclaUp(e){ const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; teclas[k] = false; }
  return {
    iniciar(){
      window.addEventListener('keydown', teclaDown);
      window.addEventListener('keyup', teclaUp);
      try{ lienzo.focus(); }catch(_){}
      tPrev = performance.now();
      rafId = requestAnimationFrame(paso);
    },
    parar(){
      if(rafId) cancelAnimationFrame(rafId);
      rafId = null;
      window.removeEventListener('keydown', teclaDown);
      window.removeEventListener('keyup', teclaUp);
    },
    lienzo, _S: S, _j: j, _estado: () => estado,
  };
}
const vgMotorBase = vgMotor;
let vgCargaRelease=null;
function vgParar(){ if(vgRun){ try{ vgRun.parar(); }catch(_){} vgRun = null; } if(vgCargaRelease){try{vgCargaRelease()}catch(_){}vgCargaRelease=null} }

/* ---------- UI de la forja de videojuegos ---------- */
const sceneEl=id=>document.getElementById(id);
async function vgExportarGodot(btn){
  btn.disabled=true;
  try{
    const juego=vgValidar(JSON.parse(sceneEl('vgJson').value));
    if(!juego.mundo)throw Error('Abre un escenario RPG o de supervivencia.');
    const zip=new JSZip(), recursos=new Map();
    const paleta={muro:'#756e64',agua:'#3487bd',hierba:'#538844',camino:'#a88b54',arbusto:'#316844'};
    const zonas=juego.mundo.zonas.map(z=>{
      const color=z.color||paleta[z.tipo], material=z.tipo+':'+color;
      const zona={x:z.x,y:z.y,w:z.w,h:z.h,color,material};
      if(z.textura){
        if(!recursos.has(z.textura)){
          const ruta='texturas/baldosa-'+(recursos.size+1)+'.png';
          zip.file(ruta,z.textura.split(',')[1],{base64:true});recursos.set(z.textura,ruta);
        }
        zona.png='res://'+recursos.get(z.textura);zona.material+=':'+recursos.get(z.textura);
      }
      return zona;
    });
    const m=juego.mundo;
    zip.file('mapa.json',JSON.stringify({ancho:m.ancho,alto:m.alto,fondo:m.fondo,inicio:{x:juego.jugador.x,y:juego.jugador.y},zonas}));
    zip.file('juego-mdv.json',JSON.stringify(juego,null,2));
    zip.file("project.godot","config_version=5\n[application]\nconfig/name=\"Mar de Vidrio - Taller de bloques\"\nrun/main_scene=\"res://Mundo.tscn\"\n[display]\nwindow/size/viewport_width=800\nwindow/size/viewport_height=500\n[rendering]\nrenderer/rendering_method=\"gl_compatibility\"\ntextures/default_filters/use_nearest_mipmap_filter=false\n");
    zip.file("Mundo.tscn","[gd_scene load_steps=2 format=3]\n\n[ext_resource type=\"Script\" path=\"res://Mundo.gd\" id=\"1\"]\n\n[node name=\"Mundo\" type=\"Node2D\"]\ntexture_filter = 1\nscript = ExtResource(\"1\")\n");
    zip.file("Mundo.gd","extends Node2D\n\nconst CELL = 10\nvar blocks: Dictionary = {}\nvar stock: Dictionary = {}\nvar colors: Dictionary = {}\nvar textures: Dictionary = {}\nvar selected := \"muro\"\nvar player := Vector2i.ZERO\nvar bounds := Vector2i(40, 24)\nvar background := Color(\"#376641\")\nvar zoom_factor := 1.0\nvar offset := Vector2.ZERO\n\nfunc _ready():\n\tvar world = JSON.parse_string(FileAccess.get_file_as_string(\"res://mapa.json\"))\n\tbackground = Color(world.fondo)\n\tbounds = Vector2i(ceili(float(world.ancho)/CELL), ceili(float(world.alto)/CELL))\n\tfor zone in world.zonas:\n\t\tvar material_id: String = zone.material\n\t\tcolors[material_id] = Color(zone.color)\n\t\tif zone.has(\"png\"):\n\t\t\ttextures[material_id] = load(zone.png)\n\t\tfor y in range(maxi(0, floori(float(zone.y)/CELL)), mini(bounds.y, ceili(float(zone.y+zone.h)/CELL))):\n\t\t\tfor x in range(maxi(0, floori(float(zone.x)/CELL)), mini(bounds.x, ceili(float(zone.x+zone.w)/CELL))):\n\t\t\t\tblocks[Vector2i(x,y)] = material_id\n\tplayer = Vector2i(int(world.inicio.x/CELL), int(world.inicio.y/CELL)).clamp(Vector2i.ZERO,bounds-Vector2i.ONE)\n\tblocks.erase(player)\n\tget_viewport().size_changed.connect(refresh)\n\trefresh()\n\nfunc refresh():\n\tvar size = get_viewport_rect().size\n\tzoom_factor = minf(size.x/(bounds.x*CELL), (size.y-50)/(bounds.y*CELL))\n\toffset = Vector2((size.x-bounds.x*CELL*zoom_factor)/2, 46)\n\tqueue_redraw()\n\nfunc interact(cell: Vector2i, mine: bool):\n\tif cell.x<0 or cell.y<0 or cell.x>=bounds.x or cell.y>=bounds.y or cell==player or cell.distance_squared_to(player)>9:\n\t\treturn\n\tif mine and blocks.has(cell):\n\t\tselected = blocks[cell]\n\t\tstock[selected] = stock.get(selected,0)+1\n\t\tblocks.erase(cell)\n\telif not mine and not blocks.has(cell) and stock.get(selected,0)>0:\n\t\tblocks[cell] = selected\n\t\tstock[selected] -= 1\n\tqueue_redraw()\n\nfunc _unhandled_input(event):\n\tif event is InputEventMouseButton and event.pressed:\n\t\tvar cell = Vector2i(((event.position-offset)/(CELL*zoom_factor)).floor())\n\t\tif event.button_index in [MOUSE_BUTTON_LEFT,MOUSE_BUTTON_RIGHT]:\n\t\t\tinteract(cell,event.button_index==MOUSE_BUTTON_LEFT)\n\tif event is InputEventKey and event.pressed:\n\t\tvar steps = {KEY_LEFT:Vector2i.LEFT, KEY_RIGHT:Vector2i.RIGHT, KEY_UP:Vector2i.UP, KEY_DOWN:Vector2i.DOWN}\n\t\tif event.keycode==KEY_TAB and not stock.is_empty():\n\t\t\tvar keys = stock.keys()\n\t\t\tselected = keys[(keys.find(selected)+1)%keys.size()]\n\t\tif steps.has(event.keycode):\n\t\t\tvar dest: Vector2i = player+steps[event.keycode]\n\t\t\tif dest==dest.clamp(Vector2i.ZERO,bounds-Vector2i.ONE) and not str(blocks.get(dest,\"\")).get_slice(\":\",0) in [\"agua\",\"muro\"]:\n\t\t\t\tplayer=dest\n\t\tqueue_redraw()\n\nfunc _draw():\n\tdraw_string(ThemeDB.fallback_font,Vector2(6,17),\"Flechas: mover   Clic: extraer   Derecho: colocar   Tab: material\")\n\tdraw_string(ThemeDB.fallback_font,Vector2(6,37),\"Inventario: \"+str(stock)+\"   Selecci\u00f3n: \"+selected)\n\tdraw_set_transform(offset,0,Vector2.ONE*zoom_factor)\n\tdraw_rect(Rect2(Vector2.ZERO,Vector2(bounds)*CELL),background)\n\tfor cell in blocks:\n\t\tvar rect = Rect2(Vector2(cell)*CELL,Vector2.ONE*CELL)\n\t\tvar mat = blocks[cell]\n\t\tif textures.get(mat):\n\t\t\tdraw_texture_rect(textures[mat],rect,false)\n\t\telse:\n\t\t\tdraw_rect(rect,colors[mat])\n\tdraw_circle(Vector2(player)*CELL+Vector2.ONE*5,4,Color.GOLD)\n");
    const blob=await zip.generateAsync({type:'blob',compression:'STORE'});
    downloadBlob(blob,(nfSlug(juego.nombre)||'mundo')+'-godot.zip');
    vgStat('Proyecto exportado. En Godot 4 elige Importar y selecciona el ZIP.');
  }catch(e){vgStat(e.message,'err')}finally{btn.disabled=false}
}
function sceneProjection(m,c){
  const span=m.ancho+m.alto;
  const s=Math.min((c.width-12)/span,(c.height-12)/(span/2+64));
  const ox=(c.width-span*s)/2+m.alto*s,oy=(c.height-(span/2+64)*s)/2+64*s;
  return {point:(x,y,h=0)=>[ox+(x-y)*s,oy+((x+y)/2-h)*s],
    ground:(u,v)=>[(v-oy+(u-ox)/2)/s,(v-oy-(u-ox)/2)/s]};
}
function sceneDrawIso(g,c,m,idx,palette){
  const p=sceneProjection(m,c).point;
  function face(points,color,outline){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    g.fillStyle=color;g.fill();if(outline){g.strokeStyle='#fff';g.stroke()}
  }
  g.fillStyle='#182129';g.fillRect(0,0,c.width,c.height);
  face([p(0,0),p(m.ancho,0),p(m.ancho,m.alto),p(0,m.alto)],m.fondo);
  const blocks=m.zonas.map((z,i)=>({z,i,depth:z.x+z.w+z.y+z.h}));
  const player=vgJuego.jugador;
  blocks.push({player,depth:player.x+player.y});
  blocks.sort((a,b)=>a.depth-b.depth);
  for(const item of blocks){
    if(item.player){const [u,v]=p(player.x,player.y);g.fillStyle='#ffd257';g.fillRect(u-2,v-5,4,5);continue}
    const {z,i}=item,h=z.altura||0,x=z.x,y=z.y,r=x+z.w,b=y+z.h;
    if(h){face([p(r,y,h),p(r,b,h),p(r,b),p(r,y)],'#34454e');face([p(x,b,h),p(r,b,h),p(r,b),p(x,b)],'#52656b')}
    face([p(x,y,h),p(r,y,h),p(r,b,h),p(x,b,h)],z.color||palette[z.tipo],i===idx);
  }
}

function vgFondosCommons(datos){
  return Object.values(datos.query?.pages||{}).sort((a,b)=>a.index-b.index).flatMap(p=>{
    const i=p.imageinfo?.[0],m=i?.extmetadata;
    const licencia=m?.LicenseShortName?.value||'';
    if(!/^(?:CC0(?: 1\.0)?|Public domain|CC BY(?:-SA)? [\d.]+)$/i.test(licencia) ||
       !/^image\/(jpeg|png|webp)$/.test(i?.mime)||!/^https:\/\/upload\.wikimedia\.org\//.test(i.thumburl||''))return [];
    return [{titulo:p.title.replace(/^File:/,''),autor:(m.Artist?.value||'').replace(/<[^>]*>/g,'').trim(),
      licencia,fuente:i.descriptionurl,url:i.thumburl}];
  }).slice(0,3);
}
async function vgBuscarFondo(){
  const btn=sceneEl('buscarFondo'),estado=sceneEl('estadoFondo'),visor=sceneEl('vistaFondos');
  const pedido=sceneEl('pedidoFondo').value.trim(),editor=sceneEl('vgJson'),antes=editor.value;
  if(!pedido||!vgJuego?.mundo){estado.textContent='Abre un escenario y describe el fondo.';return}
  btn.disabled=true;visor.replaceChildren();
  try{
    await ensureNet('búsqueda de fondos en Wikimedia Commons');
    const params=new URLSearchParams({action:'query',format:'json',origin:'*',generator:'search',gsrnamespace:'6',gsrsearch:pedido,gsrlimit:'16',prop:'imageinfo',iiprop:'url|mime|extmetadata',iiurlwidth:'960'});
    estado.textContent='Buscando imágenes con licencia identificada…';
    const resp=await fetch('https://commons.wikimedia.org/w/api.php?'+params,{credentials:'omit',signal:AbortSignal.timeout(25000)});
    if(!resp.ok)throw Error('Commons respondió HTTP '+resp.status);
    const datos=await resp.json();if(datos.error)throw Error(datos.error.info);
    const lista=vgFondosCommons(datos),fotos=[];
    for(const item of lista){
      if(webMode==='off')throw Error('Internet desactivado.');
      try{
        const r=await fetch(item.url,{credentials:'omit',signal:AbortSignal.timeout(15000)});
        if(!r.ok)continue;
        const blob=await r.blob();if(blob.size>6000000)continue;
        const bitmap=await createImageBitmap(blob);
        let imagen;
        try{
          const c=document.createElement('canvas'),s=Math.min(1,960/Math.max(bitmap.width,bitmap.height));
          c.width=Math.max(1,Math.round(bitmap.width*s));c.height=Math.max(1,Math.round(bitmap.height*s));
          c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);imagen=c.toDataURL('image/jpeg',.82);
        }finally{bitmap.close()}
        fotos.push({...item,imagen});
      }catch(e){if(webMode==='off')throw e}
    }
    if(!fotos.length)throw Error('No se obtuvo ningún fondo utilizable. Prueba términos más breves o en inglés.');
    let esperado=antes;
    function aplicar(f){
      if(editor.value!==esperado){estado.textContent='El proyecto ha cambiado. Repite la búsqueda para aplicarla al escenario actual.';return}
      const juego=vgValidar(JSON.parse(editor.value));juego.mundo.fondoImagen=f;
      const jugando=!!vgRun;vgJuego=juego;vgLlenarEditor();esperado=editor.value;if(jugando)vgJugar();
      estado.textContent='Fondo aplicado: '+f.titulo+' · '+f.autor+' · '+f.licencia+'. Guarda el proyecto para conservarlo.';
    }
    fotos.forEach(f=>{const b=document.createElement('button'),im=document.createElement('img');im.src=f.imagen;im.alt='';im.width=112;b.append(im,document.createTextNode(f.titulo));b.onclick=()=>aplicar(f);visor.append(b)});
    estado.textContent='Elige un fondo.';
    if(sceneEl('autoFondo').checked){
      let indice=0;
      if(fotos.length>1 && forjaModeloActual()){
        estado.textContent='El modelo elige según los títulos…';
        const r=await vgIA('Selecciona el título que mejor corresponde al pedido. Devuelve solo {"indice":0} con el índice elegido. Pedido: '+pedido+'\nCandidatos: '+JSON.stringify(fotos.map(f=>f.titulo)));
        if(!Number.isInteger(r.indice)||!fotos[r.indice])throw Error('Elige una de las imágenes mostradas.');
        indice=r.indice;
      }
      aplicar(fotos[indice]);
    }
  }catch(e){estado.textContent=e.message}finally{btn.disabled=false}
}

function sceneRefresh(){
  const m=vgJuego?.mundo, panel=sceneEl('sceneEditor');
  panel.hidden=!m;if(!m){sceneEl('vgLienzo').style.transform='';return;}
  const fondo=m.fondoImagen,preview=sceneEl('previewFondo');preview.hidden=!fondo?.imagen?.startsWith('data:image/jpeg;base64,');
  if(!preview.hidden){if(preview.getAttribute('src')!==fondo.imagen)preview.src=fondo.imagen;preview.title=[fondo.titulo,fondo.autor,fondo.licencia,fondo.fuente].join(' · ')}else preview.removeAttribute('src');
  const sel=sceneEl('sceneZone'),idx=Math.min(+sel.value||0,m.zonas.length-1);
  sel.replaceChildren(...m.zonas.map((z,i)=>new Option((i+1)+' · '+z.tipo,i)));sel.value=String(idx);
  const z=m.zonas[idx];sceneEl('sceneEvent').value=z?.evento||'';
  for(const [id,val] of [['sceneW',z?.w],['sceneH',z?.h],['sceneType',z?.tipo],['sceneHeight',z?.altura||0]])sceneEl(id).value=val??'';
  const c=sceneEl('sceneMap'),g=c.getContext('2d');g.fillStyle=m.fondo;g.fillRect(0,0,c.width,c.height);

  const palette={hierba:'#569346',agua:'#3286bd',camino:'#a68a54',arbusto:'#29734c',muro:'#766f69'};
  if(vgJuego.vistaOblicua)sceneDrawIso(g,c,m,idx,palette);else{
  g.save();g.scale(c.width/m.ancho,c.height/m.alto);
  m.zonas.forEach((v,i)=>{g.fillStyle=v.color||palette[v.tipo];g.fillRect(v.x,v.y,v.w,v.h);if(i===idx){g.strokeStyle='#fff';g.strokeRect(v.x,v.y,v.w,v.h)}});
  g.fillStyle='#ffd257';g.fillRect(vgJuego.jugador.x-3,vgJuego.jugador.y-3,6,6);g.restore();}
  sceneEl('sceneIso').checked=!!vgJuego.vistaOblicua;
  sceneEl('vgLienzo').style.transform=vgJuego.vistaOblicua?'perspective(800px) rotateX(26deg) skewX(-9deg)':'';
}
function studioAddTracks(input){
  for(const file of input.files)studioAddOne(file,file.name);
  input.value='';
}
function studioAddOne(file,title,uid='',volume=1){
    const row=document.createElement('div'),audio=document.createElement('audio'),name=document.createElement('span'),gain=document.createElement('input'),remove=document.createElement('button');
    row.mixFile=file;row.mixTitle=title;row.mixUid=uid;name.textContent=title;audio.controls=true;audio.preload='metadata';audio.src=URL.createObjectURL(file);
    gain.type='range';gain.min=0;gain.max=1;gain.step=.01;gain.value=volume;audio.volume=volume;gain.setAttribute('aria-label','Volumen '+title);gain.oninput=()=>audio.volume=Number(gain.value);
    remove.textContent='Quitar';remove.onclick=()=>{audio.pause();URL.revokeObjectURL(audio.src);row.remove()};
    row.append(name,audio,gain,remove);document.getElementById('studioTracks').append(row);
}
const studioRows=()=>Array.from(document.querySelector('#studioTracks').children);
const studioReport=t=>document.querySelector('#studioStatus').textContent=t;
let studioAbort=null,studioSaving=false;
function studioGallery(){
  const select=document.querySelector('#studioSource');
  const items=galeriaItems.filter(it=>it.kind==='audio'&&it.blob);
  select.replaceChildren(new Option('Seleccionar audio',''),...items.map(it=>new Option(it.nombre,it.uid)));
  select.hidden=false;
  select.onchange=()=>{const it=items.find(i=>i.uid===select.value);if(it)studioAddOne(it.blob,it.nombre,it.uid);select.value=''};
  if(!items.length)studioReport('La galería aún no tiene audios.');
}
async function studioSave(){
  if(studioSaving)return;
  const rows=studioRows(),job=currentJob(),tracks=[];
  if(!rows.length)return studioReport('Añade una pista antes de guardar.');
  studioSaving=true;
  try{
    for(const row of rows){
      let it=galeriaItems.find(i=>i.uid===row.mixUid&&!i.temporal);
      if(!it){it=await galGuardar({kind:'audio',blob:row.mixFile,nombre:row.mixTitle,prov:'Estudio multipista'});if(it.temporal)throw Error('Falta espacio para guardar la pista.');row.mixUid=it.uid}
      tracks.push({uid:it.uid,volume:row.querySelector('audio').volume});
    }
    if(job){job.mezclaEstudio=tracks;saveJobs();await writeJobCheckpoint(job)}
    else guardarColeccionLocal('mdv_mezcla_estudio',tracks,'la mezcla');
    studioReport('Sesión guardada · '+tracks.length+' pistas.');
  }catch(e){studioReport(e.message)}finally{studioSaving=false}
}
async function studioRestore(){
  try{
    const job=currentJob(),tracks=job?job.mezclaEstudio:JSON.parse(localStorage.getItem('mdv_mezcla_estudio')||'null');
    if(!tracks?.length)throw Error('No hay una sesión guardada en este trabajo.');
    const items=await Promise.all(tracks.map(t=>galTransaction('readonly',s=>s.get(t.uid))));
    if(items.some(i=>!i?.blob))throw Error('Falta una pista original en la galería.');
    for(const row of studioRows())row.querySelector('button').click();
    items.forEach((it,i)=>studioAddOne(it.blob,it.nombre,it.uid,tracks[i].volume));
    studioReport('Sesión recuperada · '+items.length+' pistas.');
  }catch(e){studioReport(e.message)}
}
async function studioRender(_mdvDirect=false){
  if(!_mdvDirect && window.mdvCarga) return mdvCarga.ejecutar('Estudio · exportación de audio','pesada',()=>studioRender(true));
  if(studioAbort)return;
  const rows=studioRows();if(!rows.length)return studioReport('Añade una pista.');
  const ac=new AbortController();studioAbort=ac;
  let ctx,rec;const players=[];
  const cancel=document.querySelector('#studioCancel');cancel.hidden=false;
  try{
    studioStopTracks();ctx=new AudioContext();await ctx.resume();
    const dest=ctx.createMediaStreamDestination(),parts=[];
    rec=new MediaRecorder(dest.stream);
    const done=new Promise((resolve,reject)=>{rec.onstop=resolve;rec.onerror=e=>reject(e.error||Error('Error de grabación'))});
    rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
    for(const row of rows){
      const a=new Audio();players.push(a);a.src=URL.createObjectURL(row.mixFile);
      const source=ctx.createMediaElementSource(a),gain=ctx.createGain();gain.gain.value=row.querySelector('audio').volume;source.connect(gain).connect(dest);
    }
    const cancelled=new Promise((_,reject)=>{ac.signal.onabort=()=>reject(Error('Exportación cancelada.'));if(ac.signal.aborted)ac.signal.onabort()});
    const ready=players.map(a=>new Promise((resolve,reject)=>{a.onloadeddata=resolve;a.onerror=()=>reject(Error('Pista ilegible'));a.load()}));
    await Promise.race([Promise.all(ready),cancelled]);
    const ended=players.map(a=>new Promise((resolve,reject)=>{a.onended=resolve;a.onerror=()=>reject(Error('Error al reproducir una pista'))}));
    rec.start(1000);studioReport('Exportando en tiempo real…');
    await Promise.race([Promise.all([...players.map(a=>a.play()),...ended]),cancelled,done.then(()=>{throw Error('Grabación interrumpida')})]);
    rec.stop();await done;
    const blob=new Blob(parts,{type:rec.mimeType});if(!blob.size)throw Error('La mezcla está vacía.');
    const ext=rec.mimeType.includes('mp4')?'m4a':rec.mimeType.includes('ogg')?'ogg':'webm',nombre='mezcla-'+Date.now()+'.'+ext;
    const it=await galGuardar({kind:'audio',blob,nombre,prov:'Mezcla del Estudio'});downloadBlob(blob,nombre);studioReport(it.temporal?'Mezcla descargada. Galería temporal.':'Mezcla guardada en la galería y descarga iniciada.');
  }catch(e){studioReport(e.message)}finally{
    if(rec?.state==='recording')rec.stop();for(const a of players){a.pause();URL.revokeObjectURL(a.src);a.removeAttribute('src');a.load()}
    if(ctx)await ctx.close();studioAbort=null;cancel.hidden=true;
  }
}
function studioStopTracks(){for(const a of document.querySelectorAll('#studioTracks audio'))a.pause()}
async function studioPlayTracks(){
  try{await Promise.all(Array.from(document.querySelectorAll('#studioTracks audio'),a=>{a.currentTime=0;return a.play()}))}
  catch(e){studioStopTracks();toast(e.message,'err')}
}
function sceneRemember(before){
  if(before!==JSON.stringify(vgJuego.mundo.zonas))vgJuego.zonasAnteriores=JSON.parse(before);
}
function sceneUndo(){
  if(!Array.isArray(vgJuego?.zonasAnteriores))return 'No hay una edición anterior del escenario.';
  if(sceneEl('vgJson').value.trim()!==JSON.stringify(vgJuego,null,2))return 'Monta primero los cambios del JSON.';
  const old=vgJuego.zonasAnteriores;
  vgJuego.zonasAnteriores=vgJuego.mundo.zonas;
  vgJuego.mundo.zonas=old;
  const playing=!!vgRun;vgLlenarEditor();if(playing)vgJugar();
  return 'Escenario intercambiado con la revisión anterior.';
}
function sceneCheck(){
  if(!vgJuego)return 'Abre primero un juego.';
  const j=JSON.parse(sceneEl('vgJson').value);
  vgValidar(structuredClone(j));
  const issues=[];
  for(const [i,z] of (j.mundo?.zonas||[]).entries()){
    if(z.x<0||z.y<0||z.x+z.w>j.mundo.ancho||z.y+z.h>j.mundo.alto)issues.push('Zona '+(i+1)+' fuera del mapa');
    if(z.textura&&!/^data:image\/png;base64,/.test(z.textura))issues.push('Textura inválida en zona '+(i+1));
  }
  return issues.join(' · ')||'Estructura válida y zonas dentro del mapa.';
}
function sceneEdit(op,e){
  const m=vgJuego?.mundo;if(!m)return;
  if(sceneEl('vgJson').value.trim()!==JSON.stringify(vgJuego,null,2)){vgStat('Monta primero los cambios del JSON.');return}
  const idx=Number(sceneEl('sceneZone').value),z=m.zonas[idx];
  const before=JSON.stringify(m.zonas);
  if(op==='evento'&&!z)return;
  if(op==='evento')z.evento=sceneEl('sceneEvent').value.trim().slice(0,120);
  else if(op==='add'){m.zonas.push({tipo:'hierba',x:10,y:10,w:32,h:24,color:null});sceneEl('sceneZone').add(new Option('Nueva',m.zonas.length-1,true,true))}
  else if(op==='iso')vgJuego.vistaOblicua=sceneEl('sceneIso').checked;
  else if(!z)return;
  else if(op==='remove')m.zonas.splice(idx,1);
  else if(op==='texture'){
    if(!pxInit){vgStat('Abre ArtForge y dibuja la baldosa primero.');return}
    z.textura=sceneEl('pxCanvas').toDataURL('image/png');
  }else if(op==='move'){
    const c=sceneEl('sceneMap'),r=c.getBoundingClientRect();
    const u=(e.clientX-r.left)*c.width/r.width,v=(e.clientY-r.top)*c.height/r.height;
    const [x,y]=vgJuego.vistaOblicua?sceneProjection(m,c).ground(u,v):[u*m.ancho/c.width,v*m.alto/c.height];
    if(x<-.001||y<-.001||x>m.ancho+.001||y>m.alto+.001)return;
    z.x=Math.round(Math.max(0,Math.min(m.ancho-z.w,x)));
    z.y=Math.round(Math.max(0,Math.min(m.alto-z.h,y)));
  }else{
    z.altura=Math.max(0,Math.min(64,Math.round(Number(sceneEl('sceneHeight').value)||0)));
    z.w=Math.max(4,Math.min(m.ancho,Number(sceneEl('sceneW').value)||4));z.h=Math.max(4,Math.min(m.alto,Number(sceneEl('sceneH').value)||4));
    if(z.tipo!==sceneEl('sceneType').value){z.tipo=sceneEl('sceneType').value;z.color=null}
  }
  sceneRemember(before);const jugando=!!vgRun;vgLlenarEditor();if(jugando)vgJugar();
}
async function sceneAskModel(){
  const pedido=sceneEl('sceneRequest').value.trim(),editor=sceneEl('vgJson'),antes=editor.value;
  if(!pedido||!antes.trim())return;
  const btn=sceneEl('sceneAsk');btn.disabled=true;
  try{
    const proyecto=JSON.parse(antes);
    const zonas=proyecto.mundo.zonas;
    const propuesta=await vgIA('Edita este escenario según el pedido. Devuelve JSON {"zonas":[...]} con TODAS las zonas finales, en orden. Campos tipo (muro, agua, hierba, camino, arbusto), x,y,w,h,color,altura (elevación visual 0–64); para conservar una textura usa origen con el índice original. Para crear una textura solicitada, añade baldosa con colores (array de 2 a 8 colores hex #rrggbb) y filas (8 cadenas de 8 dígitos indicando índice de color). Mundo '+proyecto.mundo.ancho+'x'+proyecto.mundo.alto+'. Zonas: '+JSON.stringify(zonas.map(({textura,...z},origen)=>({...z,origen})))+'. Pedido: '+pedido);
    if(editor.value!==antes)throw Error('El escenario cambió mientras respondía el modelo. Se conserva tu edición.');
    if(!Array.isArray(propuesta.zonas)||propuesta.zonas.some(z=>!z||!['muro','agua','hierba','camino','arbusto'].includes(z.tipo)||!['x','y','w','h'].every(k=>Number.isFinite(z[k]))))throw Error('El modelo devolvió zonas inválidas');
    proyecto.mundo.zonas=propuesta.zonas.map(z=>{
      let textura=zonas[z.origen]?.textura;
      if(z.baldosa){
        const {colores,filas}=z.baldosa;
        if(!Array.isArray(colores)||colores.length<2||colores.length>8||colores.some(c=>!/^#[0-9a-f]{6}$/i.test(c))||!Array.isArray(filas)||filas.length!==8||filas.some(f=>typeof f!=='string'||!/^\d{8}$/.test(f)||[...f].some(i=>+i>=colores.length)))throw Error('El patrón generado no es válido.');
        const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');
        filas.forEach((fila,y)=>[...fila].forEach((i,x)=>{g.fillStyle=colores[i];g.fillRect(x,y,1,1)}));
        textura=c.toDataURL('image/png');
      }
      return {...z,evento:z.evento??zonas[z.origen]?.evento,textura};
    });
    vgJuego=vgValidar(proyecto);sceneRemember(JSON.stringify(zonas));vgParar();vgLlenarEditor();vgStat('Escenario actualizado. Pulsa Jugar para probarlo.');
  }catch(e){vgStat(e.message,'err')}finally{btn.disabled=false}
}
function vgLlenarEditor(){ if(vgJuego){try{const p=JSON.parse(localStorage.getItem('mdv_vg_narrativa_pendiente_v1')||'null');if(p?.id&&!vgJuego.narrativaRef){vgJuego.narrativaRef=p;localStorage.removeItem('mdv_vg_narrativa_pendiente_v1')}}catch(_){}try{const m=JSON.parse(localStorage.getItem('mdv_vg_mundo_pendiente_v1')||'null');if(m?.id){vgJuego.mundoRefs=Array.isArray(vgJuego.mundoRefs)?vgJuego.mundoRefs:[];if(!vgJuego.mundoRefs.some(x=>x.id===m.id))vgJuego.mundoRefs.push({id:m.id,schema:m.schema||'mdv-mundo-objeto-v1',nombre:m.nombre||'',mundo:m.mundo||''});localStorage.removeItem('mdv_vg_mundo_pendiente_v1')}}catch(_){} document.getElementById('vgJson').value = JSON.stringify(vgJuego, null, 2);} sceneRefresh(); }
function vgMontar(desdeEditor){
  try{
    const txt = document.getElementById('vgJson').value;
    const bruto = desdeEditor ? JSON.parse(txt) : vgJuego;
    vgJuego = vgValidar(bruto);
    vgLlenarEditor();
    vgStat('Montado: «' + vgJuego.nombre + '» (' + vgJuego.plantilla + '). Pulsa ▶ Jugar.');
    return true;
  }catch(e){ vgStat('JSON inválido: ' + ((e && e.message) || e), 'err'); return false; }
}
function vgNarrativaAEscenas(narrativa){
  const base=Array.isArray(narrativa?.escenas)&&narrativa.escenas.length?narrativa.escenas:[];
  const escenas=base.map((e,i)=>({id:String(e.id||('escena_'+(i+1))),titulo:String(e.titulo||('Escena '+(i+1))),texto:String(e.texto||e.pista||''),actoId:String(e.actoId||''),opciones:Array.isArray(e.opciones)?e.opciones:[]}));
  if(!escenas.length&&narrativa?.texto)escenas.push({id:'inicio',titulo:narrativa.titulo||'Historia',texto:narrativa.texto,actoId:'',opciones:[]});
  for(let i=0;i<escenas.length-1;i++)if(!escenas[i].opciones.length)escenas[i].siguiente=escenas[i+1].id;
  return escenas;
}
window.vgCrearDesdeNarrativa=function(narrativa,modo='paper'){
  if(!narrativa?.id)throw Error('La historia no tiene narrativaId.');
  const juego=vgValidar({nombre:narrativa.titulo||'Historia jugable',plantilla:'narrativo',modo,narrativaRef:{id:narrativa.id,schema:narrativa.schema||'mdv-narrativa-v1',titulo:narrativa.titulo||''},escenas:vgNarrativaAEscenas(narrativa),inicio:vgNarrativaAEscenas(narrativa)[0]?.id||'inicio',jugador:{}});
  vgParar();vgJuego=juego;vgPlantilla='narrativo';document.querySelectorAll('#vgPlantillas .vg-chip').forEach(c=>c.classList.toggle('sel',c.dataset.vp==='narrativo'));vgLlenarEditor();vgStat('Historia convertida en proyecto jugable abierto ('+modo+'). Texto y narrativa original siguen enlazados.');return juego;
};
window.vgAdjuntarNarrativa=function(narrativa){
  if(!narrativa?.id) throw Error('La historia no tiene narrativaId.');
  if(!vgJuego){localStorage.setItem('mdv_vg_narrativa_pendiente_v1',JSON.stringify({id:narrativa.id,titulo:narrativa.titulo||''}));vgCrearDesdeNarrativa(narrativa,'paper');return true}
  vgJuego.narrativaRef={id:narrativa.id,schema:narrativa.schema||'mdv-narrativa-v1',titulo:narrativa.titulo||''};
  if(vgJuego.plantilla==='narrativo'&&!vgJuego.escenas?.some(e=>e.texto)){vgJuego.escenas=vgNarrativaAEscenas(narrativa);vgJuego.inicio=vgJuego.escenas[0]?.id||'inicio'}
  vgLlenarEditor();vgStat('Historia conectada por referencia: '+(narrativa.titulo||narrativa.id));return true;
};
window.vgNarrativaActual=function(){return vgJuego?.narrativaRef?.id&&typeof mdvNarrativaObtener==='function'?mdvNarrativaObtener(vgJuego.narrativaRef.id):null};
window.vgAdjuntarMundo=function(obj){
  if(!obj?.id)throw Error('El objeto de MundoForge no tiene id.');
  const ref={id:obj.id,schema:obj.schema||'mdv-mundo-objeto-v1',nombre:obj.nombre||'',mundo:obj.mundo||'',firma:obj.firma||''};
  if(!vgJuego){localStorage.setItem('mdv_vg_mundo_pendiente_v1',JSON.stringify(ref));vgStat('Objeto «'+(ref.nombre||ref.id)+'» preparado. Carga o crea un juego para vincularlo.');return true}
  vgJuego.mundoRefs=Array.isArray(vgJuego.mundoRefs)?vgJuego.mundoRefs:[];vgJuego.mundoRefs=vgJuego.mundoRefs.filter(x=>x.id!==ref.id);vgJuego.mundoRefs.push(ref);vgLlenarEditor();vgStat('MundoForge conectado por referencia: '+(ref.nombre||ref.id));return true;
};

window.vgAdjuntarActivoMultimedia=function(manifest){
  if(!vgJuego){vgStat('Carga o crea un juego antes de adjuntar multimedia.','err');return false}
  vgJuego.multimedia=Array.isArray(vgJuego.multimedia)?vgJuego.multimedia:[];
  const m=JSON.parse(JSON.stringify(manifest));
  vgJuego.multimedia=vgJuego.multimedia.filter(x=>x.id!==m.id);vgJuego.multimedia.push(m);
  vgLlenarEditor();vgStat('Multimedia conectada: '+m.rol+' · '+(m.titulo||m.uid));return true;
};
function vgJugar(){
  if(!vgJuego && !vgMontar(true)) return;
  const caja = document.getElementById('vgCanvasCaja'), lienzo = document.getElementById('vgLienzo');
  const res = vgJuego.resolucion || [320, 180];
  lienzo.width = Math.max(160, Math.min(640, Number(res[0]) || 320));
  lienzo.height = Math.max(120, Math.min(400, Number(res[1]) || 180));
  caja.hidden = false;
  vgParar();
  try{
    const heroe = JSON.parse(localStorage.getItem('mdv_sprite_heroe') || 'null');
    if(heroe && heroe.sprite && !vgJuego.jugador.sprite){
      vgJuego.jugador.sprite = heroe.sprite;
      if(heroe.frames && heroe.frames.length > 1) vgJuego.jugador.frames = heroe.frames;
    }
  }catch(_){}
  vgRun = vgMotor(lienzo, JSON.parse(JSON.stringify(vgJuego)));
  const iniciar=()=>{if(window.mdvCarga?.actividad&&!vgCargaRelease)vgCargaRelease=mdvCarga.actividad('Juego · '+vgJuego.nombre,'interactiva');vgRun.iniciar();vgStat('▶ Jugando «' + vgJuego.nombre + '» · Esc pausa')};
  if(typeof mdvJuegoMultimediaInicio==='function'&&Array.isArray(vgJuego.multimedia)&&vgJuego.multimedia.length)mdvJuegoMultimediaInicio(vgJuego,caja).then(iniciar).catch(e=>{vgStat('Multimedia: '+e.message,'err');iniciar()});else iniciar();
  try{ caja.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }catch(_){}
}
function vgRetomarTarea(){
  const ref=currentJob()?.juegoForja;
  const it=ref && (vgLeerJuegos().find(j=>j.id===ref.id)||(currentJob().juegoPortatil?.id===ref.id && currentJob().juegoPortatil));
  if(!it){vgStat('La tarea seleccionada no tiene una edición de juego disponible en este navegador.');return}
  const editor=document.getElementById('vgJson');
  vgParar();vgJuego=vgValidar(it.juego);vgLlenarEditor();vgStat('Edición recuperada: '+it.fecha);
}
function vgLeerJuegos(){ try{ return JSON.parse(localStorage.getItem(VG_LS) || '[]'); }catch(_){ return []; } }
function vgGuardar(){
  if(!vgJuego){ vgStat('Nada que guardar: carga o genera un juego primero.', 'err'); return; }
  if(document.getElementById('vgJson').value.trim()!==JSON.stringify(vgJuego,null,2)&&!vgMontar(true))return;
  const lista = vgLeerJuegos();
  lista.unshift({ id: 'vg_' + Date.now(), fecha: new Date().toLocaleString(), juego: JSON.parse(JSON.stringify(vgJuego)) });
  guardarColeccionLocal(VG_LS,lista,'el juego');
  const J=currentJob();
  if(J?.status==='activo'){
    const zonas=vgJuego.mundo?.zonas||[];
    J.juegoForja={id:lista[0].id,nombre:vgJuego.nombre,plantilla:vgJuego.plantilla,fecha:lista[0].fecha,
      texturas:zonas.flatMap((z,i)=>z.textura?[{zona:i+1,tipo:z.tipo,x:z.x,y:z.y}]:[]),verificacion:'Prueba de esta edición pendiente'};
    saveJobs();writeJobCheckpoint(J);
  }
  vgListar(); vgStat('Guardado en la forja: «' + vgJuego.nombre + '»');
  toast('Forja de videojuegos: «' + vgJuego.nombre + '» guardado');
}
async function vgMultimediaPortatil(juego){
  const copia=JSON.parse(JSON.stringify(juego));
  if(!Array.isArray(copia.multimedia)||!copia.multimedia.length||typeof mdvMultimediaJuegoResolver!=='function')return copia;
  for(const m of copia.multimedia){
    const pieza=mdvMultimediaJuegoResolver(m);if(!pieza?.blob)continue;
    m.data=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(String(r.result||''));r.onerror=()=>fail(r.error||Error('No se pudo empaquetar '+(pieza.nombre||m.uid)));r.readAsDataURL(pieza.blob)});
    m.mime=pieza.mime||pieza.blob.type||'';m.kind=pieza.kind||pieza.blob.type.split('/')[0]||'file';m.nombre=pieza.nombre||m.titulo||m.uid;
  }
  return copia;
}
function vgDocumentoJugable(juego){
  const data=JSON.stringify(juego).replace(/</g,'\\u003c');
  const code = [
    'let vgAudio=null, vgRun=null;',
    vgBeep.toString(), vgTablero.toString(), vgMotorBase.toString(), vgParar.toString(),
    'let mzAudio=null,mzEcho=null,mzJuegoT=null,mzJuegoPaso=0;',
    'const MZ_NOTAS='+JSON.stringify(MZ_NOTAS)+';',
    mzCtx.toString(), mzBus.toString(), mzTocaNota.toString(),
    mdvMusicaArranca.toString(), mdvMusicaPara.toString(),
    'const vgOpcionesTablero='+JSON.stringify(vgOpcionesTablero)+';',
    'const juego='+data+';',
    `async function mdvStandaloneMedia(m,host){if(!m||!m.data)return;const w=document.createElement('div');w.style.cssText='position:fixed;inset:0;z-index:9999;background:#05070bef;color:#fff;display:grid;place-items:center;padding:18px';let n;if(m.kind==='video'){n=document.createElement('video');n.src=m.data;n.controls=true;n.autoplay=true;n.playsInline=true}else if(m.kind==='audio'){n=document.createElement('audio');n.src=m.data;n.controls=true;n.autoplay=true}else if(m.kind==='image'){n=document.createElement('img');n.src=m.data;n.alt=m.nombre||m.titulo||''}else{n=document.createElement('pre');n.textContent=m.texto||m.titulo||''}if(n.style)n.style.cssText+=(m.kind==='image'||m.kind==='video')?';max-width:100%;max-height:100%;object-fit:contain':'';const b=document.createElement('button');b.textContent=m.volver===false?'Cerrar':'Continuar';b.style.cssText='position:absolute;right:14px;bottom:14px;padding:8px 14px';w.append(n,b);document.body.append(w);await new Promise(ok=>{let done=false;const f=()=>{if(done)return;done=true;w.remove();ok()};b.onclick=f;if((m.kind==='video'||m.kind==='audio')&&m.volver!==false)n.addEventListener('ended',f,{once:true})})}`,
    `async function mdvJuegoMultimediaDisparar(j,e,h){for(const m of (j.multimedia||[]).filter(x=>x.trigger===e||x.rol===e))await mdvStandaloneMedia(m,h)}`,
    `async function mdvJuegoMultimediaInicio(j,h){for(const r of ['carga','intro','cinematica','tutorial'])for(const m of (j.multimedia||[]).filter(x=>x.trigger==='inicio'&&x.rol===r))await mdvStandaloneMedia(m,h)}`,
    "const canvas=document.getElementById('juego');",
    "const [width,height]=juego.resolucion||[320,180];",
    'canvas.width=Math.max(160,Math.min(640,Number(width)||320));',
    'canvas.height=Math.max(120,Math.min(400,Number(height)||180));',
    `mdvJuegoMultimediaInicio(juego,document.body).catch(()=>{}).then(()=>{vgRun=vgMotor(canvas,juego);vgRun.iniciar()});`,
    "window.addEventListener('keydown',()=>{if(juego.musica?.notas?.length) mdvMusicaArranca(juego.musica);},{once:true});",
    "window.addEventListener('pagehide',()=>{vgParar();mdvMusicaPara();});"
  ].join('\n');
  return '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(juego.nombre)+'</title>'
    +'<style>body{background:#101a23;color:#f3f7fa;font:1rem system-ui;text-align:center;margin:1rem}canvas{width:min(96vw,960px);height:auto;max-height:80vh;object-fit:contain;image-rendering:pixelated}</style>'
    +'<h1>'+esc(juego.nombre)+'</h1><canvas id="juego" tabindex="0"></canvas>'
    +'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</'+'script></html>';
}
async function vgDescargarJugable(){
  try{
    const json=document.getElementById('vgJson').value.trim();
    if(!json) throw Error('Carga o crea un juego primero.');
    let juego=vgValidar(JSON.parse(json));
    if(!juego.jugador.sprite){
      const heroe=JSON.parse(localStorage.getItem('mdv_sprite_heroe')||'null');
      if(heroe?.sprite){
        juego.jugador.sprite=heroe.sprite;
        juego.jugador.frames=heroe.frames;
      }
    }
    juego=await vgMultimediaPortatil(juego);
    downloadBlob(new Blob([vgDocumentoJugable(juego)],{type:'text/html'}),nfSlug(juego.nombre)+'.html');
  }catch(error){vgStat(error.message,'err');}
}
function vgProyectoPortable(){
  if(!vgJuego)throw Error('Carga o crea un juego primero.');
  if(!vgJuego.id)vgJuego.id='videojuego:'+(crypto?.randomUUID?.()||Date.now().toString(36));
  return {schema:'mdv-videojuego-v1',version:1,id:vgJuego.id,nombre:vgJuego.nombre||'Juego',plantilla:vgJuego.plantilla||'',juego:JSON.parse(JSON.stringify(vgJuego)),narrativaRef:vgJuego.narrativaRef||null,mundoRefs:Array.isArray(vgJuego.mundoRefs)?vgJuego.mundoRefs:[],multimedia:Array.isArray(vgJuego.multimedia)?vgJuego.multimedia:[],sourceRef:{kind:'videojuego',id:vgJuego.id},actualizado:new Date().toISOString()};
}
window.vgImportarProyectoPortable=function(doc){
  const juego=doc?.schema==='mdv-videojuego-v1'?doc.juego:doc?.juego||doc;
  vgParar();vgJuego=vgValidar(JSON.parse(JSON.stringify(juego)));vgLlenarEditor();vgStat('Proyecto de juego abierto: '+vgJuego.nombre);return vgJuego;
};
async function vgProyectoGaleria(){
  const d=vgProyectoPortable();if(typeof galGuardar!=='function')throw Error('Galería no disponible.');
  return galGuardar({kind:'text',blob:new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre:nfSlug(d.nombre)+'.videojuego.json',prov:'Forja de Videojuegos',schema:d.schema,videojuegoRef:d.id,sourceRef:d.sourceRef,narrativaId:d.narrativaRef?.id||''});
}
async function vgProyectoRedes(){
  const d=vgProyectoPortable(),pieza=await vgProyectoGaleria(),texto='🎮 '+d.nombre+' · '+d.plantilla+(d.narrativaRef?.titulo?'\nHistoria: '+d.narrativaRef.titulo:'');
  if(typeof redPublicarCreacion!=='function')throw Error('Redes no disponibles.');
  const post=await redPublicarCreacion(texto,pieza,'Videojuego',(typeof redSocialSala!=='undefined'&&redSocialSala?.id)||'',true,'',(typeof redSocialSala!=='undefined'&&redSocialSala?.canal)||'');
  redPinta?.();redSocialDifundir?.(post);return post;
}
async function vgProyectoP2P(){
  const d=vgProyectoPortable();if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');
  return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nfSlug(d.nombre)+'.videojuego.json','application/json',{sourceRef:d.sourceRef,narrativaId:d.narrativaRef?.id||''});
}
async function vgCapturaGaleria(){
  try{
    const canvas=document.getElementById('vgLienzo');
    if(!vgJuego || document.getElementById('vgCanvasCaja').hidden) throw Error('Pulsa Jugar antes de capturar.');
    const nombre=vgJuego.nombre;
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob) throw Error('El navegador no pudo capturar el juego.');
    const item=await galGuardar({kind:'image',blob,nombre:nombre+'.png',prov:'Forja de Videojuegos'});
    abrirModuloSocial('galeria-imagenes');
    if(item) toast('Captura disponible en la galería para descargar o publicar.');
  }catch(error){vgStat(error.message,'err');}
}
async function vgRecuperarDelProyecto(){
  const root=wsHandle;
  if(!root) return vgStat('Abre el proyecto en Archivos del PC.','err');
  const ruta=prompt('Ruta del archivo de juego dentro del proyecto','mdv_forjas/videojuegos/');
  if(!ruta) return;
  const editor=document.getElementById('vgJson');
  const before=editor.value;
  try{
    const data=vgValidar(JSON.parse(await wsRead(ruta)));
    if(wsHandle!==root || editor.value!==before) throw Error('El proyecto o el editor cambió durante la lectura.');
    vgParar();vgJuego=data;vgLlenarEditor();
    vgStat('Juego abierto desde '+ruta);
  }catch(error){vgStat(error.message,'err');}
}
async function vgAlPC(){
  if(!vgJuego){ vgStat('Nada que exportar.', 'err'); return; }
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» y vuelve a intentarlo', 'err'); return; }
  const slug = nfSlug(vgJuego.nombre || 'juego');
  try{
    await wsRawWrite('mdv_forjas/videojuegos/' + slug + '.json', JSON.stringify(vgJuego, null, 2));
    await wsRawWrite('mdv_forjas/videojuegos/LEEME_' + slug + '.txt', 'Juego de la Forja de Videojuegos de Mar de Vidrio.\nAbre la app → Forjas → 🎮 Videojuegos → pega este JSON en el editor → «Montar» → ▶ Jugar.\n\n' + JSON.stringify(vgJuego, null, 2));
    vgStat('→ PC: mdv_forjas/videojuegos/' + slug + '.json');
    toast('Juego exportado a tu PC: mdv_forjas/videojuegos/');
  }catch(e){ vgStat('No se pudo escribir en el PC: ' + ((e && e.message) || e), 'err'); }
}
function vgListar(){
  const caja = document.getElementById('vgLista'); if(!caja) return;
  caja.innerHTML = '';
  Object.keys(VG_DEMOS).forEach(k => {
    const d = VG_DEMOS[k];
    const fila = document.createElement('div'); fila.className = 'vg-guardado';
    const b = document.createElement('button'); b.className = 'vg-abrir'; b.type = 'button';
    b.innerHTML = '<b>🎁 ' + d.nombre + '</b><small>demo de fábrica · ' + d.plantilla + '</small>';
    b.addEventListener('click', () => { vgJuego = vgValidar(JSON.parse(JSON.stringify(d))); vgLlenarEditor(); vgStat('Demo «' + d.nombre + '» cargada: ▶ Jugar o edita el JSON.'); });
    fila.appendChild(b); caja.appendChild(fila);
  });
  vgLeerJuegos().forEach(it => {
    const fila = document.createElement('div'); fila.className = 'vg-guardado';
    const b = document.createElement('button'); b.className = 'vg-abrir'; b.type = 'button';
    const jg = it.juego || {};
    b.innerHTML = '<b>' + esc(jg.nombre || 'Juego') + '</b><small>' + esc(it.fecha) + ' · ' + esc(jg.plantilla || '') + '</small>';
    b.addEventListener('click', () => { vgJuego = vgValidar(JSON.parse(JSON.stringify(jg))); vgLlenarEditor(); vgStat('«' + vgJuego.nombre + '» cargado.'); });
    fila.appendChild(b);
    const borrar = document.createElement('button'); borrar.className = 'nf-mini'; borrar.type = 'button'; borrar.textContent = '🗑';
    borrar.title = 'Borrar';
    borrar.addEventListener('click', () => { localStorage.setItem(VG_LS, JSON.stringify(vgLeerJuegos().filter(x => x.id !== it.id))); vgListar(); });
    fila.appendChild(borrar);
    caja.appendChild(fila);
  });
}
async function vgGenerar(_mdvDirect=false){
  if(!_mdvDirect && window.mdvCarga){ let m=null;try{m=forjaModeloActual()}catch(_){};const c=m?mdvCarga.claseIA(m):'media';return mdvCarga.ejecutar('Forja de videojuegos',c,()=>vgGenerar(true)); }
  const btn = document.getElementById('vgBtnGenerar');
  btn.disabled = true; vgStat('✨ ' + ((forjaModeloActual() && (forjaModeloActual().name || forjaModeloActual().id)) || '') + ' está diseñando tu juego…');
  try{
    if(!document.getElementById('vgJson').value.trim()){
      vgJuego=vgValidar(JSON.parse(JSON.stringify(VG_DEMOS[vgPlantilla])));
      vgLlenarEditor();vgJugar();vgStat('Plantilla jugable mientras el modelo prepara tu diseño…');
    }
    const antes=document.getElementById('vgJson').value;
    const bruto = await vgIA(vgPromptGeneracion());
    if(document.getElementById('vgJson').value!==antes)throw Error('El proyecto cambió durante la generación. Se conserva tu edición.');
    vgJuego = vgValidar(bruto);
    vgLlenarEditor();
    vgJugar();vgStat('Proyecto generado: '+vgJuego.nombre);
    toast('Forja de videojuegos: juego generado');
  }catch(e){ vgStat('Falló la generación: ' + ((e && e.message) || e), 'err'); }
  btn.disabled = false;
}
function initVg(){
  if(vgInitDone) return;
  const raiz = document.getElementById('vgRaiz'); if(!raiz) return;
  vgInitDone = true;vgConfigurarTablero();sceneRefresh();
  sceneEl('sceneZone').onchange=sceneRefresh;
  for(const id of ['sceneW','sceneH','sceneType','sceneHeight'])sceneEl(id).onchange=()=>sceneEdit('edit');
  sceneEl('sceneIso').onchange=()=>sceneEdit('iso');
  sceneEl('sceneMap').onclick=e=>sceneEdit('move',e);
  document.querySelectorAll('#vgPlantillas .vg-chip').forEach(ch => {
    ch.addEventListener('click', () => {
      document.querySelectorAll('#vgPlantillas .vg-chip').forEach(c => c.classList.remove('sel'));
      ch.classList.add('sel'); vgPlantilla = ch.dataset.vp;
    });
  });
  document.getElementById('vgBtnGenerar').addEventListener('click', vgGenerar);
  document.getElementById('vgBtnDemo').addEventListener('click', () => { vgJuego = vgValidar(JSON.parse(JSON.stringify(VG_DEMOS[vgPlantilla]))); vgLlenarEditor(); vgStat('Demo «' + vgJuego.nombre + '» cargada.'); });
  document.getElementById('vgBtnJugar').addEventListener('click', () => { if(document.getElementById('vgJson').value.trim() && (!vgJuego || document.getElementById('vgJson').value.trim() !== JSON.stringify(vgJuego, null, 2))){ if(!vgMontar(true)) return; } vgJugar(); });
  document.getElementById('vgBtnParar').addEventListener('click', vgParar);
  document.getElementById('vgBtnGuardar').addEventListener('click', vgGuardar);
  document.getElementById('vgBtnPC').addEventListener('click', vgAlPC);
  document.getElementById('vgBtnMontar').addEventListener('click', () => vgMontar(true));
  vgListar();
}
/* engancha la forja de videojuegos al render de la sección */
(function(){
  try{
    const prev = renderForjas;
    renderForjas = function(){ prev(); initVg(); };
  }catch(e){ console.warn('vg·hook:', e); }
})();

const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const js=fs.readFileSync(path.join(root,'core/runtime.js'),'utf8');
function ok(cond,msg){ if(!cond){ console.error('FAIL:',msg); process.exit(1);} console.log('OK:',msg); }

const bloque=/const MDV_FONDOS_VIDRIERA=\[([\s\S]*?)\];/.exec(js);
ok(!!bloque,'MDV_FONDOS_VIDRIERA está declarado en core/runtime.js');
const entradas=[...bloque[1].matchAll(/\['([^']+)','([^']+)'\]/g)].map(m=>({nombre:m[1],ruta:m[2]}));

ok(entradas.length===30,'Hay 30 vidrieras registradas, hay '+entradas.length);
const originales='Azul catedral|Rubí dorada|Esmeralda|Nocturna|Lunar|Ámbar|Violeta|Aguamarina|Obsidiana|Joyas';
ok(entradas.slice(0,10).map(e=>e.nombre).join('|')===originales,'Las 10 vidrieras originales conservan nombre y orden');
ok(js.includes("id:'vidriera-'+modo"),'El identificador sigue siendo vidriera-<índice>: los fondos ya elegidos no cambian');
ok(js.includes("if(tipo==='vidriera') return MDV_FONDOS_VIDRIERA.map"),'El selector de fondos sigue leyendo la tabla única');

const nuevas=["Loto zafiro", "Alba alpina", "Reino submarino", "Luna y estrellas", "Jardín esmeralda", "Pavo real imperial", "Rosetón dorado", "Mandala celeste", "Amanecer de cristal", "Claustro florido"];
ok(entradas.slice(10,20).map(e=>e.nombre).join('|')===nuevas.join('|'),'Las 10 vidrieras recuperadas están registradas con sus nombres');

const ampliacion=["Valle alpino", "Costa de fuego", "Cascada encantada", "Campos de lavanda", "Caravana del desierto", "Lago de invierno", "Puente de otoño", "Bahía tropical", "Lago a la luz de la luna", "Castillo del valle"];
ok(entradas.slice(20).map(e=>e.nombre).join('|')===ampliacion.join('|'),'Las 10 adicionales están en las posiciones 21–30');
ok(new Set(entradas.map(e=>e.ruta)).size===30,'30 rutas únicas');
for(const e of entradas){
  const p=path.join(root,e.ruta);
  ok(fs.existsSync(p),'existe el recurso '+e.ruta);
  const b=fs.readFileSync(p);
  ok(b.slice(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])),'PNG con cabecera válida: '+e.ruta);
  const w=b.readUInt32BE(16),h=b.readUInt32BE(20);
  ok(w===1672&&h===941,e.nombre+' mide 1672x941 (mide '+w+'x'+h+')');
}
ok(entradas.every(e=>e.ruta.startsWith('recursos/vidrieras/')),'Todas las vidrieras apuntan a recursos/vidrieras/');
console.log('REGRESIONES VIDRIERAS: superadas');

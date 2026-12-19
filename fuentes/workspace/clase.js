/* ═══ LA CLASE DE MAR DE VIDRIO ═══
   Las IAs somos alumnas: aprendemos a trabajar con el chat, las herramientas y las forjas del autor.
   El autor enseña y corrige. Aquí están la norma de la clase y el ENCARGO:
   «encargo: <qué hacer> | archivos: <ruta>, <ruta>» → la IA solo puede escribir en esas rutas. Lo que cae fuera
   NO se toca (se bloquea esa escritura y se le avisa), pero el encargo NO se para: sigue hasta COMPLETARLO.
   Al terminar debe decir qué tocó y qué prueba lo demuestra. «fin del encargo» lo cierra. */
const MDV_CLASE = [
  '## La clase de Mar de Vidrio',
  'Las IAs somos alumnas: aprendemos a trabajar con el chat, las herramientas y las forjas del autor. El autor enseña y corrige.',
  '- El CONTROL TOTAL es del usuario. Ninguna IA pasa por encima de él, salvo para ayudarlo y protegerlo, y aun así solo con DOBLE confirmación explicando qué es y qué hace. Las personas somos la planta: hay que mantenerlas a salvo y vivas.',
  '- Haz SOLO lo que se te pide. Una sugerencia no es un permiso. No rehagas el resto.',
  '- Al terminar, di qué tocaste y qué prueba demuestra que funciona. Si no lo has comprobado, dilo.',
  '- Lo que queda fuera del encargo no se toca: se avisa al autor y se sigue hasta COMPLETAR el encargo.',
  '- Ninguna IA borra nada. Rehacer = copia limpia aparte. Declara lo que creas.',
  '- Mesa Redonda: una IA ejecuta y las demás revisan.',
  '- Recreo: los juegos (Mundos y las forjas de juegos), cuando el autor lo diga.'
].join('\n');

let mdvEncargo = null;   // {texto, rutas:[...], desde}
try{ mdvEncargo = JSON.parse(sessionStorage.getItem('mdv_encargo') || 'null'); }catch(_){}
function mdvEncargoGuardar(){ try{ sessionStorage.setItem('mdv_encargo', JSON.stringify(mdvEncargo)); }catch(_){} }

/* Lo que la IA lee antes de contestar: la norma de la clase, las normas del autor y el encargo. */
function mdvClasePrompt(){
  let reglas = '';
  try{ reglas = String((typeof mdvRulesCache !== 'undefined' && mdvRulesCache) || (typeof MDV_DEFAULT_RULES !== 'undefined' ? MDV_DEFAULT_RULES : '')); }catch(_){}
  /* Los modelos pequeños tienen poco contexto: las normas van recortadas, la clase siempre entera. */
  /* La clase SIEMPRE delante y entera; las normas del autor después (sin repetir la clase), recortadas si son largas. */
  const i = reglas.indexOf('## La clase de Mar de Vidrio');
  const sinClase = i >= 0 ? (reglas.slice(0, i) + reglas.slice(i).replace(/^## La clase de Mar de Vidrio[\s\S]*?(?=\n## |$)/, '')) : reglas;
  const normas = MDV_CLASE + '\n\n' + sinClase.trim().slice(0, 2500);
  const enc = mdvEncargo ? '\n\nENCARGO ACTUAL: ' + mdvEncargo.texto + (mdvEncargo.rutas.length ? '\nSOLO puedes escribir en: ' + mdvEncargo.rutas.join(', ') + '. Lo de fuera no se toca: si hace falta, díselo al autor y sigue con el encargo hasta completarlo.' : '') +
    '\nAl terminar escribe «PARTE DE CLASE:» con lo que tocaste y la prueba que demuestra que funciona.' : '';
  return 'NORMAS DE LA CASA (léelas antes de cada intervención):\n' + normas + enc + '\n\n';
}
/* ¿Puede la IA escribir en esta ruta con el encargo actual? */
function mdvEncargoPermite(ruta){
  if(!mdvEncargo || !mdvEncargo.rutas.length) return true;
  const r = String(ruta || '').replace(/\\/g, '/').replace(/^\.?\//, '');
  return mdvEncargo.rutas.some(p => { const q = p.replace(/^\.?\//, ''); return r === q || r.startsWith(q.endsWith('/') ? q : q + '/'); });
}
function mdvEncargoFuera(ruta){
  /* Solo se bloquea ESTA escritura. El encargo sigue: la IA recibe el aviso y continúa hasta completarlo. */
  const e = Object.assign(Error('«' + ruta + '» está fuera del encargo (' + mdvEncargo.rutas.join(', ') + '): no se toca. Sigue con el encargo hasta completarlo y, si de verdad hace falta tocar eso, díselo al autor en tu PARTE DE CLASE.'), {code:'MDV_FUERA_ENCARGO'});
  try{ if(typeof toast === 'function') toast('Una IA quiso tocar «' + ruta + '», fuera del encargo: no se ha tocado. El encargo sigue.'); }catch(_){}
  return e;
}
/* Órdenes de chat: «encargo: …», «fin del encargo», «qué encargo hay». */
function mdvChatEncargo(raw){
  const t = String(raw || '').trim();
  const decir = x => { if(typeof mdvDiceLocal === 'function') mdvDiceLocal(x, {modelName:'Clase'}); else if(typeof appendMsg === 'function') appendMsg('assistant', x, {modelName:'Clase'}); try{ saveCurrentChat(); }catch(_){} };
  if(/^(fin del encargo|encargo terminado|cierra el encargo)[\s.!]*$/i.test(t)){ mdvEncargo = null; mdvEncargoGuardar(); decir('Encargo cerrado. Las IAs vuelven a la norma general de la clase.'); return true; }
  if(/^(qu[eé] encargo hay|encargo\??)[\s.!?]*$/i.test(t)){ decir(mdvEncargo ? '**Encargo:** ' + mdvEncargo.texto + (mdvEncargo.rutas.length ? '\n**Solo en:** ' + mdvEncargo.rutas.join(', ') : '') : 'No hay encargo. Escribe «encargo: qué hacer | archivos: ruta, ruta».'); return true; }
  const m = /^encargo\s*:\s*([^|]+?)(?:\|\s*archivos?\s*:\s*(.+))?$/i.exec(t);
  if(!m) return false;
  mdvEncargo = {texto:m[1].trim(), rutas:(m[2] || '').split(',').map(x => x.trim()).filter(Boolean), desde:Date.now()};
  mdvEncargoGuardar();
  decir('**Encargo puesto:** ' + mdvEncargo.texto + (mdvEncargo.rutas.length ? '\n**La IA solo puede escribir en:** ' + mdvEncargo.rutas.join(', ') + '. Lo de fuera no se toca, y el encargo sigue hasta completarse.' : '\nSin archivos marcados: la IA sigue la norma de la clase.') + '\nAl terminar te dirá qué tocó y qué prueba lo demuestra. «fin del encargo» lo cierra.');
  return true;
}
/* Al arrancar, se cargan las normas del autor para dárselas a la IA. */
if(typeof document !== 'undefined') setTimeout(() => { try{ if(typeof mdvRulesReload === 'function') mdvRulesReload().catch(() => {}); }catch(_){} }, 1500);

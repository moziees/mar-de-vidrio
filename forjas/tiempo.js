
/* ═══════════ TIEMPOFORGE · port de Oberon Max (forge-tiempos.js) ═══════════
   Reloj de la máquina, almanaque de mes, agenda con los ritmos textuales
   (diario/laboral/semanal) y diario — con tu modelo activo redactando la
   entrada del día y resumiendo la semana. Todo en mdv_forjas/tiempo/ → PC. */
const TF_LS = 'mdv_forjas_tiempo_v1';
const TF_RITMO = { diario: 'cada día', laboral: 'de lunes a viernes', semanal: 'cada semana' };
const TF_DIAS = ['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const TF_MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
let tfInit = false, tfVisto = null;

function tfLeer(){ try{ const d = JSON.parse(localStorage.getItem(TF_LS) || '{}'); return Object.assign({ agenda: [], diario: {}, hecho: {} }, d); }catch(_){ return { agenda: [], diario: {}, hecho: {} }; } }
function tfEscribir(d){ try{ localStorage.setItem(TF_LS, JSON.stringify(d)); }catch(_){} }
function tfDos(n){ return (n < 10 ? '0' : '') + n; }
function tfIso(d){ return d.getFullYear() + '-' + tfDos(d.getMonth() + 1) + '-' + tfDos(d.getDate()); }
function tfStat(t, tipo){ const s = document.getElementById('tfStat'); if(s){ s.textContent = t || ''; s.className = 'vg-stat' + (tipo ? ' ' + tipo : ''); } }
function tfDowIso(iso){ const d = new Date(iso + 'T12:00:00'); return (d.getDay() + 6) % 7; }

/* semana ISO 8601: lunes empieza la semana y la semana 1 es la del primer jueves */
function tfSemanaIso(d){
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const uno = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return Math.ceil((((t - uno) / 86400000) + 1) / 7);
}
function tfDiaAnio(d){ return Math.floor((d - new Date(d.getFullYear(), 0, 1)) / 86400000) + 1; }
/* fase lunar por edad sinódica desde una luna nueva conocida (6-ene-2000 18:14 UTC) */
function tfFaseLunar(d){
  const base = Date.UTC(2000, 0, 6, 18, 14);
  const edad = ((((d.getTime() - base) / 86400000) % 29.530588) + 29.530588) % 29.530588;
  let nombre = 'luna nueva', icono = '🌑', iluminada = 0;
  if (edad < 1.84566) { nombre = 'luna nueva'; icono = '🌑'; iluminada = edad / 29.530588; }
  else if (edad < 5.53699) { nombre = 'creciente'; icono = '🌒'; iluminada = (edad - 1.84566) / 3.69133 * .25 + .25; }
  else if (edad < 9.22831) { nombre = 'cuarto creciente'; icono = '🌓'; iluminada = (edad - 5.53699) / 3.69133 * .25 + .5; }
  else if (edad < 12.91963) { nombre = 'gibosa creciente'; icono = '🌔'; iluminada = (edad - 9.22831) / 3.69133 * .25 + .75; }
  else if (edad < 16.61096) { nombre = 'luna llena'; icono = '🌕'; iluminada = 1; }
  else if (edad < 20.30228) { nombre = 'gibosa menguante'; icono = '🌖'; iluminada = 1 - (edad - 16.61096) / 3.69133 * .25; }
  else if (edad < 23.99361) { nombre = 'cuarto menguante'; icono = '🌗'; iluminada = .5 - (edad - 20.30228) / 3.69133 * .25; }
  else if (edad < 27.68493) { nombre = 'menguante'; icono = '🌘'; iluminada = .25 - (edad - 23.99361) / 3.69133 * .25; }
  return { edad: edad, nombre: nombre, icono: icono, iluminada: Math.round(Math.max(0, Math.min(1, iluminada)) * 100) };
}

/* el reloj de la máquina: port del concepto de forge.reloj */
function tfPintaReloj(){
  const caja = document.getElementById('tfReloj'); if(!caja) return;
  const hoy = new Date();
  const dow = (hoy.getDay() + 6) % 7;
  const deNoche = hoy.getHours() >= 21 || hoy.getHours() < 7;
  const paraFinde = dow <= 4 ? (5 - dow) + ' día(s)' : dow === 5 ? '0 — ¡es sábado!' : '0 — ¡es domingo!';
  const zona = (Intl.DateTimeFormat().resolvedOptions().timeZone || 'zona local');
  const desfase = -hoy.getTimezoneOffset() / 60;
  caja.innerHTML = '<b>' + TF_DIAS[dow] + ', ' + hoy.getDate() + ' de ' + TF_MESES[hoy.getMonth()] + ' de ' + hoy.getFullYear() + '</b>'
    + '<small>' + tfDos(hoy.getHours()) + ':' + tfDos(hoy.getMinutes()) + ':' + tfDos(hoy.getSeconds()) + ' · ' + (deNoche ? 'es de noche (21-7 h)' : 'es de día') + ' · para el fin de semana quedan ' + paraFinde + '</small>'
    + '<small>' + zona + ' · UTC' + (desfase >= 0 ? '+' : '') + desfase + '</small>';
  const datos = document.getElementById('tfDatos');
  if(datos){
    const bisiesto = (hoy.getFullYear() % 4 === 0 && hoy.getFullYear() % 100 !== 0) || hoy.getFullYear() % 400 === 0;
    const fin = new Date(hoy.getFullYear() + 1, 0, 1);
    const paraFin = Math.ceil((fin - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 86400000);
    let est = '';
    try {
      if (typeof tfEstaciones === 'function') {
        const ests = tfEstaciones(hoy.getFullYear()).concat(tfEstaciones(hoy.getFullYear() + 1));
        const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
        const prox = ests.filter(e => new Date(hoy.getFullYear(), e.mes, e.dia) >= base).sort((a, b) => (a.mes - base.getMonth()) || (a.dia - base.getDate()))[0];
        if (prox) est = '<div class="tf-dato" title="' + prox.nombre + '"><span class="k">Estación</span><span class="v">' + prox.nombre + ' · ' + Math.round((new Date(hoy.getFullYear(), prox.mes, prox.dia) - base) / 86400000) + ' d</span></div>';
      }
    } catch (e) { }
    datos.innerHTML = '<div class="tf-dato"><span class="k">Semana ISO</span><span class="v">' + tfSemanaIso(hoy) + '</span></div>'
      + '<div class="tf-dato"><span class="k">Día del año</span><span class="v">' + tfDiaAnio(hoy) + ' / ' + (bisiesto ? 366 : 365) + '</span></div>'
      + '<div class="tf-dato"><span class="k">Para fin de año</span><span class="v">' + paraFin + ' días</span></div>'
      + est;
  }
}

/* almanaque de mes: port del concepto de forge.almanaque, con eventos marcados */
let tfDiaSel = null;
function tfPintaCal(){
  const caja = document.getElementById('tfCal'); if(!caja) return;
  const d = tfVisto || { a: new Date().getFullYear(), m: new Date().getMonth() + 1 };
  document.getElementById('tfMesNom').textContent = TF_MESES[d.m - 1] + ' ' + d.a;
  const lunaMes = tfFaseLunar(new Date(d.a, d.m - 1, 15));
  const chipLuna = document.getElementById('tfLunaMes');
  if(chipLuna) chipLuna.textContent = lunaMes.icono + ' ' + lunaMes.nombre;
  const datos = tfLeer();
  const diasMes = new Date(d.a, d.m, 0).getDate();
  const primerDow = tfDowIso(d.a + '-' + tfDos(d.m) + '-01');
  const hoyIso = tfIso(new Date());
  const diasConEv = new Set();
  datos.agenda.forEach(ev => {
    for(let dd = 1; dd <= diasMes; dd++){
      const iso = d.a + '-' + tfDos(d.m) + '-' + tfDos(dd);
      if(tfEvAplicaHoy(ev, iso)) diasConEv.add(dd);
    }
  });
  let html = TF_DIAS.map(x => '<div class="cab">' + x.slice(0,2) + '</div>').join('');
  for(let i = 0; i < primerDow; i++) html += '<div class="dia vacio"></div>';
  for(let dd = 1; dd <= diasMes; dd++){
    const iso = d.a + '-' + tfDos(d.m) + '-' + tfDos(dd);
    html += '<div class="dia' + (iso === hoyIso ? ' hoy' : '') + (diasConEv.has(dd) ? ' ev' : '') + (iso === tfDiaSel ? ' sel' : '') + '" data-iso="' + iso + '">' + dd + '</div>';
  }
  caja.innerHTML = html;
  Array.prototype.forEach.call(caja.querySelectorAll('.dia[data-iso]'), el => {
    el.addEventListener('click', () => { tfDiaSel = el.getAttribute('data-iso'); tfPintaCal(); tfPintaDia(); });
  });
  tfPintaDia();
}

function tfPintaDia(){
  const tit = document.getElementById('tfCalDiaTit'), caja = document.getElementById('tfCalDia');
  if(!tit || !caja) return;
  if(!tfDiaSel){ tit.hidden = true; caja.innerHTML = ''; return; }
  const datos = tfLeer();
  const dow = tfDowIso(tfDiaSel);
  const evs = datos.agenda.filter(ev => tfEvAplicaHoy(ev, tfDiaSel)).sort((a, b) => String(a.hora || '99:99').localeCompare(String(b.hora || '99:99')));
  tit.hidden = false;
  tit.textContent = 'Eventos del ' + TF_DIAS[dow] + ' ' + tfDiaSel;
  caja.innerHTML = '';
  if(!evs.length){
    caja.innerHTML = '<div class="nf-vacio" style="font-size:12px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:8px;text-align:center">Sin eventos ese día.</div>';
    return;
  }
  evs.forEach(ev => {
    const f = document.createElement('div'); f.className = 'tf-ev';
    f.innerHTML = '<span class="th">' + (ev.hora || '—') + '</span><span class="tt">' + String(ev.titulo).replace(/</g, '&lt;') + '</span><span class="tr">' + (ev.ritmo === 'solo' ? 'una vez' : TF_RITMO[ev.ritmo] || ev.ritmo) + '</span>';
    caja.appendChild(f);
  });
}

/* ¿aplica este evento a esa fecha? — ritmos textuales de forge-tiempos.js */
function tfEvAplicaHoy(ev, iso){
  if(ev.ritmo === 'solo') return ev.fecha === iso;
  if(ev.ritmo === 'diario') return true;
  const dow = tfDowIso(iso);
  if(ev.ritmo === 'laboral') return dow <= 4;
  if(ev.ritmo === 'semanal') return dow === tfDowIso(ev.fecha);
  return false;
}

function tfPintaAgenda(){
  const caja = document.getElementById('tfAgenda'); if(!caja) return;
  const datos = tfLeer();
  const hoyIso = tfIso(new Date());
  const ahora = new Date();
  const hoyMin = ahora.getHours() * 60 + ahora.getMinutes();
  const deHoy = datos.agenda.filter(ev => tfEvAplicaHoy(ev, hoyIso))
    .sort((a, b) => String(a.hora || '99:99').localeCompare(String(b.hora || '99:99')));
  caja.innerHTML = '';
  if(!deHoy.length){ caja.innerHTML = '<div class="nf-vacio" style="font-size:12px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:10px;text-align:center">Nada en la agenda de hoy. Apunta algo arriba.</div>'; return; }
  let proximo = null;
  deHoy.forEach(ev => {
    const clave = hoyIso + '_' + ev.id;
    const hecha = !!datos.hecho[clave];
    const fila = document.createElement('div');
    fila.className = 'tf-ev' + (hecha ? ' hecha' : '');
    const mins = ev.hora ? (+ev.hora.slice(0,2)) * 60 + (+ev.hora.slice(3,5)) - hoyMin : null;
    const dentroTxt = (!hecha && mins != null && mins > 0 && (proximo === null)) ? '<span class="sig">dentro de ' + (mins >= 60 ? Math.floor(mins/60) + ' h ' + tfDos(mins%60) + ' m' : mins + ' min') + '</span>' : '';
    if(dentroTxt) proximo = ev;
    fila.innerHTML = '<span class="th">' + (ev.hora || '—') + '</span><span class="tt">' + ev.titulo.replace(/</g,'&lt;') + '</span>' + dentroTxt + '<span class="tr">' + (ev.ritmo === 'solo' ? 'una vez' : TF_RITMO[ev.ritmo] || ev.ritmo) + '</span>';
    const chk = document.createElement('button'); chk.className = 'nf-mini'; chk.type = 'button'; chk.textContent = hecha ? '↺' : '✓'; chk.title = hecha ? 'Marcar sin hacer' : 'Hecho';
    chk.addEventListener('click', () => { const d2 = tfLeer(); if(hecha) delete d2.hecho[clave]; else d2.hecho[clave] = true; tfEscribir(d2); tfPintaAgenda(); tfPintaCal(); });
    fila.appendChild(chk);
    const del = document.createElement('button'); del.className = 'nf-mini'; del.type = 'button'; del.textContent = '🗑'; del.title = 'Borrar de la agenda';
    del.addEventListener('click', () => { const d2 = tfLeer(); d2.agenda = d2.agenda.filter(x => x.id !== ev.id); delete d2.hecho[clave]; tfEscribir(d2); tfPintaAgenda(); tfPintaCal(); });
    fila.appendChild(del);
    caja.appendChild(fila);
  });
}

function tfCuenta(){
  const v = document.getElementById('tfCuentaHasta').value;
  const caja = document.getElementById('tfCuentaRes');
  if(!caja) return;
  if(!v){ caja.textContent = 'Escribe una fecha.'; return; }
  const objetivo = new Date(v);
  if(isNaN(objetivo)){ caja.textContent = 'Fecha no válida.'; return; }
  const ms = objetivo - Date.now(), abs = Math.abs(ms);
  const dias = Math.floor(abs / 86400000), horas = Math.floor((abs % 86400000) / 3600000), mins = Math.floor((abs % 3600000) / 60000), segs = Math.floor((abs % 60000) / 1000);
  caja.textContent = (ms >= 0 ? 'Faltan ' : 'Hacen ') + dias + ' d · ' + horas + ' h · ' + mins + ' min · ' + segs + ' s';
}

function tfAdd(){
  const txt = document.getElementById('tfEvTexto').value.trim();
  if(!txt){ tfStat('Escribe primero qué hay que hacer.', 'err'); return; }
  const hora = document.getElementById('tfEvHora').value || '';
  const ritmo = document.getElementById('tfEvRitmo').value;
  const d = tfLeer();
  d.agenda.push({ id: 't' + Date.now().toString(36), titulo: txt.slice(0,80), hora, ritmo, fecha: tfIso(new Date()) });
  tfEscribir(d);
  document.getElementById('tfEvTexto').value = '';
  tfPintaAgenda(); tfPintaCal();
  tfStat('Apuntado: «' + txt + '» · ' + (ritmo === 'solo' ? 'una vez' : TF_RITMO[ritmo]));
}

/* diario con tu modelo activo — reutiliza nfIA (con anti-cortes) */
async function tfRedactar(){
  const notas = document.getElementById('tfNotas').value.trim();
  if(!notas){ tfStat('Apunta unas notas del día y las convierto en entrada.', 'err'); return; }
  const hoyIso = tfIso(new Date());
  const dow = tfDowIso(hoyIso);
  const agendaHoy = tfLeer().agenda.filter(ev => tfEvAplicaHoy(ev, hoyIso)).map(ev => '- ' + (ev.hora || '—') + ' ' + ev.titulo).join('\n') || '(sin eventos)';
  tfStat('✍️ ' + ((forjaModeloActual() && (forjaModeloActual().name || forjaModeloActual().id)) || '') + ' está redactando tu día…');
  try{
    const r = await nfIA([{ role:'user', content:
      'Hoy es ' + TF_DIAS[dow] + ' ' + hoyIso + '. Mi agenda de hoy era:\n' + agendaHoy +
      '\nMis notas rápidas del día:\n' + notas +
      '\n\nRedacta la entrada del diario de hoy en primera persona, tono natural y cálido, 120-180 palabras, en español, sin títulos ni encabezados. Devuelve sólo el texto de la entrada.' }]);
    if(r && r.trim()){
      document.getElementById('tfEntrada').value = r.trim();
      tfStat('Entrada redactada: revísala y guárdala.');
      toast('TiempoForge: entrada del diario lista');
    } else tfStat('El modelo no devolvió texto.', 'err');
  }catch(e){ tfStat('Falló la redacción: ' + ((e && e.message) || e), 'err'); }
}

function tfGuardarDiario(){
  const entrada = document.getElementById('tfEntrada').value.trim();
  if(!entrada){ tfStat('No hay entrada que guardar.', 'err'); return; }
  const d = tfLeer();
  d.diario[tfIso(new Date())] = entrada;
  tfEscribir(d);
  tfListaDiario();
  tfStat('Entrada guardada: ' + tfIso(new Date()));
  toast('TiempoForge: entrada del diario guardada');
}

async function tfResumenSemana(){
  const d = tfLeer();
  const hoy = new Date();
  const dias = [];
  for(let i = 6; i >= 0; i--){ const f = new Date(hoy); f.setDate(hoy.getDate() - i); dias.push(tfIso(f)); }
  const entradas = dias.filter(x => d.diario[x]).map(x => x + ': ' + d.diario[x].slice(0, 400)).join('\n\n') || '(no hay entradas esta semana)';
  const agendaTxt = d.agenda.slice(0, 30).map(ev => '- ' + ev.titulo + ' (' + (ev.ritmo === 'solo' ? 'una vez' : TF_RITMO[ev.ritmo]) + ')').join('\n') || '(agenda vacía)';
  tfStat('🔮 Resumiendo tu semana con ' + ((forjaModeloActual() && (forjaModeloActual().name || forjaModeloActual().id)) || '') + '…');
  try{
    const r = await nfIA([{ role:'user', content:
      'Estas son las entradas del diario de mi última semana:\n' + entradas +
      '\n\nY mi agenda habitual:\n' + agendaTxt +
      '\n\nHazme un resumen breve de mi semana en español (máximo 150 palabras): qué ha marcado mis días, un patrón que hayas visto y UNA sugerencia concreta para la próxima semana. Devuelve sólo el texto.' }]);
    if(r && r.trim()){
      document.getElementById('tfEntrada').value = r.trim();
      tfStat('Resumen semanal listo (no se guarda solo: cópialo o guárdalo como entrada si quieres).');
      toast('TiempoForge: resumen de la semana listo');
    } else tfStat('El modelo no devolvió texto.', 'err');
  }catch(e){ tfStat('Falló el resumen: ' + ((e && e.message) || e), 'err'); }
}


window.tfImportarPortable=function(d){if(!d||d.schema!=='mdv-tiempoforge-v1')throw Error('Paquete TiempoForge no válido.');const a=tfLeer(),ids=new Set(a.agenda.map(x=>x.id));for(const ev of (d.agenda||[]))if(ev?.id&&!ids.has(ev.id)){a.agenda.push(ev);ids.add(ev.id)}Object.assign(a.diario,d.diario||{});Object.assign(a.hecho,d.hecho||{});tfEscribir(a);tfPintaAgenda();tfPintaCal();tfListaDiario();tfStat('TiempoForge importado y fusionado sin borrar lo existente.');return true};
function tfPortable(){const d=tfLeer();return {schema:'mdv-tiempoforge-v1',id:'tiempo:'+new Date().toISOString().slice(0,10),creado:new Date().toISOString(),agenda:d.agenda,diario:d.diario,hecho:d.hecho,sourceRef:{kind:'tiempoforge',id:'tiempo:'+new Date().toISOString().slice(0,10)}}}
async function tfGaleria(){const d=tfPortable();if(typeof galGuardar!=='function')throw Error('Galería no disponible.');return galGuardar({kind:'text',blob:new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),nombre:'tiempoforge-'+tfIso(new Date())+'.json',prov:'TiempoForge',sourceRef:d.sourceRef,schema:d.schema})}
async function tfP2P(){const d=tfPortable();if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}),'tiempoforge-'+tfIso(new Date())+'.json','application/json',{sourceRef:d.sourceRef})}
async function tfRedes(){const d=tfLeer(),hoy=tfIso(new Date()),entrada=d.diario[hoy]||document.getElementById('tfEntrada')?.value.trim()||'',agenda=d.agenda.filter(ev=>tfEvAplicaHoy(ev,hoy));if(!entrada&&!agenda.length)throw Error('No hay contenido de hoy para publicar.');const texto='🕰 TiempoForge · '+hoy+(agenda.length?'\n\nAgenda:\n'+agenda.map(x=>'• '+(x.hora||'—')+' '+x.titulo).join('\n'):'')+(entrada?'\n\n'+entrada:'');if(typeof redPublicar!=='function')throw Error('Redes no disponibles.');const post=await redPublicar(texto,'muro',{tema:'TiempoForge',fecha:hoy},crypto.randomUUID());redPinta?.();redSocialDifundir?.(post);return post}
function tfMontarAcciones(){const host=document.getElementById('tfStat');if(!host||document.getElementById('tfAcciones'))return;const bar=document.createElement('div');bar.id='tfAcciones';bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:6px 0';const add=(t,fn)=>{const b=document.createElement('button');b.className='nf-mini';b.type='button';b.textContent=t;b.onclick=()=>Promise.resolve(fn()).then(()=>tfStat(t+' · listo')).catch(e=>tfStat(e.message,'err'));bar.appendChild(b)};add('Exportar a Galería',tfGaleria);add('Enviar P2P',tfP2P);add('Publicar hoy',tfRedes);host.insertAdjacentElement('afterend',bar)}

async function tfAlPC(){
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» y vuelve a intentarlo', 'err'); return; }
  const d = tfLeer();
  const hoyIso = tfIso(new Date());
  try{
    await wsRawWrite('mdv_forjas/tiempo/agenda.json', JSON.stringify({ exportado: new Date().toLocaleString(), ritmos: TF_RITMO, agenda: d.agenda }, null, 2));
    if(d.diario[hoyIso]) await wsRawWrite('mdv_forjas/tiempo/diario/' + hoyIso + '.md', '# Diario ' + hoyIso + '\n\n' + d.diario[hoyIso]);
    tfStat('→ PC: mdv_forjas/tiempo/ (agenda.json' + (d.diario[hoyIso] ? ' + diario de hoy' : '') + ')');
    toast('TiempoForge: guardado en tu PC');
  }catch(e){ tfStat('No se pudo escribir en el PC: ' + ((e && e.message) || e), 'err'); }
}

function tfListaDiario(){
  const caja = document.getElementById('tfDiarioLista'); if(!caja) return;
  caja.innerHTML = '';
  const d = tfLeer();
  const claves = Object.keys(d.diario).sort().reverse();
  if(!claves.length){ caja.innerHTML = '<div class="nf-vacio" style="font-size:12px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:10px;text-align:center">Todavía no hay entradas.</div>'; return; }
  claves.forEach(fecha => {
    const fila = document.createElement('div'); fila.className = 'vg-guardado';
    const b = document.createElement('button'); b.className = 'vg-abrir'; b.type = 'button';
    b.innerHTML = '<b>📓 ' + fecha + '</b><small>' + ((d.diario[fecha].match(/\S+/g) || []).length) + ' palabras</small>';
    b.addEventListener('click', () => { document.getElementById('tfEntrada').value = d.diario[fecha]; tfStat('Entrada del ' + fecha + ' cargada.'); });
    fila.appendChild(b);
    const md = document.createElement('button'); md.className = 'nf-mini'; md.type = 'button'; md.textContent = '⬇ .md'; md.title = 'Descargar esta entrada';
    md.addEventListener('click', () => {
      const blob = new Blob(['# Diario ' + fecha + '\n\n' + d.diario[fecha]], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'diario-' + fecha + '.md'; a.style.display = 'none';
      document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 4000);
    });
    fila.appendChild(md);
    const del = document.createElement('button'); del.className = 'nf-mini'; del.type = 'button'; del.textContent = '🗑';
    del.addEventListener('click', () => { const d2 = tfLeer(); delete d2.diario[fecha]; tfEscribir(d2); tfListaDiario(); });
    fila.appendChild(del);
    caja.appendChild(fila);
  });
}

function initTf(){
  if(tfInit) return;
  if(!document.getElementById('tfRaiz')) return;
  tfInit = true;
  document.getElementById('tfBtnAdd').addEventListener('click', tfAdd);
  document.getElementById('tfEvTexto').addEventListener('keydown', e => { if(e.key === 'Enter') tfAdd(); });
  document.getElementById('tfBtnRedactar').addEventListener('click', tfRedactar);
  document.getElementById('tfBtnDiario').addEventListener('click', tfGuardarDiario);
  document.getElementById('tfBtnSemana').addEventListener('click', tfResumenSemana);
  document.getElementById('tfBtnPC').addEventListener('click', tfAlPC);
  document.getElementById('tfMesAnt').addEventListener('click', () => { const d = tfVisto || { a: new Date().getFullYear(), m: new Date().getMonth() + 1 }; d.m--; if(d.m < 1){ d.m = 12; d.a--; } tfVisto = d; tfPintaCal(); });
  document.getElementById('tfMesSig').addEventListener('click', () => { const d = tfVisto || { a: new Date().getFullYear(), m: new Date().getMonth() + 1 }; d.m++; if(d.m > 12){ d.m = 1; d.a++; } tfVisto = d; tfPintaCal(); });
  document.getElementById('tfMesHoy').addEventListener('click', () => { tfVisto = null; tfPintaCal(); });
  document.getElementById('tfBtnCuenta').addEventListener('click', tfCuenta);
  const cuenta = document.getElementById('tfCuentaHasta');
  if(cuenta && !cuenta.value){ const f = new Date(Date.now() + 86400000); cuenta.value = tfIso(f) + 'T' + tfDos(f.getHours()) + ':' + tfDos(f.getMinutes()); }
  tfMontarAcciones(); tfPintaReloj(); tfPintaCal(); tfPintaAgenda(); tfListaDiario();
  clearInterval(window._tfRelojT); window._tfRelojT = setInterval(() => { if(!document.getElementById('tfRaiz').hidden) tfPintaReloj(); }, 1000);
}
/* engancha TiempoForge al render de la sección (tercera capa sobre renderForjas) */
(function(){
  try{
    const prev = renderForjas;
    renderForjas = function(){ prev(); initTf(); };
  }catch(e){ console.warn('tf·hook:', e); }
})();

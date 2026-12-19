
/* ═══════════ TIEMPOFORGE v2 · almanaque completo ═══════════
   Sobre la v1: fases lunares por día (ciclo sinódico real), equinoccios y
   solsticios (polinomios estándar), guía de siembra/cosecha (tradición del
   calendario lunar), fiestas y festividades (fijas + Pascua de Meeus) y
   recordatorios que avisan a su hora. Todo en el mismo bloque local. */
const TF_LUNA_SINODICA = 29.530588853;
const TF_LUNA_EPOCA = Date.UTC(2000, 0, 6, 18, 14); /* luna nueva de referencia */
function tfLunaEdad(d){
  const ms = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()) - TF_LUNA_EPOCA;
  let edad = (ms / 86400000) % TF_LUNA_SINODICA;
  if(edad < 0) edad += TF_LUNA_SINODICA;
  return edad;
}
function tfLunaFase(edad){
  const g = edad / TF_LUNA_SINODICA * 8;
  const fases = [
    [0.5, 5.5, '🌑', 'Luna nueva', 'planificar y preparar la tierra'],
    [5.5, 8.5, '🌒', 'Creciente', 'siembra de hoja (lechuga, espinaca, acelga)'],
    [8.5, 11.5, '🌓', 'Cuarto creciente', 'siembra de fruto (tomate, pimiento, calabaza)'],
    [11.5, 14.5, '🌔', 'Gibosa creciente', 'siembra de fruto y trasplantes'],
    [14.5, 17.5, '🌕', 'Luna llena', 'cosechar y recoger semillas; máxima energía'],
    [17.5, 20.5, '🌖', 'Gibosa menguante', 'cosecha de raíz; poda'],
    [20.5, 23.5, '🌗', 'Cuarto menguante', 'siembra de raíz (zanahoria, cebolla, patata)'],
    [23.5, 26.5, '🌘', 'Menguante', 'abonar, podar y limpiar el huerto'],
    [26.5, 29.5, '🌑', 'Luna nueva', 'descanso del huerto'],
  ];
  for(const [a, b, ico, nom, labor] of fases) if(edad >= a && edad < b) return { ico, nombre: nom, labor };
  return fases[0];
}
function tfLunaIlum(edad){ return Math.round((1 - Math.cos(2 * Math.PI * edad / TF_LUNA_SINODICA)) / 2 * 100); }

/* estaciones: polinomios estándar de equinoccios/solsticios (1980-2119, ±2 min) */
function tfEstaciones(anio){
  const Y = (anio - 2000) / 1000;
  const jde = [
    2451623.80984 + 365242.37404 * Y + 0.05169 * Y * Y - 0.00411 * Y * Y * Y - 0.00057 * Y * Y * Y * Y, /* marzo · equinoccio */
    2451716.56767 + 365241.62603 * Y + 0.00325 * Y * Y + 0.00888 * Y * Y * Y + 0.00030 * Y * Y * Y * Y, /* junio · solsticio */
    2451810.21715 + 365242.01767 * Y - 0.11575 * Y * Y + 0.00337 * Y * Y * Y + 0.00078 * Y * Y * Y * Y, /* septiembre · equinoccio */
    2451900.05952 + 365242.74049 * Y - 0.06223 * Y * Y - 0.00823 * Y * Y * Y + 0.00032 * Y * Y * Y * Y, /* diciembre · solsticio */
  ];
  return jde.map((jd, i) => {
    const ms = (jd - 2440587.5) * 86400000;
    const d = new Date(ms + (new Date().getTimezoneOffset() * 60000)); /* llevarlo a fecha local del día */
    return { i, d, jd };
  }).map((x, i) => ({
    i,
    mes: x.d.getUTCMonth(),
    dia: x.d.getUTCDate(),
    hora: x.d.getUTCHours(),
    nombre: ['Equinoccio de marzo (primavera)', 'Solsticio de junio (verano)', 'Equinoccio de septiembre (otoño)', 'Solsticio de diciembre (invierno)'][i],
  }));
}

/* Pascua (Meeus/Jones/Butcher) → Carnaval, Semana Santa, Ascensión, Pentecostés */
function tfPascua(anio){
  const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - g - 15) % 30;
  const i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(anio, mes - 1, dia);
}
function tfDesdePascua(p, dias){ const d = new Date(p); d.setDate(p.getDate() + dias); return d; }
function tfFestividades(anio){
  const fijas = [
    ['01-01', 'Año Nuevo'], ['01-06', 'Reyes Magos'], ['02-14', 'San Valentín'],
    ['03-08', 'Día Internacional de la Mujer'], ['04-22', 'Día de la Tierra'],
    ['05-01', 'Día del Trabajo'], ['05-15', 'San Isidro Labrador (fiesta del campo)'],
    ['06-21', 'Noche de San Juan (hoguera del verano)'], ['06-24', 'San Juan'],
    ['07-25', 'Santiago'], ['08-15', 'Asunción'], ['09-08', 'Natividad de la Virgen'],
    ['10-31', 'Víspera de Todos los Santos'], ['11-01', 'Todos los Santos'], ['11-02', 'Día de los Difuntos'],
    ['12-06', 'Constitución'], ['12-08', 'Inmaculada'], ['12-22', 'Sorteo de Navidad'],
    ['12-24', 'Nochebuena'], ['12-25', 'Navidad'], ['12-28', 'Santos Inocentes'], ['12-31', 'Fin de año'],
    ['01-20', 'Día de Martin Luther King'], ['02-11', 'Día de la Mujer y la Niña en la Ciencia'],
    ['03-21', 'Día de la Poesía'], ['04-23', 'Día del Libro (y de Cervantes y Shakespeare)'],
    ['05-04', 'Star Wars (que la fuerza te acompañe)'], ['06-05', 'Día del Medio Ambiente'],
    ['08-12', 'Día de la Juventud'], ['09-21', 'Día Internacional de la Paz'],
    ['10-16', 'Día de la Alimentación'], ['11-19', 'Día del Hombre'], ['12-10', 'Día de los Derechos Humanos'],
  ];
  const p = tfPascua(anio);
  const moviles = [
    [tfDesdePascua(p, -47), 'Carnaval'],
    [tfDesdePascua(p, -46), 'Miércoles de Ceniza'],
    [tfDesdePascua(p, -7), 'Domingo de Ramos'],
    [tfDesdePascua(p, -3), 'Jueves Santo'],
    [tfDesdePascua(p, -2), 'Viernes Santo'],
    [p, 'Domingo de Resurrección (Pascua)'],
    [tfDesdePascua(p, 1), 'Lunes de Pascua'],
    [tfDesdePascua(p, 39), 'Ascensión'],
    [tfDesdePascua(p, 49), 'Pentecostés'],
    [tfDesdePascua(p, 60), 'Corpus Christi'],
  ];
  const mapa = {};
  fijas.forEach(([md, nom]) => { const [m, dd] = md.split('-'); mapa[anio + '-' + m + '-' + dd] = mapa[anio + '-' + m + '-' + dd] || []; mapa[anio + '-' + m + '-' + dd].push(nom); });
  moviles.forEach(([d, nom]) => { const clave = tfIso(d); mapa[clave] = mapa[clave] || []; mapa[clave].push(nom); });
  tfEstaciones(anio).forEach(est => { const clave = anio + '-' + tfDos(est.mes + 1) + '-' + tfDos(est.dia); mapa[clave] = mapa[clave] || []; mapa[clave].push(est.nombre); });
  return mapa;
}

/* ---------- pintado v2: reloj con fase + huerto, calendario con lunas y fiestas ---------- */
const _tfPintaRelojV1 = tfPintaReloj;
tfPintaReloj = function(){
  _tfPintaRelojV1();
  const caja = document.getElementById('tfReloj'); if(!caja) return;
  const edad = tfLunaEdad(new Date());
  const fase = tfLunaFase(edad);
  const hoy = new Date();
  const ests = tfEstaciones(hoy.getFullYear()).concat(tfEstaciones(hoy.getFullYear() + 1));
  const prox = ests.filter(e => new Date(hoy.getFullYear(), e.mes, e.dia) >= new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()))
    .sort((a, b) => (a.mes - hoy.getMonth()) || (a.dia - hoy.getDate()))[0] || ests[0];
  const diasPara = Math.round((new Date(hoy.getFullYear(), prox.mes, prox.dia) - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 86400000);
  const small = caja.querySelector('small');
  if(small) small.innerHTML = small.textContent + ' · ' + fase.ico + ' <b>' + fase.nombre + '</b> (' + tfLunaIlum(edad) + '% iluminada) · huerto: ' + fase.labor
    + '<br>📅 próximo: ' + prox.nombre + ' en ' + diasPara + ' día(s)';
};

const _tfPintaCalV1 = tfPintaCal;
tfPintaCal = function(){
  _tfPintaCalV1();
  const caja = document.getElementById('tfCal'); if(!caja) return;
  const d = tfVisto || { a: new Date().getFullYear(), m: new Date().getMonth() + 1 };
  const diasMes = new Date(d.a, d.m, 0).getDate();
  const celdas = caja.querySelectorAll('.dia:not(.vacio)');
  const festivos = tfFestividades(d.a);
  let lista = [];
  for(let dd = 1; dd <= diasMes; dd++){
    const iso = d.a + '-' + tfDos(d.m) + '-' + tfDos(dd);
    const celda = celdas[dd - 1];
    if(!celda) continue;
    const edad = tfLunaEdad(new Date(d.a, d.m - 1, dd, 12));
    const ico = tfLunaFase(edad).ico;
    const fiestas = festivos[iso] || [];
    celda.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:0;padding:3px 0 2px';
    celda.title = ico + ' ' + tfLunaFase(edad).nombre + (fiestas.length ? ' · ' + fiestas.join(' · ') : '');
    if(fiestas.length) celda.style.background = 'rgba(245,158,11,0.25)';
    celda.innerHTML = '<span style="font-size:10.5px;line-height:1">' + dd + '</span><span style="font-size:9px;line-height:1.1">' + (fiestas.length ? '🎉' : '') + ico + '</span>';
    if(fiestas.length) lista.push({ dia: dd, nom: fiestas.join(' + ') });
  }
  /* caja de fiestas del mes + guía de estación */
  let extra = document.getElementById('tfExtra');
  if(!extra){
    extra = document.createElement('div');
    extra.id = 'tfExtra';
    const nav = document.getElementById('tfMesNom');
    if(nav && nav.parentElement) nav.parentElement.insertAdjacentElement('afterend', extra);
  }
  if(extra){
    const festivoTxt = lista.length ? lista.map(f => f.dia + ': ' + f.nom).join('<br>') : 'Este mes no hay fiestas marcadas.';
    const edadHoy = tfLunaEdad(new Date());
    extra.innerHTML = '<div style="font-size:11px;line-height:1.5;background:var(--bg-hover);border-radius:9px;padding:8px 10px;margin-top:4px">'
      + '<b style="font-size:10px;letter-spacing:.5px;text-transform:uppercase;color:var(--text-muted)">Fiestas y estaciones del mes</b><br>' + festivoTxt
      + '<br><b style="font-size:10px;letter-spacing:.5px;text-transform:uppercase;color:var(--text-muted)">🧑‍🌾 Tradición del calendario lunar de siembra</b><br>'
      + 'Luna creciente (nueva→llena): siembra de <b>hoja y fruto</b>, es buen momento para trasplantar. Luna menguante (llena→nueva): siembra de <b>raíz y bulbo</b>, poda, abono y cosecha. Hoy: ' + tfLunaFase(edadHoy).ico + ' <b>' + tfLunaFase(edadHoy).nombre + '</b> → ' + tfLunaFase(edadHoy).labor + '.'
      + '</div>';
  }
};

/* ---------- recordatorios: la agenda avisa a su hora ---------- */
const _tfPintaAgendaV1 = tfPintaAgenda;
tfPintaAgenda = function(){
  _tfPintaAgendaV1();
  const caja = document.getElementById('tfAgenda'); if(!caja) return;
  const hoyIso = tfIso(new Date());
  const datos = tfLeer();
  caja.querySelectorAll('.tf-ev').forEach((fila, idx) => {
    const ev = datos.agenda.filter(e => tfEvAplicaHoy(e, hoyIso)).sort((a, b) => String(a.hora || '99:99').localeCompare(String(b.hora || '99:99')))[idx];
    if(!ev) return;
    const bell = document.createElement('button');
    bell.className = 'nf-mini'; bell.type = 'button';
    bell.textContent = ev.avisar ? '🔔' : '🔕';
    bell.title = ev.avisar ? 'Recordatorio activado (avisa a su hora)' : 'Activar recordatorio a su hora';
    bell.addEventListener('click', () => {
      const d2 = tfLeer();
      const e2 = d2.agenda.find(x => x.id === ev.id);
      if(e2) e2.avisar = !e2.avisar;
      tfEscribir(d2); tfPintaAgenda();
    });
    fila.insertBefore(bell, fila.querySelector('.tr') || fila.lastChild);
  });
};
window._tfAvisados = window._tfAvisados || new Set();
setInterval(() => {
  const caja = document.getElementById('tfAgenda');
  if(!caja || document.getElementById('tfRaiz').hidden) return;
  const ahora = new Date();
  const hhmm = tfDos(ahora.getHours()) + ':' + tfDos(ahora.getMinutes());
  const hoyIso = tfIso(ahora);
  const datos = tfLeer();
  datos.agenda.filter(ev => ev.avisar && ev.hora === hhmm && tfEvAplicaHoy(ev, hoyIso) && !datos.hecho[hoyIso + '_' + ev.id] && !window._tfAvisados.has(hoyIso + '_' + ev.id + '_' + hhmm))
    .forEach(ev => {
      window._tfAvisados.add(hoyIso + '_' + ev.id + '_' + hhmm);
      try{ toast('⏰ Recordatorio: ' + ev.titulo); }catch(_){}
      try{ vgBeep(880, 0.15); setTimeout(() => vgBeep(1108, 0.2), 180); }catch(_){}
    });
}, 15000);

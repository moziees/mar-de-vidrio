
/* Consulta de versiones publicadas. Los motores configurados se mantienen. */
const MDV_ACTUALIZABLES = [
  { nombre: 'tesseract.js (OCR de Ojos)', repo: 'tesseract.js', actual: 'v7', rango: true },
  { nombre: 'mp4-muxer (vídeo del Estudio)', repo: 'mp4-muxer', actual: 'v5', rango: true },
  { nombre: 'lamejs (audio en memoria)', repo: 'lamejs', actual: '1.2.1' },
  { nombre: 'pdf.js (lector de PDF)', repo: 'pdfjs-dist', actual: '6.5.438' },
  { nombre: 'pyodide (consola Python/SQLite/zip)', repo: 'pyodide', actual: '0.26.4' },
  { nombre: 'three.js (por si vuelve el 3D)', repo: 'three', sinUso: true },
];
function mdvVerNum(v){ return String(v || '').replace(/^[vVrR]/, '').split(/[.+-]/).map(x => parseInt(x, 10) || 0); }
function mdvVerCmp(a, b){
  const A = mdvVerNum(a), B = mdvVerNum(b);
  for(let i = 0; i < Math.max(A.length, B.length); i++){
    const x = A[i] || 0, y = B[i] || 0;
    if(x !== y) return x > y ? 1 : -1;
  }
  return 0;
}
async function mdvBuscarNovedades(){
  const caja = document.getElementById('mdvNov');
  if(!caja) return;
  // Conservar las líneas de tendencia HF (🤗) si ya están; solo renovamos el bloque de librerías
  const hfKeep = [];
  [...caja.children].forEach(el => {
    if(el.textContent && el.textContent.trim().startsWith('🤗')) hfKeep.push(el.cloneNode(true));
  });
  caja.innerHTML = '⬆️ consultando jsDelivr…';
  const lineas = [];
  for(const it of MDV_ACTUALIZABLES){
    let ultima = '';
    try{
      const r = await fetch('https://data.jsdelivr.com/v1/packages/npm/' + it.repo + '/resolved', { cache: 'no-store' });
      if(r.ok){
        const j = await r.json();
        ultima = (j && (j.version || (j.tags && j.tags.latest))) || '';
      }
    }catch(_){}
    if(it.sinUso){
      lineas.push(
        '<div style="display:flex;justify-content:space-between;gap:10px">' +
        '<span>' + it.nombre + '</span>' +
        '<b style="color:var(--text-muted)">última ' + (ultima || '?') + ' · sin uso en la app</b></div>'
      );
      continue;
    }
    let estado = ' · sin dato', color = 'var(--text-muted)';
    if(ultima){
      const mayor = v => mdvVerNum(v)[0] || 0;
      const cmp = it.rango ? Math.sign(mayor(ultima) - mayor(it.actual)) : mdvVerCmp(ultima, it.actual);
      if(cmp <= 0){ estado = ' ✓ al día'; color = '#10b981'; }
      else if(mayor(ultima) !== mayor(it.actual)){ estado = ' · versión mayor disponible'; color = '#f59e0b'; }
      else { estado = ' ⬆ actualización'; color = '#f59e0b'; }
    }
    lineas.push(
      '<div style="display:flex;justify-content:space-between;gap:10px">' +
      '<span>' + it.nombre + '</span>' +
      '<b style="color:' + color + '">' +
      'Configurada: ' + it.actual + ' · Publicada: ' + (ultima || '?') + estado +
      '</b></div>'
    );
  }
  lineas.push('<div style="color:var(--text-muted);margin-top:4px">Referencias del rumbo: Nostr (identidad por claves) · Trystero (P2P serverless) · WebGPU (IA y gráficos) · SimpleX (privacidad). Registradas en README §38-39.</div>');
  caja.innerHTML = '';
  // Primero las de HF (si las había), luego las librerías
  hfKeep.forEach(el => caja.appendChild(el));
  lineas.forEach(html => {
    const tmp = document.createElement('div');
    tmp.innerHTML = html;
    while(tmp.firstChild) caja.appendChild(tmp.firstChild);
  });
}
(function(){
  const b = document.getElementById('mdvBtnNov');
  if(b) b.addEventListener('click', mdvBuscarNovedades);
})();

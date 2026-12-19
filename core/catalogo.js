
/* ═══ AUTOACTUALIZADOR DIARIO · HuggingFace en tendencia + librerías, persistido en tu carpeta ═══
   Una vez al día (persistido en mdv_updates/ si hay carpeta): mira qué sube en HuggingFace
   (modelos pequeños aptos para tu PC), las librerías de la casa y guarda el historial.
   v3.3: más robusto, no duplica etiquetas, separa bien tendencia HF vs librerías. */
const MDV_HF = 'https://huggingface.co/api/models?sort=trending&limit=6&filter=text-generation';

async function mdvActualizaDiario(forzar){
  const hoy = new Date().toISOString().slice(0, 10);
  let ultimo = null;
  try{
    if(typeof wsHandle !== 'undefined' && wsHandle){
      try{
        const j = JSON.parse(await wsRead('mdv_updates/ultimo.json'));
        ultimo = j && j.fecha;
      }catch(_){ /* archivo aún no existe */ }
    } else {
      ultimo = localStorage.getItem('mdv_updates_ultimo');
    }
  }catch(_){}
  if(!forzar && ultimo === hoy) return false;

  const linea = [];
  try{
    const r = await fetch(MDV_HF, { cache: 'no-store' });
    if(r.ok){
      const modelos = await r.json();
      if(Array.isArray(modelos)){
        modelos.forEach(m => {
          const id = String((m && m.modelId) || '').slice(0, 42);
          if(!id) return;
          let g = '';
          if(m.sizeGb) g = m.sizeGb + ' GB';
          else if(m.usedStorage) g = (m.usedStorage / 1e9).toFixed(1) + ' GB';
          const dl = (m.downloads != null) ? (Number(m.downloads).toLocaleString() + ' descargas') : '';
          linea.push(
            '<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">' +
            '<span>🤗 ' + (typeof mfEsc === 'function' ? mfEsc(id) : id) + '</span>' +
            '<small style="color:var(--text-muted);white-space:nowrap">' + dl + (g ? ' · ' + g : '') + '</small></div>'
          );
        });
      }
    } else {
      linea.push('<div>🤗 HuggingFace respondió HTTP ' + r.status + '</div>');
    }
  }catch(e){
    linea.push('<div>🤗 HuggingFace no respondió ahora (sin red o bloqueado)</div>');
  }

  // Librerías (jsDelivr) — reutiliza la función existente
  try{ await mdvBuscarNovedades(); }catch(_){}

  // Persistencia
  const resumen = JSON.stringify({
    fecha: hoy,
    cuando: new Date().toLocaleString(),
    titulo: 'chequeo diario',
    hf: linea.length
  });
  try{
    if(typeof wsHandle !== 'undefined' && wsHandle){
      await wsRawWrite('mdv_updates/ultimo.json', resumen);
      await wsRawWrite('mdv_updates/historial/' + hoy + '.json',
        JSON.stringify({ fecha: hoy, fontes: ['huggingface', 'jsdelivr'] }, null, 2));
    }
  }catch(_){}
  try{ localStorage.setItem('mdv_updates_ultimo', hoy); }catch(_){}

  // Pintar tendencia HF encima de las librerías, sin duplicar la etiqueta
  const caja = document.getElementById('mdvNov');
  if(caja && linea.length){
    // Quitar etiqueta + bloque HF anteriores si ya existían
    const prevLabel = caja.previousElementSibling;
    if(prevLabel && prevLabel.classList && prevLabel.classList.contains('mdv-hf-label')){
      prevLabel.remove();
    }
    // Limpiar solo las líneas 🤗 que pudieran haberse quedado
    [...caja.querySelectorAll('div')].forEach(d => {
      if(d.textContent && d.textContent.trim().startsWith('🤗')) d.remove();
    });

    const label = document.createElement('div');
    label.className = 'mdv-hf-label';
    label.style.cssText = 'font-size:11px;color:var(--text-muted);margin-bottom:4px';
    label.textContent = '🤗 En tendencia en HuggingFace hoy (aptos si caben en tu RAM):';
    caja.parentNode.insertBefore(label, caja);

    const frag = document.createDocumentFragment();
    linea.forEach(html => {
      const tmp = document.createElement('div');
      tmp.innerHTML = html;
      while(tmp.firstChild) frag.appendChild(tmp.firstChild);
    });
    caja.insertBefore(frag, caja.firstChild);
  }
  return true;
}

/* Sin salidas a internet por tu cuenta: la consulta (HuggingFace y versiones de librerías) solo se hace
   si pulsas «Consultar versiones disponibles» o si activas tú «una vez al día». Por defecto, apagada. */
(function(){
  const CLAVE = 'mdv_novedades_auto';
  const auto = () => localStorage.getItem(CLAVE) === '1';
  const arrancar = () => {
    const b = document.getElementById('mdvBtnNov');
    if(b && !document.getElementById('mdvNovAuto')){
      const l = document.createElement('label');
      l.style.cssText = 'font-size:11px;color:var(--text-muted);display:flex;gap:5px;align-items:center';
      const c = document.createElement('input'); c.type = 'checkbox'; c.id = 'mdvNovAuto'; c.checked = auto();
      c.addEventListener('change', () => localStorage.setItem(CLAVE, c.checked ? '1' : '0'));
      l.append(c, 'Consultar sola una vez al día (sale a internet)');
      b.parentNode.appendChild(l);
      // El botón hace la consulta completa: tendencias de HuggingFace y versiones de librerías.
      b.addEventListener('click', e => { e.stopImmediatePropagation(); mdvActualizaDiario(true).catch(() => {}); }, true);
    }
    if(auto()) mdvActualizaDiario().catch(() => {});
  };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();

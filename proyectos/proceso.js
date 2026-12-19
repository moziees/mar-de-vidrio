/* Panel Proceso: lo que hacen DE VERDAD las IAs.
   1) Trabajos (jobs) con sus recibos reales de la casa: lo que salió bien, lo que falló con su texto exacto,
      y aviso cuando hay pasos dados por hechos sin ninguna operación real que los respalde.
   2) Actividad del chat actual (las mismas filas de acciones y avance que se ven en el chat).
   Se actualiza solo, cada segundo, solo si algo ha cambiado. */
(function(){
  let ventana = null, cuerpo = null, firma = '', temporizador = null, elegido = '';

  function el(tag, css, txt){
    const e = document.createElement(tag);
    if(css) e.style.cssText = css;
    if(txt !== undefined) e.textContent = txt;
    return e;
  }
  function trabajos(){
    const lista = (typeof jobs !== 'undefined' && Array.isArray(jobs)) ? jobs.slice() : [];
    return lista.map((j, i) => ({ j, i }))
      .sort((a, b) => ((b.j.updatedAt || 0) - (a.j.updatedAt || 0)) || (a.i - b.i))
      .map(x => x.j);
  }
  function filasChat(){
    if(typeof document.querySelectorAll !== 'function') return [];
    return Array.from(document.querySelectorAll('#chatMessages .mdv-acciones,#chatMessages .mdv-avance'));
  }
  function recibos(j){ return (j && j.agentRun && Array.isArray(j.agentRun.receipts)) ? j.agentRun.receipts : []; }
  function calcularFirma(){
    const t = trabajos().map(j => [j.id, j.status, j.updatedAt, recibos(j).length, (j.plan || []).map(p => p.st).join(',')].join(':')).join('|');
    return t + '§' + elegido + '§' + filasChat().map(n => n.textContent).join('\n');
  }

  function pintarTrabajo(j){
    const caja = el('div', 'display:flex;flex-direction:column;gap:6px');
    caja.appendChild(el('div', 'font-weight:600', j.goal || j.id || 'Trabajo'));
    const est = [];
    if(j.status) est.push('Estado: ' + j.status);
    if(j.turns) est.push(j.turns + ' turnos');
    if(est.length) caja.appendChild(el('div', 'font-size:12px;color:var(--text-muted)', est.join(' · ')));
    const rs = recibos(j);
    const bien = rs.filter(r => r && r.ok === true).length, mal = rs.filter(r => r && r.ok === false).length;
    caja.appendChild(el('div', 'font-weight:600', '✔ ' + bien + ' bien · ✘ ' + mal + ' fallidas'));
    const hechos = (j.plan || []).filter(p => p && p.st === 'hecho').length;
    if(hechos && !rs.length){
      caja.appendChild(el('div', 'padding:8px;border:1px solid var(--danger,#d55);border-radius:8px',
        '⚠ ' + hechos + (hechos === 1 ? ' paso' : ' pasos') + ' dados por hechos y no consta ninguna operación real que lo respalde.'));
    }
    if(j.plan && j.plan.length){
      const plan = el('div', 'display:flex;flex-direction:column;gap:2px;font-size:13px');
      plan.appendChild(el('div', 'font-weight:600', 'Plan'));
      for(const p of j.plan) plan.appendChild(el('div', '', (p.st === 'hecho' ? '☑ ' : '☐ ') + (p.text || '')));
      caja.appendChild(plan);
    }
    if(rs.length){
      const lista = el('div', 'display:flex;flex-direction:column;gap:4px;font-size:13px');
      lista.appendChild(el('div', 'font-weight:600', 'Operaciones reales'));
      for(const r of rs){
        const linea = (r.ok === false ? '✘ ' : '✔ ') + (r.kind || 'operación') + (r.path ? ' · ' + r.path : '') + (r.detail ? ' — ' + r.detail : '');
        lista.appendChild(el('div', r.ok === false ? 'color:var(--danger,#d55)' : '', linea));
      }
      caja.appendChild(lista);
    }
    return caja;
  }

  function pintar(forzar){
    if(!cuerpo) return;
    const f = calcularFirma();
    if(!forzar && f === firma && cuerpo.children && cuerpo.children.length) return;
    firma = f; cuerpo.replaceChildren();

    const lista = trabajos();
    cuerpo.appendChild(el('div', 'font-weight:700', 'Trabajos de las IAs'));
    if(!lista.length){
      cuerpo.appendChild(el('p', '', 'Aún no hay trabajos. Cuando una IA trabaje en automático, aquí verás cada operación real (archivos, parches, pruebas) con su resultado.'));
    }else{
      if(!lista.some(j => j.id === elegido)) elegido = lista[0].id;
      const sel = el('select', 'max-width:100%');
      sel.setAttribute('aria-label', 'Trabajo');
      for(const j of lista){
        const o = el('option', '', (j.goal || j.id) + (j.status ? ' · ' + j.status : ''));
        o.value = j.id; sel.appendChild(o);
      }
      sel.value = elegido;
      sel.addEventListener('change', () => { elegido = sel.value; pintar(true); });
      cuerpo.appendChild(sel);
      cuerpo.appendChild(pintarTrabajo(lista.find(j => j.id === elegido) || lista[0]));
    }

    cuerpo.appendChild(el('div', 'font-weight:700;margin-top:8px', 'Actividad del chat'));
    const filas = filasChat();
    if(!filas.length) cuerpo.appendChild(el('p', '', 'Las operaciones aparecerán aquí al usar herramientas en el chat.'));
    for(const n of filas) cuerpo.appendChild(n.cloneNode(true));
    cuerpo.scrollTop = 0;
  }

  function crearVentana(){
    let v = document.getElementById('mdv-pr-ventana');
    if(v) return v;
    v = document.createElement('section');
    v.id = 'mdv-pr-ventana'; v.className = 'mdv-win normal mdv-modulo'; v.setAttribute('aria-label', 'Proceso');
    const cab = document.createElement('header'); cab.className = 'mdv-win-head';
    const tit = document.createElement('b'); tit.textContent = 'Proceso · lo que hacen de verdad las IAs'; tit.style.flex = '1';
    cab.append(tit, ...mdvNfControles(v, 'Proceso'));
    const marco = document.createElement('div');
    marco.className = 'mdv-win-body'; marco.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:12px;overflow:hidden';
    cuerpo = el('div', 'flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:6px');
    cuerpo.setAttribute('aria-live', 'polite');
    marco.append(cuerpo);
    v.append(cab, marco); v.hidden = true; document.body.appendChild(v);
    return v;
  }

  window.mdvAbrirProceso = function(){
    ventana = crearVentana();
    mdvNfMostrar(ventana);
    if(typeof mdvNivelModulo === 'number') ventana.style.zIndex = String(++mdvNivelModulo);
    pintar(true);
    if(!temporizador) temporizador = setInterval(() => {
      const w = document.getElementById('mdv-pr-ventana');
      if(w && !w.hidden && getComputedStyle(w).display !== 'none') pintar(false);
    }, 1000);
  };
})();

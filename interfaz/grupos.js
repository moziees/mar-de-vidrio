
/* ═══ SUBGRUPOS del menú: expandir/contraer con flecha, estado recordado (delegación única) ═══ */
(function(){
  window._mdvGruposHecho = window._mdvGruposHecho || false;
  function montarGrupos(){
    const barras = [...document.querySelectorAll('#mdvPop-modulos, #mdvPop-forjas')];
    if(!barras.length){
      const lateral = document.querySelector('.sidebar-left');
      if(lateral) barras.push(lateral);
    }
    if(!barras.length || window._mdvGruposHecho) return;
    const grupos = barras.flatMap(barra=>[...barra.querySelectorAll('.side-group')]);
    if(!grupos.length) return;
    window._mdvGruposHecho = true;
    const seccionesDe = (g) => {
      const lista = [];
      let el = g.nextElementSibling;
      while(el && !el.classList.contains('side-group') && !el.classList.contains('side-footer')){
        if(el.classList.contains('side-section-btn') || el.classList.contains('side-modulos')) lista.push(el);
        el = el.nextElementSibling;
      }
      return lista;
    };
    grupos.forEach(g => {
      g.style.cursor = 'pointer';
      let flecha = [...g.children].find(el => el.classList && el.classList.contains('mdv-group-arrow')) || null;
      if(!flecha){
        flecha = document.createElement('span');
        flecha.className = 'mdv-group-arrow';
        flecha.style.marginLeft = 'auto';
        g.appendChild(flecha);
      }
      flecha.textContent = ' ▾';
      g._flecha = flecha;
      g._secciones = seccionesDe(g);
      // Un grupo sin controles (por ejemplo, tras moverlos a otro menú) no es un botón útil.
      if(!g._secciones.length) g.hidden = true;
    });
    function cerrarAlElegirVista(barra, evento){
      if(evento.defaultPrevented || !['mdvPop-modulos','mdvPop-forjas'].includes(barra.id)) return;
      const boton = evento.target.closest('button[onclick]');
      if(!boton || boton.disabled || boton.classList.contains('side-group')) return;
      // El botón conserva su acción original. Sólo se retira el desplegable
      // cuando se elige una vista, no al abrir un grupo ni al tocar sus ajustes.
      if(barra.id === 'mdvPop-forjas' && !boton.closest('nav')) return;
      if(barra.id === 'mdvPop-modulos' &&
         !boton.classList.contains('side-section-btn') && !boton.classList.contains('nav-item')) return;
      window.mdvCerrarMenus?.();
    }
    barras.forEach(barra=>barra.addEventListener('click', (e) => {
      const g = e.target.closest('.side-group');
      if(!g){
        cerrarAlElegirVista(barra, e);
        return;
      }
      if(!g._secciones?.length) return;
      const ocultas = g._secciones.some(sec => sec.style.display === 'none');
      g._secciones.forEach(sec => {
        sec.style.display = ocultas ? '' : 'none';
        if(ocultas){ sec.style.animation = 'none'; void sec.offsetWidth; sec.style.animation = ''; }
      });
      const fl = g._flecha;
      if(fl) fl.textContent = ocultas ? ' ▾' : ' ▸';
      g.setAttribute('aria-expanded',String(ocultas));
      localStorage.setItem('mdv_grupos',JSON.stringify(Object.fromEntries(grupos.map(x=>[x.dataset.grupo,
        x._secciones[0]?.style.display==='none'?'0':'1']))));
    }));
    const barra = document.querySelector('.sidebar-left');
    const cabezaChats = barra?.querySelector('.chat-list-head');
    if(cabezaChats){
      let ico = cabezaChats.querySelector(':scope > .g-ico');
      if(!ico){
        ico = barras.map(b=>b.querySelector('[data-grupo="conversacion"] svg')).find(Boolean)?.cloneNode(true);
        if(ico){
          ico.classList.add('g-ico');
          ico.setAttribute('width','14');ico.setAttribute('height','14');
          cabezaChats.insertBefore(ico,cabezaChats.firstChild);
        }
      }
      let fl = cabezaChats.querySelector(':scope > .flecha-chats');
      if(!fl){
        fl = document.createElement('span');
        fl.className = 'flecha-chats';
        cabezaChats.appendChild(fl);
      }
      fl.textContent = '▾';
      cabezaChats.addEventListener('click', () => {
        const colapsada = barra.classList.toggle('chats-colapsado');
        fl.textContent = colapsada ? '▸' : '▾';
        localStorage.setItem('mdv_chats_colapsado', colapsada ? '1' : '0');
      });
      if(localStorage.getItem('mdv_chats_colapsado') === '1'){
        barra.classList.add('chats-colapsado');
        fl.textContent = '▸';
      }
    }
    let guardado=null;
    try{guardado=JSON.parse(localStorage.getItem('mdv_grupos') || 'null');}catch(_){}
    const anteriores=['conversacion','creacion','conocimiento','memoria','sistema'];
    if(Array.isArray(guardado)) guardado=Object.fromEntries(anteriores.map((id,i)=>[id,guardado[i]]));
    const abiertos=new Set(['conversacion','social','creacion','forjas','memoria']);
    for(const g of grupos){
      const id=g.dataset.grupo;
      const abrir=guardado?.[id]===undefined ? abiertos.has(id) : guardado[id]!=='0';
      g._secciones.forEach(sec=>{sec.style.display=abrir?'':'none';});
      g._flecha.textContent=abrir?' ▾':' ▸';
      g.setAttribute('aria-expanded',String(abrir));
    }
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montarGrupos);
  else montarGrupos();
})();

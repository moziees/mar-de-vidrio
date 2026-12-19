/* ═══ FORJAS NUEVAS · Odisea · Ilíada · Nexo — colaborativas ═══
   Cada Forja es una casa común: marcas qué IAs trabajan juntas (locales y de la nube).
   Van en orden: la primera propone, las siguientes mejoran lo anterior y la última
   cierra el plan. Una IA = una llamada. Antes de enviar ves a quién va tu texto. */
const MDV_NUEVAS_FORJAS = {
  odisea: {
    titulo: 'Odisea',
    lema: 'Trabajo en conjunto: reparte tareas entre personas e IAs.',
    sistema: 'Forja Odisea: trabajo en conjunto. Coordinas personas e IAs para sacar adelante un proyecto entre todos, repartiendo tareas claras y un orden realista.',
    ejemplo: 'Montar entre 4 personas una exposición de cómics en el pueblo'
  },
  iliada: {
    titulo: 'Ilíada',
    lema: 'Autoempleo y política fuera del mapa, con recursos en marcha.',
    sistema: 'Forja Ilíada: autoempleo y política fuera del mapa, con funcionarios cumpliendo su función y autoempleados con recursos en marcha. Das pasos concretos y legales.',
    ejemplo: 'Arrancar un servicio de paseo y adiestramiento de perros como autónomo'
  }
};

const MDV_NF_KEY = 'mdv_nf_ias';

/* Palabras clave: para que el chat pueda elegir la Forja sin menú (mdvRutaForjaNueva('texto')). */
const MDV_NUEVAS_CLAVES = {
  odisea: ['odisea', 'juntos', 'equipo', 'colaborar', 'conjunto', 'cooperar'],
  iliada: ['ilíada', 'iliada', 'autoempleo', 'política', 'politica', 'funcionario', 'recursos', 'autónomo', 'autonomo']
};
function mdvRutaForjaNueva(texto){
  const t = String(texto || '').toLowerCase();
  let mejor = null, max = 0;
  Object.keys(MDV_NUEVAS_CLAVES).forEach(id => {
    const c = MDV_NUEVAS_CLAVES[id].filter(k => t.includes(k)).length;
    if(c > max){ max = c; mejor = id; }
  });
  return mejor;
}

/* ═══ CONTROLES DE VENTANA (minimizar · ampliar/restaurar · cerrar), iguales a los de la casa ═══
   Usan las mismas clases y el mismo dock «Restaurar ventanas» de Mar de Vidrio, sin tocar su código. */
const MDV_NF_SVG = d => '<svg aria-hidden="true" fill="none" focusable="false" height="16" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" width="16"><path d="' + d + '"></path></svg>';
const MDV_NF_ICONOS = { min: MDV_NF_SVG('M5 17h14'), max: MDV_NF_SVG('M5 5h14v14H5z'), restore: MDV_NF_SVG('M8 8h11v11H8z M5 16V5h11'), cerrar: MDV_NF_SVG('M18 6L6 18M6 6l12 12') };
function mdvNfBoton(etiqueta, icono, fn){
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'icon-btn mdv-control'; b.title = etiqueta;
  b.setAttribute('aria-label', etiqueta); b.innerHTML = icono; b.addEventListener('click', fn);
  return b;
}
/* Una ventana ampliada empieza bajo la barra de menús de arriba: si no, su cabecera (restaurar, cerrar) queda tapada. */
(function(){
  const medir = () => {
    const barra = document.getElementById('mdvMenuBar');
    const alto = barra && barra.offsetParent !== null ? Math.round(barra.getBoundingClientRect().bottom) : 0;
    document.documentElement.style.setProperty('--mdv-menu-alto', Math.max(0, alto) + 'px');
  };
  const vigilar = () => {
    medir();
    const barra = document.getElementById('mdvMenuBar');
    if(barra && typeof ResizeObserver === 'function') new ResizeObserver(medir).observe(barra);
    addEventListener('resize', medir);
  };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vigilar, {once:true});
  else vigilar();
})();
function mdvNfDock(){
  let d = document.getElementById('miniOtrasVentanas');
  if(!d){ d = document.createElement('nav'); d.id = 'miniOtrasVentanas'; d.setAttribute('aria-label', 'Restaurar ventanas'); document.body.append(d); }
  return d;
}
function mdvNfMostrar(v){
  document.getElementById('mini-' + v.id)?.remove();
  v.style.removeProperty('display');
  v.hidden = false;
}
function mdvNfControles(v, titulo){
  const quitarDock = () => document.getElementById('mini-' + v.id)?.remove();
  const min = mdvNfBoton('Minimizar', MDV_NF_ICONOS.min, () => {
    quitarDock(); v.style.display = 'none';
    const b = document.createElement('button');
    b.id = 'mini-' + v.id; b.className = 'mini-btn'; b.textContent = titulo;
    b.addEventListener('click', () => mdvNfMostrar(v));
    mdvNfDock().append(b);
  });
  const max = mdvNfBoton('Ampliar ventana', MDV_NF_ICONOS.max, () => {
    const eraMax = v.classList.toggle('max');
    v.classList.toggle('normal', !eraMax);
    max.innerHTML = eraMax ? MDV_NF_ICONOS.restore : MDV_NF_ICONOS.max;
    max.title = eraMax ? 'Restaurar tamaño' : 'Ampliar ventana';
    max.setAttribute('aria-label', max.title);
  });
  const cerrar = mdvNfBoton('Cerrar ' + titulo, MDV_NF_ICONOS.cerrar, () => { quitarDock(); v.hidden = true; });
  return [min, max, cerrar];
}

function mdvNfModelos(){ try{ return Array.isArray(models) ? models : []; }catch(_){ return []; } }
function mdvNfEsLocal(m){ try{ return !!isLocalModel(m); }catch(_){ return false; } }
function mdvNfNombre(m){ return (m.name || m.id) + (m.model ? ' · ' + m.model : ''); }
function mdvNfGuardadas(){ try{ return JSON.parse(localStorage.getItem(MDV_NF_KEY) || 'null'); }catch(_){ return null; } }

const MDV_NF_MAX_IAS = 4;
function mdvNfMarcadas(v){
  const ids = [...v.querySelectorAll('input[data-ia]:checked')].map(i => i.dataset.ia);
  return mdvNfModelos().filter(m => ids.includes(m.id));
}
function mdvNfResumen(v){
  const sel = mdvNfMarcadas(v), aviso = v.querySelector('[data-nf="aviso"]');
  if(!sel.length){ aviso.textContent = 'Marca al menos una IA.'; return; }
  const partes = sel.map(m => mdvNfNombre(m) + (mdvNfEsLocal(m) ? ' (local, no sale de tu equipo)' : ' (nube, el texto viaja a ese proveedor)'));
  aviso.textContent = 'Se enviará a ' + sel.length + ' IA' + (sel.length > 1 ? 's' : '') + ' = ' + sel.length + ' llamada' + (sel.length > 1 ? 's' : '') + ': ' + partes.join(' → ');
}
function mdvNfLista(v){
  const caja = v.querySelector('[data-nf="ias"]');
  caja.replaceChildren();
  const todos = mdvNfModelos();
  let guard = mdvNfGuardadas();
  if(!Array.isArray(guard)){
    let act = null; try{ act = (typeof forjaModeloActual === 'function') ? forjaModeloActual() : null; }catch(_){}
    guard = act ? [act.id] : [];
  }
  if(!todos.length){
    const p = document.createElement('div');
    p.textContent = 'No hay IAs añadidas. Ábrelas en «Motores y modelos».';
    caja.appendChild(p);
  }
  todos.forEach(m => {
    const et = document.createElement('label');
    et.style.cssText = 'display:flex;gap:6px;align-items:center;cursor:pointer';
    const c = document.createElement('input');
    c.type = 'checkbox'; c.dataset.ia = m.id; c.checked = guard.includes(m.id);
    c.addEventListener('change', () => {
      /* Como mucho 4 IAs a la vez: cada una es una llamada (y las de nube, gasto). */
      if(c.checked && v.querySelectorAll('input[data-ia]:checked').length > MDV_NF_MAX_IAS){
        c.checked = false;
        mdvNfResumen(v);
        v.querySelector('[data-nf="aviso"]').textContent += ' · Como mucho ' + MDV_NF_MAX_IAS + ' IAs a la vez: desmarca una para elegir otra.';
        return;
      }
      try{ localStorage.setItem(MDV_NF_KEY, JSON.stringify(mdvNfMarcadas(v).map(x => x.id))); }catch(_){}
      mdvNfResumen(v);
    });
    const t = document.createElement('span');
    t.textContent = mdvNfNombre(m) + (mdvNfEsLocal(m) ? ' · local' : ' · nube');
    et.append(c, t); caja.appendChild(et);
  });
  mdvNfResumen(v);
}

function mdvNuevaForjaAbrir(id){
  const spec = MDV_NUEVAS_FORJAS[id];
  if(!spec) return;
  let v = document.getElementById('mdv-nf-' + id);
  if(!v){
    v = document.createElement('section');
    v.id = 'mdv-nf-' + id;
    v.className = 'mdv-win normal mdv-modulo';
    v.setAttribute('aria-label', spec.titulo);
    const cab = document.createElement('header');
    cab.className = 'mdv-win-head';
    const tit = document.createElement('b'); tit.textContent = spec.titulo; tit.style.flex = '1';
    cab.append(tit, ...mdvNfControles(v, spec.titulo));

    const cuerpo = document.createElement('div');
    cuerpo.className = 'mdv-win-body';
    cuerpo.style.cssText = 'display:flex;flex-direction:column;gap:10px;padding:12px;overflow:auto';
    const lema = document.createElement('p');
    lema.style.cssText = 'margin:0;color:var(--text-muted)'; lema.textContent = spec.lema;
    const caja = document.createElement('textarea');
    caja.rows = 4; caja.placeholder = 'Ej.: ' + spec.ejemplo; caja.style.cssText = 'width:100%;resize:vertical;min-height:90px';

    const ias = document.createElement('details'); ias.open = true;
    const sum = document.createElement('summary'); sum.textContent = 'IAs que colaboran';
    sum.style.cursor = 'pointer';
    const lista = document.createElement('div'); lista.dataset.nf = 'ias';
    lista.style.cssText = 'display:flex;flex-direction:column;gap:4px;padding:6px 0;max-height:170px;overflow:auto';
    const aviso = document.createElement('div'); aviso.dataset.nf = 'aviso';
    aviso.style.cssText = 'font-size:13px;color:var(--text-muted)'; aviso.setAttribute('aria-live', 'polite');
    const refrescar = document.createElement('button');
    refrescar.type = 'button'; refrescar.className = 'mini-btn'; refrescar.textContent = 'Actualizar lista';
    refrescar.style.alignSelf = 'flex-start';
    refrescar.addEventListener('click', () => mdvNfLista(v));
    ias.append(sum, lista, aviso, refrescar);

    const priv = document.createElement('details');
    const ps = document.createElement('summary'); ps.textContent = 'Qué se envía y a quién'; ps.style.cursor = 'pointer';
    const pt = document.createElement('div');
    pt.style.cssText = 'font-size:13px;white-space:pre-wrap;padding-top:6px';
    pt.textContent =
      '• A cada IA marcada se le envía lo que escribes aquí y, si hay varias, las respuestas de las IAs anteriores.\n' +
      '• Las IAs locales trabajan en tu equipo: el texto no sale de él.\n' +
      '• Las IAs de la nube reciben el texto en su proveedor y se rigen por su política de privacidad.\n' +
      '• Esta ventana no guarda tu texto ni las respuestas; solo recuerda qué IAs marcaste, en tu navegador.\n' +
      '• Una IA = una llamada. No se llama a ninguna que no hayas marcado y nada se envía hasta que pulses Generar.';
    priv.append(ps, pt);

    const fila = document.createElement('div'); fila.style.cssText = 'display:flex;gap:8px';
    const ir = document.createElement('button'); ir.type = 'button'; ir.className = 'mini-btn'; ir.textContent = 'Generar';
    const copiar = document.createElement('button'); copiar.type = 'button'; copiar.className = 'mini-btn'; copiar.textContent = 'Copiar todo';
    fila.append(ir, copiar);
    const salida = document.createElement('div');
    salida.dataset.nf = 'salida'; salida.style.cssText = 'display:flex;flex-direction:column;gap:10px;min-height:40px';
    salida.setAttribute('aria-live', 'polite');

    ir.addEventListener('click', () => mdvNuevaForjaGenerar(id, v, caja.value, salida, ir));
    copiar.addEventListener('click', () => {
      if(salida.innerText && navigator.clipboard) navigator.clipboard.writeText(salida.innerText);
    });
    cuerpo.append(lema, caja, ias, priv, fila, salida);
    [...cuerpo.children].forEach(c => { c.style.flexShrink = '0'; });
    v.append(cab, cuerpo);
    document.body.appendChild(v);
  }
  mdvNfLista(v);
  mdvNfMostrar(v);
  if(typeof mdvNivelModulo === 'number') v.style.zIndex = String(++mdvNivelModulo);
  const t = v.querySelector('textarea'); if(t) t.focus();
}

function mdvNfBloque(salida, titulo){
  const b = document.createElement('div');
  b.style.cssText = 'border:1px solid var(--border,#ddd);border-radius:10px;padding:10px';
  const h = document.createElement('div'); h.style.cssText = 'font-weight:600;margin-bottom:4px'; h.textContent = titulo;
  const t = document.createElement('div'); t.style.whiteSpace = 'pre-wrap';
  b.append(h, t); salida.appendChild(b);
  return t;
}

/* Cadena de IAs sin interfaz: la usan la ventana (con bloques en pantalla) y las IAs del chat (capacidades «x.planificar»).
   alBloque(i, modelo) puede devolver una función que recibe el texto de cada aportación. */
async function mdvNfCadena(spec, texto, sel, alBloque, signal){
  const hechas = [], resultados = [];
  for(let i = 0; i < sel.length; i++){
    signal?.throwIfAborted();
    const m = sel[i], ultima = i === sel.length - 1;
    const escribir = alBloque ? alBloque(i, m) : null;
    let prompt = spec.sistema +
      '\nPilares: servicio, honestidad y amor. Responde en español, con pasos numerados y sin relleno.' +
      '\n\nPetición:\n' + texto;
    if(hechas.length){
      prompt += '\n\nOtras IAs ya han aportado esto (trabajáis juntas, no lo repitas):\n' +
        hechas.map(h => '— ' + h.nombre + ':\n' + h.txt).join('\n\n') +
        '\n\nTu turno: corrige lo que esté mal, añade lo que falte y no repitas lo ya dicho.' +
        (ultima ? ' Termina con el plan final unificado y ordenado.' : '');
    }
    try{
      const sig = signal ? AbortSignal.any([signal, AbortSignal.timeout(240000)]) : AbortSignal.timeout(240000);
      let t = await chatCall(m, [{ role: 'user', content: prompt }], false, false, sig);
      sig.throwIfAborted();
      t = (typeof stripThinking === 'function') ? stripThinking(t || '') : (t || '');
      t = String(t).trim();
      if(!t) throw new Error('el modelo no devolvió texto');
      if(escribir) escribir(t);
      hechas.push({ nombre: mdvNfNombre(m), txt: t });
      resultados.push({ ia: mdvNfNombre(m), texto: t });
    }catch(e){
      signal?.throwIfAborted();
      const msg = (e && e.message) || String(e);
      if(escribir) escribir('No respondió: ' + msg + (sel.length > 1 ? '\n(Sigo con las demás.)' : ''));
      resultados.push({ ia: mdvNfNombre(m), error: msg });
    }
  }
  return resultados;
}

async function mdvNuevaForjaGenerar(id, v, texto, salida, boton){
  const spec = MDV_NUEVAS_FORJAS[id];
  texto = String(texto || '').trim();
  salida.replaceChildren();
  if(!spec || !texto){ mdvNfBloque(salida, 'Aviso').textContent = 'Escribe primero lo que necesitas.'; return; }
  const sel = mdvNfMarcadas(v);
  if(!sel.length){ mdvNfBloque(salida, 'Aviso').textContent = 'Marca al menos una IA para que colabore.'; return; }
  const ctl = new AbortController();
  const anterior = boton.textContent;
  boton.textContent = 'Detener';
  const detener = e => { e.stopImmediatePropagation(); ctl.abort(); };
  boton.addEventListener('click', detener, true);
  try{
    await mdvNfCadena(spec, texto, sel, (i, m) => {
      const t = mdvNfBloque(salida, (i + 1) + '. ' + mdvNfNombre(m) + (mdvNfEsLocal(m) ? ' · local' : ' · nube'));
      t.textContent = 'Pensando…';
      return txt => { t.textContent = txt; };
    }, ctl.signal);
  }catch(err){
    if(!ctl.signal.aborted) throw err;
    mdvNfBloque(salida, 'Detenido').textContent='Se conservan las aportaciones recibidas.';
  }finally{
    boton.removeEventListener('click', detener, true);
    boton.textContent = anterior;
  }
}

/* ═══ LAS IAs DEL CHAT USAN ESTAS FORJAS SOLAS (contrato oficial MDVForjaOro de la casa) ═══
   Una IA responde con un bloque  ```forja:{"id":"odisea.planificar","input":{"peticion":"…"}}```  y la casa lo ejecuta.
   Por defecto es UNA llamada (el modelo activo); solo usa varias IAs si se pide con "ias":["id o nombre", …]. */
async function mdvNuevaForjaHandler(id, input, ctx){
  const spec = MDV_NUEVAS_FORJAS[id];
  const texto = String((input && typeof input === 'object') ? (input.peticion ?? input.texto ?? input.brief ?? '') : (input ?? '')).trim();
  if(!spec) throw new Error('Forja desconocida: ' + id);
  if(!texto) throw new Error('Falta la petición: usa input.peticion');
  const todos = mdvNfModelos();
  const pedidas = (input && Array.isArray(input.ias)) ? input.ias.map(String) : null;
  let sel = pedidas ? todos.filter(m => pedidas.includes(String(m.id)) || pedidas.includes(String(m.name))) : [];
  if(!sel.length){ try{ const a = (typeof forjaModeloActual === 'function') ? forjaModeloActual() : null; if(a) sel = [a]; }catch(_){} }
  if(!sel.length) throw new Error('No hay ninguna IA activa: elige un modelo en «Motores y modelos».');
  const aportes = await mdvNfCadena(spec, texto, sel, null, ctx?.signal);
  return { ok: aportes.some(a => !a.error), forja: spec.titulo, llamadas: aportes.length, aportes };
}
/* Odisea conserva el encargo y los recibos. Ilíada pasa resultados entre capacidades. */
const mdvOdiseasActivas = new Set();

function mdvIliadaInput(value, recibos){
  if(Array.isArray(value))return value.map(item=>mdvIliadaInput(item,recibos));
  if(!value||typeof value!=='object')return value;
  if(Object.hasOwn(value,'$resultado')){
    const resultado=recibos.find(r=>r.paso===value.$resultado&&r.estado==='completado');
    if(!resultado)throw Error('Todavía no hay resultado válido de '+value.$resultado);
    if(value.campo===undefined)return resultado.salida;
    if(!resultado.salida||!Object.hasOwn(resultado.salida,value.campo))
      throw Error('El resultado '+value.$resultado+' no contiene '+value.campo);
    return resultado.salida[value.campo];
  }
  return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,mdvIliadaInput(v,recibos)]));
}

function mdvOdiseaSteps(pasos){
  if(!Array.isArray(pasos)||!pasos.length)throw Error('Indica los pasos de la Odisea.');
  const ids=new Set();
  return pasos.map(p=>{
    if(!p||typeof p.id!=='string'||!p.id.trim()||ids.has(p.id))throw Error('Cada paso necesita un identificador único.');
    if(typeof p.capacidad!=='string'||p.capacidad.startsWith('odisea.')||p.capacidad.startsWith('iliada.')||
       !globalThis.MDVForjaOro.capability(p.capacidad))throw Error('Capacidad de relevo no válida: '+p.capacidad);
    ids.add(p.id);
    return {id:p.id,capacidad:p.capacidad,input:p.input,gallery:p.gallery===true};
  });
}

function mdvOdiseaStatus(job){
  return {
    id:job.id,objetivo:job.objetivo,estado:job.estado,siguiente:job.pasos[job.cursor]?.id||null,
    recibos:job.recibos, ...(job.error?{error:job.error}:{})
  };
}

async function mdvOdiseaEjecutar(input={},context={}){
  const signal=context.signal;
  signal?.throwIfAborted();
  const id=input.id||crypto.randomUUID();
  if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,100}$/.test(id))throw Error('Identificador de Odisea inválido.');
  const key='odisea:'+id;
  const execute=async ()=>{
    if(mdvOdiseasActivas.size)throw Error('Hay otra Odisea usando el puente. Consulta o reanuda este encargo después.');
    mdvOdiseasActivas.add(id);
    try{
      signal?.throwIfAborted();
      let job=await wsIdbGet(key);
      if(input.accion==='estado'){
        if(!job)throw Error('Odisea inexistente: '+id);
        return mdvOdiseaStatus(job);
      }
      const root=typeof wsHandle==='undefined'?null:wsHandle;
      if(!job){
        const objetivo=String(input.objetivo||'').trim();
        if(!objetivo)throw Error('Indica el objetivo de la Odisea.');
        job={id,objetivo,pasos:mdvOdiseaSteps(input.pasos),cursor:0,recibos:[],estado:'pendiente',root,chat:typeof currentChatId==='undefined'?null:currentChatId};
        await wsIdbPut(key,job);
      }else if(job.estado==='completado'){
        return mdvOdiseaStatus(job);
      }else if(job.chat&&typeof currentChatId!=='undefined'&&job.chat!==currentChatId){
        throw Error('Abre el chat original de la Odisea.');
      }else if(job.root!==root&&(!job.root||!root||!await job.root.isSameEntry?.(root))){
        throw Error('Vuelve a conceder la carpeta original de la Odisea.');
      }else if((job.estado==='interrumpido'||job.estado==='ejecutando')&&!input.reintentar){
        throw Error('El último paso pudo actuar antes de interrumpirse. Comprueba su salida antes de reintentar.');
      }

      const epoch=typeof chatEpoch==='undefined'?null:chatEpoch;
      const mode=typeof wsMode==='undefined'?null:wsMode;
      const inbox=typeof mdvTurnInbox==='undefined'?[]:mdvTurnInbox;
      const seen=new Set(inbox);
      while(job.cursor<job.pasos.length){
        signal?.throwIfAborted();
        if(typeof wsHandle!=='undefined'&&wsHandle!==root)throw Error('Cambió la carpeta de la Odisea.');
        if(typeof wsMode!=='undefined'&&wsMode!==mode)throw Error('Cambió el permiso del Escudo durante el relevo.');
        if(inbox.some(entry=>entry.epoch===epoch&&!seen.has(entry))){
          job.estado='pendiente';
          await wsIdbPut(key,job);
          return {...mdvOdiseaStatus(job),mensaje:'Hay una instrucción nueva. Léela antes de continuar la misma Odisea.'};
        }
        const paso=job.pasos[job.cursor];
        const avance=(tipo,texto,ok)=>{if(typeof mdvActividadReal==='function')mdvActividadReal(tipo,texto,ok);};
        job.estado='ejecutando';
        delete job.error;
        await wsIdbPut(key,job);
        avance('Avance','Odisea · '+paso.id+' · '+paso.capacidad,true);
        let salida;
        try{
          signal?.throwIfAborted();
          const args=mdvIliadaInput(paso.input,job.recibos);
          salida=JSON.parse(await globalThis.MDVForjaOro.directRun({id:paso.capacidad,input:args,gallery:paso.gallery},signal));
          if(salida?.ok===false||salida?.persistente===false||
             salida?.aportes?.some?.(a=>a.error)||
             salida?.skipped===true||salida?.fallos?.length){
            throw Error(salida.error||salida.detail||'La capacidad informó de un fallo, omisión o resultado parcial.');
          }
        }catch(error){
          job.estado=signal?.aborted?'interrumpido':'bloqueado';
          job.error=String(error?.message||error);
          job.recibos.push({paso:paso.id,capacidad:paso.capacidad,estado:job.estado,error:job.error});
          await wsIdbPut(key,job);
          avance('Comprobación',paso.id+' · '+job.error,false);
          if(signal?.aborted)throw signal.reason||error;
          return mdvOdiseaStatus(job);
        }
        job.recibos.push({paso:paso.id,capacidad:paso.capacidad,estado:'completado',salida});
        job.cursor++;
        job.estado=job.cursor===job.pasos.length?'completado':'pendiente';
        await wsIdbPut(key,job);
        avance('Comprobación',paso.id+' · '+paso.capacidad,true);
      }
      return mdvOdiseaStatus(job);
    }finally{
      mdvOdiseasActivas.delete(id);
    }
  };
  if(typeof navigator!=='undefined'&&navigator.locks){
    return navigator.locks.request('mdv-odisea-forjas',{signal},execute);
  }
  return execute();
}

function mdvNfRegistrarForjas(){
  const oro = globalThis.MDVForjaOro;
  if(!oro || mdvNfRegistrarForjas.hecho) return;
  Object.keys(MDV_NUEVAS_FORJAS).forEach(id => {
    const spec = MDV_NUEVAS_FORJAS[id];
    globalThis['mdvForjaNueva_' + id] = (input, ctx) => mdvNuevaForjaHandler(id, input, ctx);
    oro.register({
      id: 'proyectos-' + id, name: spec.titulo, file: 'proyectos/nuevas-forjas.js', description: spec.lema,
      capabilities: [{
        id: id + '.planificar', label: spec.titulo + ': ' + spec.lema + ' (1 llamada por defecto; "ias":[…] para varias)',
        handler: 'mdvForjaNueva_' + id, tags: [id, 'plan', 'proyecto', 'colaborar'], inputs: ['peticion', 'ias?'], outputs: ['plan'], cost: 'medium'
      }]
    });
  });
  globalThis.mdvOdiseaEjecutar = mdvOdiseaEjecutar;
  oro.register({
    id:'proyectos-odisea-ejecucion',name:'Odisea',file:'proyectos/nuevas-forjas.js',
    capabilities:[{
      id:'odisea.ejecutar',label:'Ejecutar o retomar un encargo por relevos de Ilíada',
      handler:'mdvOdiseaEjecutar',tags:['odisea','iliada','trabajo','pruebas'],
      inputs:['id?','objetivo','pasos:[{id,capacidad,input,gallery?}]','accion?','reintentar?'],
      outputs:['estado','recibos']
    }]
  });
  mdvNfRegistrarForjas.hecho = true;
}
/* contrato-oro.js se carga después de este archivo: se registra cuando ya está toda la página */
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mdvNfRegistrarForjas, { once: true });
else mdvNfRegistrarForjas();

/* ═══ MENÚ LIMPIO ═══
   Las forjas de PubliForge (estudios/forjas-pc.js) se montan dentro de esta página. Las forjas antiguas
   de la casa (PixelForge incluido) viven ya en la pestaña «Herramientas de la casa» de su forja nueva. */
/* CalcoForge (Calco 2D) de PubliForge: mismo panel que las demás forjas. */
function mdvAbrirCalico(){
  return mdvAbrirForjaPC('calcoforge');
}


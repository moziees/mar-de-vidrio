/* ═══════════════════════════════════════════════════════════════
   CONTADOR DE TOKENS — Mar de Vidrio
   Acumula tokens por modelo (sesión + acumulado total).
   Comando de chat: "tokens", "gasto", "/tokens"
   ═══════════════════════════════════════════════════════════════ */

const MDV_TOKENS_KEY = 'mdv_tokens_total';
const MDV_TOKENS_SESSION_KEY = 'mdv_tokens_session_' + Date.now();

/* Estado en memoria */
const mdvTokensSesion = {};   /* { modelName: {input,output,cached,reasoning} } */

/* Cargar totales de localStorage */
function mdvTokensCargarTotal(){
  try{ return JSON.parse(localStorage.getItem(MDV_TOKENS_KEY)) || {}; }
  catch{ return {}; }
}
function mdvTokensGuardarTotal(data){
  try{ localStorage.setItem(MDV_TOKENS_KEY, JSON.stringify(data)); }catch{}
}

/* Registrar uso de un turno */
function mdvTokensRegistrar(modelName, usage){
  if(!usage) return;
  let nombre = modelName || 'desconocido';
  /* Si el medidor del mensaje tiene el paso, se apunta con el nombre exacto del modelo y no se vuelve a sumar al cerrar. */
  try{
    const paso = mdvMedida && [...mdvMedida.pasos].reverse().find(p => p.tipo === 'modelo' && !p.registrado);
    if(paso){ paso.registrado = true; if(!paso.uso) paso.uso = usage; nombre = paso.modelo; }
  }catch(_){}
  /* Sesión */
  if(!mdvTokensSesion[nombre]) mdvTokensSesion[nombre] = {input:0,output:0,cached:0,reasoning:0};
  const s = mdvTokensSesion[nombre];
  if(usage.input)     s.input     += usage.input;
  if(usage.output)    s.output    += usage.output;
  if(usage.cached)    s.cached    += usage.cached;
  if(usage.reasoning) s.reasoning += usage.reasoning;
  /* Total acumulado */
  const total = mdvTokensCargarTotal();
  if(!total[nombre]) total[nombre] = {input:0,output:0,cached:0,reasoning:0};
  const t = total[nombre];
  if(usage.input)     t.input     += usage.input;
  if(usage.output)    t.output    += usage.output;
  if(usage.cached)    t.cached    += usage.cached;
  if(usage.reasoning) t.reasoning += usage.reasoning;
  mdvTokensGuardarTotal(total);
  /* Badge visual */
  mdvTokensActualizarBadge();
}

/* Formatear número con separador de miles */
function mdvTokensFmt(n){
  if(!n || n <= 0) return '0';
  if(n >= 1000000) return (n/1000000).toFixed(1) + 'M';
  if(n >= 1000) return (n/1000).toFixed(1) + 'k';
  return String(n);
}

/* Generar resumen legible */
function mdvTokensResumen(){
  const total = mdvTokensCargarTotal();
  const lineas = [];
  /* Sesión */
  lineas.push('**📊 Contador de tokens**\n');
  lineas.push('**🕐 Sesión actual:**');
  const modelosSesion = Object.keys(mdvTokensSesion);
  if(!modelosSesion.length){
    lineas.push('Sin uso todavía.');
  } else {
    let sesIn=0, sesOut=0;
    for(const nombre of modelosSesion){
      const s = mdvTokensSesion[nombre];
      const totalT = (s.input||0)+(s.output||0);
      sesIn += s.input||0;
      sesOut += s.output||0;
      let detalle = `  · **${nombre}**: ${mdvTokensFmt(totalT)} tokens`;
      detalle += ` (↓${mdvTokensFmt(s.input)} entrada · ↑${mdvTokensFmt(s.output)} salida`;
      if(s.cached) detalle += ` · 💾${mdvTokensFmt(s.cached)} caché`;
      if(s.reasoning) detalle += ` · 🧠${mdvTokensFmt(s.reasoning)} razonamiento`;
      detalle += ')' + (s.est ? ' ≈ en parte calculado por caracteres' : '');
      lineas.push(detalle);
    }
    lineas.push(`  **Total sesión**: ↓${mdvTokensFmt(sesIn)} + ↑${mdvTokensFmt(sesOut)} = ${mdvTokensFmt(sesIn+sesOut)}`);
  }
  /* Acumulado */
  lineas.push('\n**📦 Acumulado total:**');
  const modelosTotal = Object.keys(total);
  if(!modelosTotal.length){
    lineas.push('Sin datos guardados.');
  } else {
    let acIn=0, acOut=0;
    for(const nombre of modelosTotal.sort()){
      const t = total[nombre];
      const totalT = (t.input||0)+(t.output||0);
      acIn += t.input||0;
      acOut += t.output||0;
      let detalle = `  · **${nombre}**: ${mdvTokensFmt(totalT)} tokens`;
      detalle += ` (↓${mdvTokensFmt(t.input)} · ↑${mdvTokensFmt(t.output)}`;
      if(t.cached) detalle += ` · 💾${mdvTokensFmt(t.cached)}`;
      if(t.reasoning) detalle += ` · 🧠${mdvTokensFmt(t.reasoning)}`;
      detalle += ')' + (t.est ? ' ≈' : '');
      lineas.push(detalle);
    }
    lineas.push(`  **Gran total**: ↓${mdvTokensFmt(acIn)} + ↑${mdvTokensFmt(acOut)} = ${mdvTokensFmt(acIn+acOut)}`);
  }
  lineas.push('\n_Escribe «borrar tokens» para reiniciar el acumulado._');
  return lineas.join('\n');
}

/* Badge: pequeño indicador flotante junto al input */
function mdvTokensActualizarBadge(){
  let badge = document.getElementById('mdvTokenBadge');
  if(!badge){
    badge = document.createElement('span');
    badge.id = 'mdvTokenBadge';
    badge.title = 'Tokens usados en esta sesión. Escribe "tokens" para ver detalles.';
    badge.style.cssText = 'font-size:11px;opacity:0.6;cursor:pointer;margin-left:6px;white-space:nowrap;';
    badge.onclick = () => {
      if(typeof chatInput !== 'undefined'){
        chatInput.value = 'tokens';
        if(typeof sendBtn !== 'undefined') sendBtn.click();
      }
    };
    /* Insertarlo cerca del botón enviar */
    const bar = document.querySelector('.chat-bar') || (typeof sendBtn !== 'undefined' && sendBtn.parentElement);
    if(bar) bar.appendChild(badge);
  }
  let total = 0;
  for(const nombre of Object.keys(mdvTokensSesion)){
    const s = mdvTokensSesion[nombre];
    total += (s.input||0) + (s.output||0);
  }
  badge.textContent = total > 0 ? '🔢 ' + mdvTokensFmt(total) : '';
}

/* Interceptor de chat: captura "tokens", "gasto", "/tokens", "borrar tokens" */
function mdvChatTokens(text){
  const t = text.trim().toLowerCase();
  if(t === 'tokens' || t === '/tokens' || t === 'gasto' || t === 'ver tokens' || t === 'contador de tokens'){
    const resumen = mdvTokensResumen();
    appendMsg('assistant', resumen, {modelName: 'Mar de Vidrio · tokens'});
    mdvHistoryAdd({role:'assistant', content: resumen, modelName: 'Mar de Vidrio · tokens'});
    saveCurrentChat();
    return true;
  }
  if(t === 'borrar tokens' || t === 'resetear tokens' || t === 'reiniciar tokens'){
    if(!(confirm('¿Estás seguro? Vas a borrar el acumulado de tokens: la cuenta de gasto de todos los modelos vuelve a cero. La sesión actual sigue contando.')
      && confirm('¿Realmente estás seguro?\n\nSegunda y última confirmación para borrar el acumulado de tokens.'))){
      appendMsg('assistant', 'No se ha borrado nada.', {modelName: 'Mar de Vidrio · tokens'});
      return true;
    }
    localStorage.removeItem(MDV_TOKENS_KEY);
    const aviso = '🗑️ Acumulado de tokens borrado. La sesión actual sigue contando.';
    appendMsg('assistant', aviso, {modelName: 'Mar de Vidrio · tokens'});
    mdvHistoryAdd({role:'assistant', content: aviso, modelName: 'Mar de Vidrio · tokens'});
    saveCurrentChat();
    return true;
  }
  return false;
}

/* ═══ MEDIDOR POR MENSAJE ═══
   Debajo de cada respuesta: los pasos que se han dado (cada llamada a un modelo y cada operación),
   lo que se mandó de verdad a cada modelo, cuánto tardó en empezar a contestar y en terminar,
   y el gasto de cada modelo (tokens; «≈» cuando el proveedor no los dice y se calculan por caracteres).
   Solo mide: no cambia lo que se envía ni corta nada. */
let mdvMedida = null;
const MDV_MEDIDA_ENVOLTURA = {hecho:false};
function mdvMedidaTexto(c){
  if(typeof c === 'string') return c.length;
  if(Array.isArray(c)) return c.reduce((n, p) => n + (typeof p === 'string' ? p.length : (p && typeof p.text === 'string' ? p.text.length : 0)), 0);
  return 0;
}
function mdvMedidaCaracteres(msgs){
  return (Array.isArray(msgs) ? msgs : []).reduce((n, x) => n + mdvMedidaTexto(x && (x.content ?? x.parts)), 0);
}
function mdvMedidaPlan(m){
  if(!m) return '';
  try{ if(typeof isLocalModel === 'function' && isLocalModel(m)) return 'en tu PC'; }catch(_){}
  if(m.type === 'cascade' || m.group === 'free' || !m.key) return 'gratis';
  const id = m.engine || m.id;
  if(typeof MDV_PLAN_GRATUITO !== 'undefined' && MDV_PLAN_GRATUITO.has(id)) return 'con clave · plan gratuito';
  return m.group === 'online' ? 'con clave · de pago' : 'gratis';
}
function mdvMedidaNombre(m){
  const n = (m && m.name) || 'modelo';
  return m && m.model && !String(n).includes(m.model) ? n + ' · ' + m.model : n;
}
function mdvMedidaAbierto(){
  const p = mdvMedida && mdvMedida.pasos[mdvMedida.pasos.length - 1];
  return p && p.tipo === 'modelo' && p.fin == null ? p : null;
}
/* Un paso de modelo empieza cada vez que se arma una petición (también cada motor que prueba la cascada). */
function mdvMedidaModelo(m, msgs){
  if(!mdvMedida) return;
  mdvMedidaFin('', null, 'sin respuesta');
  mdvMedida.pasos.push({tipo:'modelo', modelo:mdvMedidaNombre(m), plan:mdvMedidaPlan(m), enviados:mdvMedidaCaracteres(msgs),
    inicio:Date.now(), primera:null, fin:null, recibidos:0, uso:null, estado:'en curso', registrado:false});
}
function mdvMedidaRespuesta(){ const p = mdvMedidaAbierto(); if(p && p.primera == null) p.primera = Date.now() - p.inicio; }
function mdvMedidaFin(texto, uso, estado){
  const p = mdvMedidaAbierto(); if(!p) return;
  p.fin = Date.now() - p.inicio;
  p.recibidos = typeof texto === 'string' ? texto.length : 0;
  if(uso && !p.uso) p.uso = uso;
  p.estado = estado || (p.recibidos || p.uso ? 'ok' : 'sin respuesta');
}
function mdvMedidaOperacion(texto){
  if(!mdvMedida) return;
  const t = String(texto || '').replace(/\s+/g, ' ').trim();
  if(t) mdvMedida.pasos.push({tipo:'operacion', texto:t.slice(0, 140), en:Date.now() - mdvMedida.inicio});
}
function mdvMedidaEnvolver(){
  if(MDV_MEDIDA_ENVOLTURA.hecho) return;
  MDV_MEDIDA_ENVOLTURA.hecho = true;
  try{
    if(typeof buildRequest === 'function'){
      const original = buildRequest;
      buildRequest = function(m, messages){ try{ mdvMedidaModelo(m, messages); }catch(_){} return original.apply(this, arguments); };
    }
    if(typeof appendWebActivity === 'function'){
      const original = appendWebActivity;
      appendWebActivity = function(text){ try{ mdvMedidaOperacion(text); }catch(_){} return original.apply(this, arguments); };
    }
  }catch(_){}
}
function mdvMedidaEmpezar(){
  mdvMedidaEnvolver();
  mdvMedida = {inicio:Date.now(), pasos:[]};
}
const mdvMedidaTiempo = ms => ms == null ? '—' : ms < 1000 ? ms + ' ms' : ms < 60000 ? (ms / 1000).toFixed(1).replace('.', ',') + ' s' : Math.floor(ms / 60000) + ' min ' + Math.round(ms % 60000 / 1000) + ' s';
const mdvMedidaMiles = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
/* Cierra la medida del mensaje: la pinta debajo de la respuesta y suma al contador de tokens lo que faltaba. */
function mdvMedidaCerrar(){
  const med = mdvMedida; mdvMedida = null;
  if(!med) return null;
  const abierto = med.pasos[med.pasos.length - 1];
  if(abierto && abierto.tipo === 'modelo' && abierto.fin == null){ abierto.fin = Date.now() - abierto.inicio; abierto.estado = 'cortado'; }
  const modelos = med.pasos.filter(p => p.tipo === 'modelo');
  if(!modelos.length) return null;   // órdenes de la casa (tokens, ayuda…): sin modelo, sin gasto
  const gasto = {};
  for(const p of modelos){
    /* Si el motor no contestó ni dio cifras, no consta gasto: se enseña lo enviado, pero no se suma. */
    if(!p.uso && !p.recibidos){ p.tokens = null; p.registrado = true; continue; }
    const entrada = p.uso && p.uso.input != null ? p.uso.input : Math.ceil(p.enviados / 4);
    const salida = p.uso && p.uso.output != null ? p.uso.output : Math.ceil(p.recibidos / 4);
    const estimado = !(p.uso && p.uso.input != null && p.uso.output != null);
    p.tokens = {entrada, salida, estimado};
    if(!p.registrado && (p.enviados || p.recibidos)){
      const nombre = p.modelo;
      if(!mdvTokensSesion[nombre]) mdvTokensSesion[nombre] = {input:0,output:0,cached:0,reasoning:0};
      const s = mdvTokensSesion[nombre]; s.input += entrada; s.output += salida; if(estimado) s.est = (s.est || 0) + 1;
      const total = mdvTokensCargarTotal();
      const t = total[nombre] || (total[nombre] = {input:0,output:0,cached:0,reasoning:0});
      t.input += entrada; t.output += salida; if(estimado) t.est = (t.est || 0) + 1;
      mdvTokensGuardarTotal(total);
      p.registrado = true;
    }
    const g = gasto[p.modelo] || (gasto[p.modelo] = {plan:p.plan, entrada:0, salida:0, estimado:false});
    g.entrada += entrada; g.salida += salida; g.estimado = g.estimado || estimado;
  }
  try{ mdvTokensActualizarBadge(); }catch(_){}
  const total = Date.now() - med.inicio;
  const ops = med.pasos.length - modelos.length;
  const primera = modelos.find(p => p.primera != null && (p.recibidos || p.uso));
  const enviados = modelos.reduce((n, p) => n + p.enviados, 0);
  const conGasto = Object.entries(gasto);
  const resumen = '📏 ' + med.pasos.length + (med.pasos.length === 1 ? ' paso' : ' pasos') + ' (' + modelos.length + (modelos.length === 1 ? ' llamada al modelo' : ' llamadas a modelos') + (ops ? ', ' + ops + (ops === 1 ? ' operación' : ' operaciones') : '') + ')'
    + ' · enviado ' + mdvMedidaMiles(enviados) + ' caracteres'
    + ' · empezó a contestar en ' + mdvMedidaTiempo(primera ? (primera.inicio - med.inicio) + primera.primera : null)
    + ' · total ' + mdvMedidaTiempo(total)
    + ' · gasto: ' + (conGasto.length ? '' : 'ninguno conocido') + conGasto.map(([n, g]) => n + ' (' + g.plan + ') ' + (g.estimado ? '≈' : '') + mdvMedidaMiles(g.entrada) + ' entrada / ' + (g.estimado ? '≈' : '') + mdvMedidaMiles(g.salida) + ' salida').join(' · ');
  const lineas = med.pasos.map((p, i) => p.tipo === 'modelo'
    ? (i + 1) + '. ' + p.modelo + ' (' + p.plan + ') — enviado ' + mdvMedidaMiles(p.enviados) + ' caracteres · empezó a contestar en ' + mdvMedidaTiempo(p.primera) + ' · duró ' + mdvMedidaTiempo(p.fin) +  ' · ' + (p.tokens ? (p.tokens.estimado ? '≈' : '') + mdvMedidaMiles(p.tokens.entrada) + ' / ' + (p.tokens.estimado ? '≈' : '') + mdvMedidaMiles(p.tokens.salida) + ' tokens' : 'sin gasto conocido') + ' · ' + p.estado
    : (i + 1) + '. ' + p.texto + ' (a los ' + mdvMedidaTiempo(p.en) + ')');
  try{
    if(typeof chatMessages !== 'undefined' && chatMessages){
      const d = document.createElement('details');
      d.className = 'mdv-medida';
      d.style.cssText = 'margin:4px 0 10px 48px;padding:6px 10px;border-radius:10px;border:1px solid var(--border,#ccd);background:var(--bg-app,#fff);color:var(--text-main,#111);font-size:12px;line-height:1.45;font-style:normal;opacity:1;max-width:min(900px,92%)';
      const s = document.createElement('summary'); s.textContent = resumen;
      const ul = document.createElement('ol'); ul.style.cssText = 'margin:6px 0 0;padding-left:1.2em;list-style:none';
      for(const l of lineas){ const li = document.createElement('li'); li.textContent = l; ul.append(li); }
      const nota = document.createElement('small'); nota.className = 'hint';
      nota.textContent = '≈ = calculado por caracteres (unos 4 por token) porque el proveedor no dio la cifra. «tokens» suma el gasto de cada modelo.';
      d.append(s, ul, nota);
      chatMessages.appendChild(d);
    }
  }catch(_){}
  return {resumen, pasos:med.pasos, gasto};
}

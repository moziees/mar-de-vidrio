

/* ===== Mesa inteligente: agentes por tarjeta (sin RAG, por palabras clave) ===== */
const AGENTS_KEY = 'mdv_agents_v1';
let agentCards = [];
let smartMesaOn = localStorage.getItem('mdv_smart_mesa') === '1';

function defaultAgentCards(){
  return [
    {id:'ag-general', nombre:'Generalista', icono:'🧠', keywords:[], modelo:'', fijo:true, activo:true,
     instruccion:'Responde claro y directo, en español, sin relleno.'},
    {id:'ag-coder', nombre:'Programador', icono:'💻', modelo:'', activo:true,
     keywords:['codigo','código','programar','javascript','python','css','html','bug','error','funcion','función','script','app','web','css'],
     instruccion:'Eres el agente programador: da código completo y concreto, explica muy breve y no inventes resultados.'},
    {id:'ag-web', nombre:'Buscador', icono:'🌐', modelo:'', activo:true,
     keywords:['busca','buscar','internet','noticias','quien','quién','que es','qué es','hugging face','github','ultima','última','actual','precio','tiempo'],
     instruccion:'Eres el agente buscador: usa internet si hace falta y cita las fuentes al final.'},
    {id:'ag-archivo', nombre:'Archivista', icono:'🗂️', modelo:'', activo:true,
     keywords:['archivo','archivos','carpeta','workspace','guarda','guardar','lee','leer','lista','organiza','renombr','mueve'],
     instruccion:'Eres el agente archivista: trabajas con la carpeta del PC del usuario; lee antes de escribir y confirma lo hecho.'},
    {id:'ag-jefe', nombre:'Jefe de obra', icono:'📋', modelo:'', activo:true,
     keywords:['trabajo','plan','pasos','turno','objetivo','tarea','pendiente','siguiente'],
     instruccion:'Eres el jefe de obra: avanzas el trabajo por turnos, marcas pasos con los bloques paso:/nota:/resumen: y propones el siguiente movimiento.'}
  ];
}
function loadAgentCards(){
  try{ agentCards = JSON.parse(localStorage.getItem(AGENTS_KEY) || '[]') || []; }catch(_){ agentCards = []; }
  if(!Array.isArray(agentCards) || !agentCards.length){
    agentCards = defaultAgentCards();
    saveAgentCards();
  }
}
function saveAgentCards(){ try{ localStorage.setItem(AGENTS_KEY, JSON.stringify(agentCards)); }catch(_){} }

function toggleSmartMesa(){
  smartMesaOn = !smartMesaOn;
  localStorage.setItem('mdv_smart_mesa', smartMesaOn ? '1' : '0');
  applySmartUI();
  renderAgentPanel();
  toast(smartMesaOn ? 'Mesa inteligente activa: se convocan agentes según lo que hables' : 'Mesa inteligente desactivada');
}
function applySmartUI(){
  const btn = $('#smartMesaBtn');
  if(btn){ btn.textContent = smartMesaOn ? 'Desactivar mesa inteligente (ACTIVA)' : 'Activar mesa inteligente'; btn.classList.toggle('primary', !smartMesaOn); }
  const mb = document.getElementById('smartMenuBtn');
  if(mb) mb.setAttribute('aria-checked', smartMesaOn ? 'true' : 'false');
}


function mdvAgentWaveSize(total){
  total=Math.max(1,Number(total)||1);let hc=1;try{hc=Math.max(1,Number(navigator?.hardwareConcurrency)||1)}catch(_){}
  let ratio=null;try{ratio=typeof mdvAdaptiveResourceProfile==='function'?mdvAdaptiveResourceProfile().freeRatio:null}catch(_){}
  let n=Math.max(1,Math.floor(hc/2));
  if(ratio!==null){if(ratio<.15)n=1;else if(ratio<.30)n=Math.max(1,Math.floor(n/2));else if(ratio>.60)n=Math.max(n,hc-1)}
  return Math.min(total,n);
}
function mdvAgentSchedulerNote(total){const wave=mdvAgentWaveSize(total);return total<=wave?'Todos los especialistas relevantes pueden ejecutarse en esta oleada.':'Se mantienen '+total+' especialistas; se procesan en oleadas de '+wave+' según recursos, sin descartar ninguno.'}

/* Motor de selección: normaliza (sin tildes) y cuenta coincidencias. Coste cero. */
function normalizeText(s){
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function pickAgents(text, max){
  const t = normalizeText(text);
  const scored = [];
  for(const a of agentCards){
    if(a.activo === false) continue;
    const kws = Array.isArray(a.keywords) ? a.keywords : [];
    let score = 0;
    const hits = [];
    const vistas = new Set();
    for(const kw of kws){
      const k = normalizeText(kw).trim();
      if(k && t.includes(k) && !vistas.has(k)){
        vistas.add(k);
        score += k.includes(' ') ? 2 : 1;
        hits.push(kw);
      }
    }
    if(score > 0) scored.push({a, score, hits});
  }
  scored.sort((x, y) => y.score - x.score);
  const top = Number.isFinite(Number(max)) && Number(max)>0 ? scored.slice(0, Number(max)) : scored;
  if(!top.length){
    const g = agentCards.find(a => a.fijo && a.activo !== false) || agentCards[0];
    if(g) return [{a:g, score:0, hits:[]}];
    return [];
  }
  return top;
}

/* Tarjeta de agentes convocados en el chat */
function appendAgentsCard(picks){
  const card = document.createElement('div');
  card.className = 'ag-card';
  const head = document.createElement('div');
  head.className = 'ag-row';
  head.innerHTML = '<span class="ag-ico">🤖</span><span class="ag-name">Agentes convocados (' + picks.length + ')</span><span class="ag-why">elegidos por lo que se habla</span>';
  const rows = document.createElement('div');
  rows.className = 'ag-rows';
  rows.innerHTML = picks.map(p =>
    '<div class="ag-row" data-ag="' + escA(p.a.id) + '">' +
    '<span class="ag-state">…</span>' +
    '<span class="ag-ico">' + esc(p.a.icono || '🤖') + '</span>' +
    '<span class="ag-name">' + esc(p.a.nombre) + '</span>' +
    '<span class="ag-model"></span>' +
    '<span class="ag-why">' + esc(p.hits.length ? 'por: ' + p.hits.slice(0, 3).join(', ') : 'base (generalista)') + '</span>' +
    '</div>').join('');
  const actions = document.createElement('div');
  actions.className = 'ag-actions';
  const bSint = document.createElement('button');
  bSint.type = 'button'; bSint.className = 'mini-btn'; bSint.textContent = 'Síntesis final';
  bSint.onclick = () => runSynthesis();
  const bClose = document.createElement('button');
  bClose.type = 'button'; bClose.className = 'mini-btn'; bClose.textContent = 'Cerrar tarjeta';
  bClose.onclick = () => card.classList.add('closed');
  actions.appendChild(bSint); actions.appendChild(bClose);
  card.appendChild(head); card.appendChild(rows); card.appendChild(actions);
  chatMessages.appendChild(card);
  scrollBottom();
  card.setState = (id, st, modelName) => {
    const row = rows.querySelector('[data-ag="' + id + '"]');
    if(!row) return;
    const s = row.querySelector('.ag-state');
    if(st === 'ok'){ s.textContent = '✓'; s.className = 'ag-state st-ok'; }
    else if(st === 'err'){ s.textContent = '✕'; s.className = 'ag-state st-err'; }
    else { s.textContent = '…'; }
    if(modelName) row.querySelector('.ag-model').textContent = modelName;
    scrollBottom();
  };
  card.close = () => card.classList.add('closed');
  return card;
}

/* Panel de tarjetas */
function renderAgentPanel(){
  const cont = $('#agentList');
  if(!cont) return;
  cont.innerHTML = agentCards.map(a => {
    const opts = '<option value="">Modelo activo</option>' + models.map(m =>
      '<option value="' + escA(m.id) + '"' + (a.modelo === m.id ? ' selected' : '') + '>' + esc(m.name) + '</option>').join('');
    return '<div class="agent-row">' +
      '<input type="checkbox" ' + (a.activo !== false ? 'checked' : '') + ' onchange="toggleAgentActive(\'' + escA(a.id) + '\')" title="Agente activo">' +
      '<span class="ag-ico">' + esc(a.icono || '🤖') + '</span>' +
      '<b style="font-size:12.5px">' + esc(a.nombre) + '</b>' +
      '<select onchange="agentModelChange(\'' + escA(a.id) + '\', this.value)">' + opts + '</select>' +
      '<span class="kws">' + esc((a.keywords || []).join(', ') || '(sin palabras clave: solo si es fijo)') + '</span>' +
      '<span class="ws-acts">' +
      '<button class="ws-act" type="button" title="Editar palabras clave" onclick="editAgentKeywords(\'' + escA(a.id) + '\')">✎</button>' +
      '<button class="ws-act" type="button" title="Editar instrucción" onclick="editAgentInstr(\'' + escA(a.id) + '\')">🗨</button>' +
      '<button class="ws-act danger" type="button" title="Borrar agente" onclick="delAgentCard(\'' + escA(a.id) + '\')">✕</button>' +
      '</span></div>';
  }).join('');
  applySmartUI();
}
function newAgentCard(){
  const name = prompt('Nombre del agente (ej. «Traductor», «Revisor»):');
  if(name === null) return;
  const n = name.trim();
  if(!n){ toast('Escribe un nombre'); return; }
  const icono = (prompt('Un emoji para la tarjeta (Enter = 🤖):', '🤖') || '🤖').trim().slice(0, 3) || '🤖';
  const kws = (prompt('Palabras clave separadas por comas (según lo que se hable para convocarlo):', '') || '').split(',').map(s => s.trim()).filter(Boolean);
  agentCards.push({
    id: 'ag' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    nombre: n, icono, keywords: kws, modelo: '', activo: true,
    instruccion: 'Eres el agente «' + n + '»: ayudas según tu especialidad, breve y concreto.'
  });
  saveAgentCards(); renderAgentPanel();
  toast('Agente creado: ' + n);
}
function editAgentKeywords(id){
  const a = agentCards.find(x => x.id === id); if(!a) return;
  const kws = prompt('Palabras clave del agente «' + a.nombre + '» (separadas por comas, sin tildes importa poco):', (a.keywords || []).join(', '));
  if(kws === null) return;
  a.keywords = kws.split(',').map(s => s.trim()).filter(Boolean);
  saveAgentCards(); renderAgentPanel();
  toast('Palabras clave actualizadas');
}
function editAgentInstr(id){
  const a = agentCards.find(x => x.id === id); if(!a) return;
  const ins = prompt('Instrucción del agente «' + a.nombre + '» (lo que siempre debe hacer):', a.instruccion || '');
  if(ins === null) return;
  a.instruccion = ins.trim();
  saveAgentCards(); renderAgentPanel();
  toast('Instrucción actualizada');
}
function agentModelChange(id, mid){
  const a = agentCards.find(x => x.id === id); if(!a) return;
  a.modelo = mid || '';
  saveAgentCards();
  toast(a.nombre + ': ' + (mid ? (models.find(m => m.id === mid) || {}).name || 'modelo fijado' : 'usará el modelo activo'));
}
function toggleAgentActive(id){
  const a = agentCards.find(x => x.id === id); if(!a) return;
  a.activo = (a.activo === false);
  saveAgentCards(); renderAgentPanel();
}
function delAgentCard(id){
  const a = agentCards.find(x => x.id === id); if(!a) return;
  agentCards = agentCards.filter(x => x.id !== id);
  saveAgentCards(); renderAgentPanel();
  toast('Agente borrado');
}
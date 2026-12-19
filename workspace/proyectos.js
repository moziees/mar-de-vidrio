
/* ═══ PROYECTOS · perfil + sala P2P + carpeta + trabajo + hilo del foro ═══ */
const PY_LS = 'mdv_proyectos_v1';
function mdvProyLeer(){ try{ return JSON.parse(localStorage.getItem(PY_LS) || '[]'); }catch(_){ return []; } }
function mdvProyGuardar(l){ guardarColeccionLocal(PY_LS,l || [],'los proyectos'); }
function mdvProyFrase(p){ if(!p.frase) p.frase = 'mdv-' + Math.random().toString(36).slice(2, 10); return p.frase; }
function mdvProyPorId(id){ return mdvProyLeer().find(x => x.id === id) || null; }
function redQuien(){
  try{ const p = profiles.find(x => x.id === currentProfileId); if(p && p.name) return p.name; }catch(_){}
  return 'Usuario';
}
function mdvProyCrea(){
  const nomEl = document.getElementById('pyNombre'), objEl = document.getElementById('pyObjetivo');
  const nombre = nomEl ? nomEl.value.trim() : '';
  if(!nombre){ toast('Pon un nombre al proyecto', 'err'); return; }
  const lista = mdvProyLeer();
  const p = {
    id: 'py' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    nombre, objetivo: (objEl ? objEl.value.trim() : ''),
    sala: 'proyecto-' + nfSlug(nombre), frase: '', carpeta: 'proyectos/' + nfSlug(nombre),
    perfilId: currentProfileId || '', perfil: redQuien(), hiloId: '', jobId: '', creado: Date.now()
  };
  mdvProyFrase(p);
  lista.unshift(p);
  mdvProyGuardar(lista);
  mdvProyPinta();
  toast('Proyecto «' + p.nombre + '» creado');
}
function mdvProyConecta(p){
  if(!p) return;
  mdvProyFrase(p);
  mdvProyGuardar(mdvProyLeer().map(x => x.id === p.id ? p : x));
  closePanel();
  openPanel('p2p');
  const si = document.getElementById('p2pSala'), fi = document.getElementById('p2pFrase');
  if(si) si.value = p.sala;
  if(fi) fi.value = p.frase;
  redConectar();
  toast('Sala del proyecto «' + p.nombre + '»: ' + p.sala);
}
async function mdvProyAPc(p){
  if(!p) return;
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» primero', 'err'); openPanel('workspace'); return; }
  mdvProyFrase(p);
  const carpeta = p.carpeta || ('proyectos/' + nfSlug(p.nombre));
  let miembros = [];
  try{
    const ids = JSON.parse(localStorage.getItem('mdv_identidades') || '{}');
    miembros = Object.keys(ids).map(n => ({ nombre: n, huella: ids[n].huella }));
  }catch(_){}
  try{
    await wsWrite(carpeta + '/proyecto.json', JSON.stringify({
      id: p.id, nombre: p.nombre, objetivo: p.objetivo, sala: p.sala, frase: p.frase,
      carpeta, perfil: p.perfil, perfilId: p.perfilId, hiloId: p.hiloId || '', jobId: p.jobId || '',
      miembros, actualizado: new Date().toISOString()
    }, null, 2));
    await wsWrite(carpeta + '/README.md', '# ' + p.nombre + '\n\n' + (p.objetivo || 'Sin objetivo escrito.') + '\n\n'
      + '· Sala P2P: `' + p.sala + '`\n'
      + '· Perfil: ' + (p.perfil || '—') + '\n· Creado: ' + new Date(p.creado).toLocaleString() + '\n');
    toast('Proyecto → PC: ' + carpeta + '/');
  }catch(e){ toast('No se pudo escribir: ' + ((e && e.message) || e), 'err'); }
}
function mdvProyTrabajo(p){
  if(!p)return false;
  closePanel();
  if(chatInput.value.trim()||attachments.length){toast('Se conserva tu borrador. Envíalo antes de abrir el proyecto.');return false;}
  chatInput.value=['Proyecto '+p.nombre,p.objetivo,p.carpeta?'Ruta del proyecto: '+p.carpeta:''].filter(Boolean).join('\n');
  mdvRefreshChatSend();chatInput.focus();return true;
}
async function mdvProyAuto(p){
  if(mdvProyTrabajo(p))await sendMessage();
}
async function mdvProyForo(p){async function mdvProyRed(p){
  if(!p) return;
  const texto='Proyecto · '+p.nombre+(p.objetivo?'\n\n'+p.objetivo:'');
  const extra={tema:'Proyecto',proyecto:p.id,proyectoNombre:p.nombre,narrativa:p.narrativaRef||null,comunidad:redSocialSala?.id||'',canal:redSocialSala?.canal||''};
  const post=await redPublicar(texto,'muro',extra,crypto.randomUUID());redPinta();if(typeof redSocialDifundir==='function')redSocialDifundir(post);abrirVentana('red');document.querySelector('#redBar [data-r="muro"]')?.click();return post;
}

  if(!p) return;
  closePanel(); openPanel('red');
  abrirModuloSocial('foro');
  const d = redDatos();
  let hilo = (p.hiloId && d.foro.find(x => x.id === p.hiloId)) || d.foro.find(x => x.proyecto === p.id);
  if(!hilo){
    hilo = await redPublicar('HILO: ' + p.nombre, 'foro', { cuerpo: p.objetivo || '', etiqueta: 'proyecto', proyecto: p.id, proyectoNombre: p.nombre });
    p.hiloId = hilo.id;
    mdvProyGuardar(mdvProyLeer().map(x => x.id === p.id ? p : x));
    if(typeof redForoDifunde === 'function'){ try{ await redForoDifunde({ tipo: 'hilo', hilo }); }catch(_){} }
    toast('Hilo abierto en el foro: «' + p.nombre + '»');
  }else{
    p.hiloId = hilo.id;
    mdvProyGuardar(mdvProyLeer().map(x => x.id === p.id ? p : x));
    const el = document.querySelector('[data-hilo="' + hilo.id + '"]');
    if(el && el.scrollIntoView) el.scrollIntoView({ block: 'center' });
    toast('Hilo del proyecto «' + p.nombre + '»');
  }
}
function mdvProyBorra(id){
  const p = mdvProyPorId(id); if(!p) return;
  if(!confirm('¿Quitar el proyecto «' + p.nombre + '» de la lista?\n\nNo borra la carpeta, el hilo ni la sala.')) return;
  mdvProyGuardar(mdvProyLeer().filter(x => x.id !== id));
  mdvProyPinta();
  toast('Proyecto quitado de la lista');
}
function mdvProyCopiaFrase(p){
  const txt = 'Sala: ' + p.sala + '\nFrase: ' + mdvProyFrase(p);
  try{ navigator.clipboard.writeText(txt); toast('Sala y frase copiadas para invitar'); }
  catch(_){ prompt('Copia para invitar:', txt); }
}
function mdvProyPinta(){
  const caja = document.getElementById('profProyectos'); if(!caja) return;
  let ident = 0;
  try{ ident = Object.keys(JSON.parse(localStorage.getItem('mdv_identidades') || '{}')).length; }catch(_){}
  const lista = mdvProyLeer();
  caja.innerHTML = '<div class="group-label" style="margin-top:12px">Proyectos compartidos</div>'
    + '<span style="font-size:11.5px;color:var(--text-muted);line-height:1.45">Un proyecto une <b>perfil + sala P2P + carpeta + trabajo + hilo del foro</b>. La frase de sala es la llave: pásala solo a quien invites.</span>'
    + '<div class="red-sub" style="margin-top:6px"><input id="pyNombre" class="red-in" placeholder="Nombre del proyecto"><input id="pyObjetivo" class="red-in" placeholder="Objetivo (una frase)"><button class="panel-btn primary" id="pyBtn" style="width:auto;padding:7px 12px">＋ Crear proyecto</button></div>'
    + '<div id="pyLista"></div>';
  document.getElementById('pyBtn').addEventListener('click', mdvProyCrea);
  const l = document.getElementById('pyLista');
  if(!lista.length){ l.innerHTML = '<div class="hint" style="margin:0">Sin proyectos todavía. Crea uno y tendrás sala, carpeta, chat e hilo enlazados.</div>'; return; }
  l.innerHTML = lista.map(p => '<div class="prof-card" style="margin-top:6px">'
    + '<div class="prof-card-head">📦 ' + mfEsc(p.nombre) + '<small>' + new Date(p.creado).toLocaleDateString('es-ES') + (p.estado === 'hecho' ? ' · ✅ hecho' : '') + '</small></div>'
    + (p.objetivo ? '<div class="tx">🎯 ' + mfEsc(p.objetivo) + '</div>' : '')
    + '<div class="tx">💬 <b>' + mfEsc(p.sala) + '</b> · frase <code style="font-size:10.5px">' + mfEsc(mdvProyFrase(p)) + '</code> · ' + (ident || 1) + ' identidad(es)'
    + (p.carpeta ? ' · <code style="font-size:10.5px">' + mfEsc(p.carpeta) + '</code>' : '') + '</div>'
    + '<div class="prof-card-actions">'
    + '<button class="mini-btn" data-py="sala" data-id="' + p.id + '">📡 Sala</button>'
    + '<button class="mini-btn" data-py="pc" data-id="' + p.id + '">📁 Carpeta PC</button>'
    + '<button class="mini-btn" data-py="job" data-id="' + p.id + '">Preparar en chat</button>'
    + '<button class="mini-btn" data-py="auto" data-id="' + p.id + '">Enviar al chat</button>'
    + '<button class="mini-btn" data-py="foro" data-id="' + p.id + '">💬 Hilo foro</button>'
    + '<button class="mini-btn" data-py="red" data-id="' + p.id + '">Muro</button>'
    + '<button class="mini-btn" data-py="copiar" data-id="' + p.id + '">📋 Invitar</button>'
    + '<button class="mini-btn danger" data-py="del" data-id="' + p.id + '">✕</button>'
    + '</div></div>').join('');
  l.querySelectorAll('button[data-py]').forEach(b => b.addEventListener('click', () => {
    const p = mdvProyPorId(b.dataset.id); if(!p) return;
    if(b.dataset.py === 'sala') mdvProyConecta(p);
    else if(b.dataset.py === 'pc') mdvProyAPc(p);
    else if(b.dataset.py === 'job') mdvProyTrabajo(p);
    else if(b.dataset.py === 'auto') mdvProyAuto(p);
    else if(b.dataset.py === 'foro') mdvProyForo(p);
    else if(b.dataset.py === 'red') mdvProyRed(p).catch(e=>toast(e.message,'err'));
    else if(b.dataset.py === 'copiar') mdvProyCopiaFrase(p);
    else if(b.dataset.py === 'del') mdvProyBorra(p.id);
  }));
}
try{ if(document.getElementById('sec-perfiles') && !document.getElementById('sec-perfiles').hidden) renderProfilePanel(); }catch(_){}

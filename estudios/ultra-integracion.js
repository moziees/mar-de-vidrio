let mdvUfMarcoActual=null;

async function ufMontar(panel) {
  var raiz = document.getElementById('ufRaiz'); if (!raiz || raiz.dataset.listo) return;
  var fuente = '';
  try { fuente = await mdvCargarEstudio("ufEstudioHTML"); } catch (e) { console.error(e); }
  if (raiz.dataset.listo) return;
   if (!fuente) { raiz.insertAdjacentHTML('beforeend', '<p class="panel-note err">No se pudo cargar UltraForge.</p>'); return; }
  var semilla = 'null';
  try {
    var m = forjaModeloActual(), cfg = null;
    if (m && m.type === 'ollama') cfg = { provider: 'ollama', serverUrl: String(m.url || 'http://127.0.0.1:11434').replace(/\/api\/.*$/, '').replace(/\/+$/, ''), model: m.model || '' };
    else if (m && m.type === 'gemini') cfg = { provider: 'gemini', model: m.model || ((String(m.url || '').match(/models\/([^:\/]+):generateContent/) || [])[1] || 'gemini-2.5-flash'), apiKey: m.key || '' };
    else if (m && /\/v1\/chat\/completions/.test(String(m.url || ''))) cfg = { provider: 'openai', serverUrl: String(m.url).replace(/\/v1\/chat\/completions.*$/, ''), model: m.model || 'default', apiKey: m.key || '' };
    if (cfg) semilla = JSON.stringify(cfg);
  } catch (e) { }
  var marco = document.createElement('iframe');
  marco.setAttribute('allow', 'autoplay; fullscreen; gamepad');
  marco.setAttribute('title', 'UltraForge');
  if (fuente && typeof fuente === 'object' && fuente.type === 'iframe-src' && fuente.src) {
    marco.addEventListener('load', function () {
      try { marco.contentWindow.postMessage({ tipo: 'mdv-ultraforge-ia', config: JSON.parse(semilla) }, '*'); } catch (e) { console.error(e); }
    }, { once: true });
    marco.setAttribute('src', fuente.src);
  } else {
    fuente = String(fuente || '').split('__MDV_UF_IA_SEED__').join(semilla);
    marco.setAttribute('srcdoc', fuente);
  }
  raiz.appendChild(marco); mdvUfMarcoActual=marco; raiz.dataset.listo = '1';
}

window.ufAdjuntarActivoMultimedia=async function(manifest){
  if(!mdvUfMarcoActual||!mdvUfMarcoActual.contentWindow)throw Error('Abre UltraForge antes de enviar multimedia.');
  const pieza=typeof mdvMultimediaJuegoResolver==='function'?mdvMultimediaJuegoResolver(manifest):null;
  if(!pieza)throw Error('El activo ya no está disponible en la Galería Multimedia.');
  mdvUfMarcoActual.contentWindow.postMessage({tipo:'mdv-game-asset',manifest:JSON.parse(JSON.stringify(manifest)),media:{url:pieza.url,mime:pieza.mime,kind:pieza.kind,nombre:pieza.nombre}},'*');
  return true;
};

/* Brazo del chat: la mesa de agentes de UltraForge diseña el juego con tus objetos y lo deja en marcha. */
globalThis.mdvUfCrear=async function(idea){
  idea=String(idea||'').trim();
  if(idea.length<8)throw Error('Describe el juego con al menos una frase (input: {"idea":"..."}).');
  forjaVer('ultraforge');
  await ufMontar();
  const limite=Date.now()+60000;
  while(!(mdvUfMarcoActual&&mdvUfMarcoActual.contentWindow)){
    if(Date.now()>limite)throw Error('UltraForge no terminó de abrirse.');
    await new Promise(r=>setTimeout(r,200));
  }
  const marco=mdvUfMarcoActual, id='uf'+Date.now();
  return new Promise((ok,mal)=>{
    let visto=false, insistir=0;
    const fin=(f,v)=>{clearInterval(insistir);clearTimeout(tope);window.removeEventListener('message',oir);f(v);};
    const oir=e=>{
      const d=e.data||{};
      if(e.source!==marco.contentWindow||d.id!==id)return;
      if(d.tipo==='mdv-uf-recibido'){visto=true;clearInterval(insistir);}
      if(d.tipo==='mdv-uf-hecho')d.ok?fin(ok,d.juego):fin(mal,Error(d.error||'UltraForge no pudo crear el juego.'));
    };
    const enviar=()=>{if(!visto)marco.contentWindow.postMessage({tipo:'mdv-uf-crear',id,idea},'*');};
    const tope=setTimeout(()=>fin(mal,Error('UltraForge no respondió a tiempo.')),300000);
    window.addEventListener('message',oir);
    insistir=setInterval(enviar,500);enviar();
  });
};

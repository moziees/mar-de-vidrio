
/* ═══════════ MUNDOFORGE · OJOS · FORGE-GIT · port de Oberon Max ═══════════ */
const MD_LS = 'mdv_forjas_mundo_v1';
const MD_CFG = { tope_global: 0, valor_max: 0, cola_max: 0, por_dueno: 0 }; /* 0 = sin límite; configurables */
let mdInit = false, ojInit = false, fgInit = false, ojA = null, ojB = null;

function mdLeer(){ try{ return Object.assign({ libro: [], cola: [], espejos: [], config: {} }, JSON.parse(localStorage.getItem(MD_LS) || '{}')); }catch(_){ return { libro: [], cola: [], espejos: [], config: {} }; } }
function mdCfg(){ const d=mdLeer(),c=Object.assign({},MD_CFG,d.config||{}); for(const k of Object.keys(c))c[k]=Math.max(0,Number(c[k])||0); return c; }
function mdLimite(c,n){ return !c || n < c; }
function mdLimiteTxt(n){ return n>0?String(n):'∞'; }
function mdGuardar(d){ try{ localStorage.setItem(MD_LS,JSON.stringify(d)); }catch(e){ mdStat('No se pudo guardar MundoForge: '+e.message,'err'); throw e; } }
function mdFirma(nombre){ let h = 0; for(const c of String(nombre).trim().toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'f' + h.toString(36); }
function mdStat(t, tipo){ const e = document.getElementById('mdStat'); if(e){ e.textContent = t || ''; e.className = 'vg-stat' + (tipo ? ' ' + tipo : ''); } }

function mdPedir(){
  const nombre = document.getElementById('mdNombre').value.trim();
  const dueno = document.getElementById('mdDueno').value.trim() || 'anónimo';
  const cfg=mdCfg(); const bruto=Math.max(1,Number(document.getElementById('mdValor').value)||120); const valor=cfg.valor_max?Math.min(cfg.valor_max,bruto):bruto;
  const mundo = document.getElementById('mdMundo').value;
  if(!nombre){ mdStat('Pon el nombre del objeto.', 'err'); return; }
  const d = mdLeer();
  const firma = mdFirma(nombre);
  /* el validador decide ANTES de tocar el mundo (port textual) */
  if(d.libro.some(o => o.firma === firma) || d.cola.some(o => o.firma === firma)){
    d.espejos.push({ nombre, dueno, valor: 0, nota: 'no existe. como tu ataque', cuando: new Date().toISOString() });
    mdGuardar(d);
    mdPintar(); mdStat('Rechazado: objeto repetido (firma ' + firma + '). Espejo entregado.', 'err'); return;
  }
  if(!mdLimite(cfg.cola_max,d.cola.length)){ mdStat('Cola en el tope opcional ('+cfg.cola_max+'). Puedes subirlo o poner 0 para no limitar.', 'err'); return; }
  const suyos = d.cola.filter(o => o.dueno === dueno).length;
  if(!mdLimite(cfg.por_dueno,suyos)){ mdStat('Tope opcional por dueño: '+dueno+' ya tiene '+suyos+'. Pon 0 para no limitar.', 'err'); return; }
  if(!mdLimite(cfg.tope_global,d.libro.length)){ mdStat('Libro en el tope opcional ('+cfg.tope_global+'). Puedes ampliarlo o poner 0 para no limitar.', 'err'); return; }
  d.cola.push({ id:'mundo:'+firma+':'+Date.now().toString(36), schema:'mdv-mundo-objeto-v1', nombre, dueno, valor, mundo, firma, cuando:new Date().toISOString() });
  mdGuardar(d);
  document.getElementById('mdNombre').value = '';
  mdPintar();
  mdStat('En cola ('+d.cola.length+'/'+mdLimiteTxt(cfg.cola_max)+'): «'+nombre+'» · valor '+valor+' · '+mundo+'. Pulsa ⚒️ Atender.');
}

async function mdAtender(){
  const d = mdLeer();
  if(!d.cola.length){ mdStat('La cola está vacía.', 'err'); return; }
  const obj = d.cola[0];
  mdStat('⚒️ ' + ((forjaModeloActual() && (forjaModeloActual().name || forjaModeloActual().id)) || 'el modelo') + ' escribiendo la ficha de «' + obj.nombre + '»…');
  try{
    const ficha = await nfIA([{ role:'user', content:
      'Escribe la ficha de un objeto único para el libro de FORGE WORLDS. Nombre: «' + obj.nombre + '». Mundo: ' + obj.mundo + '. Dueño: ' + obj.dueno + '. Valor: ' + obj.valor + '.\nFormato exacto (4 líneas):\nQUÉ ES: una frase.\nPODER: una frase concreta.\nREQUISITO: qué cuesta o qué exige.\nLEMA: una frase corta con voz de leyenda.\nDevuelve solo esas 4 líneas.' }]);
    obj.slot = d.libro.length + 1;
    obj.ficha = String(ficha || '').trim();
    obj.atendido = new Date().toISOString();
    d.libro.push(obj);
    d.cola.shift();
    mdGuardar(d);
    mdPintar();
    const cfg=mdCfg(); mdStat('Slot #'+obj.slot+' escrito con firma '+obj.firma+'. Libro: '+d.libro.length+'/'+mdLimiteTxt(cfg.tope_global));
    toast('MundoForge: objeto entró en el libro');
  }catch(e){ mdStat('Falló la ficha: ' + ((e && e.message) || e), 'err'); }
}

function mdPintar(){
  const d = mdLeer();
  const st = document.getElementById('mdEstado');
  const cfg=mdCfg();
  if(st) st.textContent='libro '+d.libro.length+'/'+mdLimiteTxt(cfg.tope_global)+' · cola '+d.cola.length+'/'+mdLimiteTxt(cfg.cola_max)+' · espejos '+d.espejos.length+' · valor máx '+mdLimiteTxt(cfg.valor_max)+' · por dueño '+mdLimiteTxt(cfg.por_dueno)+' · 0 = sin límite';
  const caja = document.getElementById('mdLibro');
  if(caja){
    caja.innerHTML = '';
    if(!d.libro.length){ caja.innerHTML = '<div class="nf-vacio" style="font-size:12px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:10px;text-align:center">El libro está vacío. Pide el primer objeto.</div>'; }
    [...d.libro].reverse().forEach(o => {
      const fila = document.createElement('div'); fila.className = 'vg-guardado';
      const b = document.createElement('button'); b.className = 'vg-abrir'; b.type = 'button';
      b.innerHTML = '<b>#' + o.slot + ' ' + mfEsc(o.nombre) + '</b><small>' + mfEsc(o.dueno) + ' · valor ' + o.valor + ' · ' + mfEsc(o.mundo) + ' · firma ' + o.firma + '</small>';
      b.addEventListener('click', () => { document.getElementById('mdStat').textContent = o.ficha || '(sin ficha)'; });
      fila.appendChild(b); mdAccionesObjeto(fila,o); caja.appendChild(fila);
    });
  }
  if(d.espejos.length){
    const espejo = d.espejos[d.espejos.length - 1];
    if(caja) caja.insertAdjacentHTML('beforeend', '<div style="font-size:11px;color:var(--text-muted);margin-top:6px">🪞 último espejo: «' + mfEsc(espejo.nombre) + '» — ' + mfEsc(espejo.nota) + '</div>');
  }
}


function mdObjetoPortable(o){
  if(!o)throw Error('No hay objeto seleccionado.');
  return {schema:'mdv-mundo-objeto-v1',id:o.id||('mundo:'+o.firma),nombre:o.nombre||'',dueno:o.dueno||'',valor:Number(o.valor)||0,mundo:o.mundo||'',firma:o.firma||mdFirma(o.nombre||''),ficha:o.ficha||'',creado:o.cuando||'',atendido:o.atendido||'',sourceRef:{kind:'mundo',id:o.id||('mundo:'+o.firma)}};
}
function mdObjetoPorId(id){const d=mdLeer();return d.libro.find(x=>(x.id||('mundo:'+x.firma))===id)||null}
window.mdImportarObjeto=function(data){
  if(!data||data.schema!=='mdv-mundo-objeto-v1'||!data.nombre)throw Error('Objeto MundoForge no válido.');
  const d=mdLeer(),firma=data.firma||mdFirma(data.nombre),id=data.id||('mundo:'+firma);
  const existente=d.libro.find(x=>(x.id||('mundo:'+x.firma))===id||x.firma===firma);
  if(existente)Object.assign(existente,data,{id,firma});else d.libro.push({...data,id,firma,slot:d.libro.length+1});
  mdGuardar(d);mdPintar();mdStat('Objeto importado: '+data.nombre);return true;
};
async function mdObjetoGaleria(o){
  const data=mdObjetoPortable(o),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  if(typeof galGuardar!=='function')throw Error('Galería no disponible.');
  const previo=(globalThis.galeriaItems||[]).find(x=>x.mundoRef===data.id&&x.blob instanceof Blob);
  return previo||galGuardar({kind:'text',blob,nombre:(typeof nfSlug==='function'?nfSlug(data.nombre):data.firma)+'.mundo.json',prov:'MundoForge',mundoRef:data.id,sourceRef:data.sourceRef,schema:data.schema});
}
async function mdObjetoRedes(o){
  const data=mdObjetoPortable(o),pieza=await mdObjetoGaleria(o);
  const texto='🌍 '+data.nombre+' · '+data.mundo+(data.ficha?'\n\n'+data.ficha:'');
  let post;
  if(typeof redPublicarCreacion==='function')post=await redPublicarCreacion(texto,pieza,'MundoForge',(typeof redSocialSala!=='undefined'&&redSocialSala?.id)||'',true,'',(typeof redSocialSala!=='undefined'&&redSocialSala?.canal)||'');
  else if(typeof redPublicar==='function')post=await redPublicar(texto,'muro',{tema:'MundoForge',mundoRef:data.id},crypto.randomUUID());
  else throw Error('Redes no disponibles.');
  if(typeof redPinta==='function')redPinta(); if(typeof redSocialDifundir==='function')redSocialDifundir(post); if(typeof abrirVentana==='function')abrirVentana('red');
  return post;
}
async function mdObjetoP2P(o){const data=mdObjetoPortable(o);if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),(typeof nfSlug==='function'?nfSlug(data.nombre):data.firma)+'.mundo.json','application/json',{sourceRef:data.sourceRef});}
async function mdObjetoPC(o){const data=mdObjetoPortable(o);if(typeof wsHandle==='undefined'||!wsHandle)throw Error('Conecta «Archivos del PC».');const slug=typeof nfSlug==='function'?nfSlug(data.nombre):data.firma;await wsRawWrite('mdv_forjas/mundo/objetos/'+slug+'.json',JSON.stringify(data,null,2));return data}
function mdObjetoJuego(o){const data=mdObjetoPortable(o);if(typeof vgAdjuntarMundo==='function')return vgAdjuntarMundo(data);localStorage.setItem('mdv_vg_mundo_pendiente_v1',JSON.stringify(data));return true}
function mdAccionesObjeto(fila,o){
  const mk=(txt,title,fn)=>{const b=document.createElement('button');b.type='button';b.className='nf-mini';b.textContent=txt;b.title=title;b.onclick=()=>Promise.resolve(fn()).then(()=>mdStat(title+' · listo')).catch(e=>mdStat(e.message,'err'));return b};
  fila.append(mk('▣','Guardar en Galería',()=>mdObjetoGaleria(o)),mk('Red','Publicar en Redes/Perfil',()=>mdObjetoRedes(o)),mk('P2P','Enviar por P2P/E2E',()=>mdObjetoP2P(o)),mk('Juego','Vincular al juego',()=>mdObjetoJuego(o)),mk('PC','Guardar objeto en PC',()=>mdObjetoPC(o)));
}
function mdConfigGuardar(){
  const d=mdLeer();d.config={tope_global:Math.max(0,Number(document.getElementById('mdTope')?.value)||0),valor_max:Math.max(0,Number(document.getElementById('mdVmax')?.value)||0),cola_max:Math.max(0,Number(document.getElementById('mdCola')?.value)||0),por_dueno:Math.max(0,Number(document.getElementById('mdPorDueno')?.value)||0)};mdGuardar(d);mdPintar();mdStat('Topes opcionales guardados. 0 significa sin límite.');
}
function initMd(){
  if(mdInit||!document.getElementById('mdRaiz'))return;mdInit=true;
  document.getElementById('mdBtnPedir')?.addEventListener('click',mdPedir);document.getElementById('mdBtnAtender')?.addEventListener('click',mdAtender);document.getElementById('mdBtnPC')?.addEventListener('click',mdAlPC);document.getElementById('mdBtnCfg')?.addEventListener('click',mdConfigGuardar);
  document.getElementById('mdNombre')?.addEventListener('keydown',e=>{if(e.key==='Enter')mdPedir()});
  const c=mdCfg();for(const [id,k] of [['mdTope','tope_global'],['mdVmax','valor_max'],['mdCola','cola_max'],['mdPorDueno','por_dueno']]){const e=document.getElementById(id);if(e)e.value=String(c[k]||0)}mdPintar();
}

async function mdAlPC(){
  if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta en «Archivos del PC» y vuelve a intentarlo', 'err'); return; }
  try{
    await wsRawWrite('mdv_forjas/mundo/libro_de_mundos.json', JSON.stringify({ ...mdLeer(), config: mdCfg() }, null, 2));
    mdStat('→ PC: mdv_forjas/mundo/libro_de_mundos.json');
    toast('MundoForge: libro en tu PC');
  }catch(e){ mdStat('No se pudo escribir: ' + ((e && e.message) || e), 'err'); }
}

/* ---------- OJOS: medir píxeles de verdad ---------- */
function ojCargar(file, cual){
  const img = document.getElementById(cual === 'A' ? 'ojImgA' : 'ojImgB');
  const fr = new FileReader();
  fr.onload = () => { img.src = fr.result; img.hidden = false; if(cual === 'A') ojA = fr.result; else ojB = fr.result; };
  fr.readAsDataURL(file);
}
function ojDatosImg(dataUrl, cb){
  const img = new Image();
  img.onload = () => {
    const esc = Math.min(1, 256 / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * esc)), h = Math.max(1, Math.round(img.height * esc));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0, w, h);
    const px = x.getImageData(0, 0, w, h).data;
    let brillo = 0, sat = 0, negros = 0, blancos = 0, bordes = 0;
    const dominios = {};
    const gris = new Float32Array(w * h);
    for(let i = 0, p = 0; i < px.length; i += 4, p++){
      const r = px[i], g = px[i + 1], b = px[i + 2];
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      gris[p] = l; brillo += l;
      sat += (Math.max(r, g, b) - Math.min(r, g, b));
      if(l < 16) negros++;
      if(l > 240) blancos++;
      const q = (r >> 5) + ',' + (g >> 5) + ',' + (b >> 5);
      dominios[q] = (dominios[q] || 0) + 1;
    }
    const total = w * h;
    for(let yy = 1; yy < h - 1; yy++) for(let xx = 1; xx < w - 1; xx++){
      const p = yy * w + xx;
      const dif = Math.abs(gris[p] - gris[p - 1]) + Math.abs(gris[p] - gris[p - w]);
      if(dif > 32) bordes++;
    }
    const dom = Object.entries(dominios).sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([k, n]) => { const [r, g, b] = k.split(',').map(v => Number(v) * 32 + 16); return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('') + ' (' + Math.round(n / total * 100) + '%)'; });
    const res = {
      brillo: Math.round(brillo / total),
      contraste: Math.round(Math.sqrt(gris.reduce((s, v) => s + (v - brillo / total) ** 2, 0) / total)),
      saturacion: Math.round(sat / total),
      negros: Math.round(negros / total * 100),
      blancos: Math.round(blancos / total * 100),
      bordes: Math.round(bordes / ((w - 2) * (h - 2)) * 100),
      dominantes: dom, w, h,
    };
    let veredicto = 'imagen bien equilibrada';
    if(res.negros > 60) veredicto = 'sale en negro';
    else if(res.blancos > 60) veredicto = 'sale en blanco quemado';
    else if(res.contraste < 8) veredicto = 'un solo color plano';
    else if(res.saturacion < 6) veredicto = 'escala de grises';
    res.veredicto = veredicto;
    cb(res);
  };
  img.src = dataUrl;
}
function ojMedir(){
  if(!ojA){ document.getElementById('ojRes').innerHTML = '<div class="nf-vacio" style="font-size:12px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:10px;text-align:center">Carga primero la imagen A.</div>'; return; }
  ojDatosImg(ojA, (r) => {
    ojGuardarResultado('medición',r); document.getElementById('ojRes').innerHTML = '<div class="oj-med">'
      + '<div>💡 Brillo: <b>' + r.brillo + '/255</b></div><div>◐ Contraste: <b>' + r.contraste + '</b></div>'
      + '<div>🎨 Saturación: <b>' + r.saturacion + '/255</b></div><div>◼ Negros: <b>' + r.negros + '%</b></div>'
      + '<div>◻ Blancos: <b>' + r.blancos + '%</b></div><div>≈ Bordes: <b>' + r.bordes + '%</b></div>'
      + '<div style="grid-column:1/-1">Colores dominantes: <b>' + r.dominantes.join(' · ') + '</b></div>'
      + '<div style="grid-column:1/-1;border-left:3px solid var(--accent)"><b>Veredicto:</b> ' + r.veredicto + ' (' + r.w + '×' + r.h + ' px medidos)</div></div>';
  });
}
function ojComparar(){
  if(!ojA || !ojB){ document.getElementById('ojRes').innerHTML = '<div class="nf-vacio" style="font-size:12px;color:var(--text-muted);border:1px dashed var(--border);border-radius:9px;padding:10px;text-align:center">Carga las dos imágenes para comparar.</div>'; return; }
  ojDatosImg(ojA, (a) => ojDatosImg(ojB, (b) => {
    const dif = Math.min(100, Math.round((Math.abs(a.brillo - b.brillo) * 0.4 + Math.abs(a.contraste - b.contraste) * 0.3 + Math.abs(a.saturacion - b.saturacion) * 0.3)));
    ojGuardarResultado('comparación',{diferencia:dif,A:a,B:b});
    document.getElementById('ojRes').innerHTML = '<div class="oj-med"><div style="grid-column:1/-1;border-left:3px solid var(--accent)">⚖️ Cambio A→B: <b>' + dif + '%</b> · ' + (dif < 8 ? 'casi idénticas' : dif < 30 ? 'cambio notable' : 'cambio grande') + '</div>'
      + '<div>A: brillo ' + a.brillo + ' · contraste ' + a.contraste + '</div><div>B: brillo ' + b.brillo + ' · contraste ' + b.contraste + '</div>'
      + '<div style="grid-column:1/-1">A: ' + a.veredicto + ' · B: ' + b.veredicto + '</div></div>';
  }));
}


let ojUltimoAnalisis=null;
function ojGuardarResultado(tipo,datos){const id='ojos:'+Date.now().toString(36);ojUltimoAnalisis={schema:'mdv-ojos-analisis-v1',id,tipo,datos,creado:new Date().toISOString(),sourceRef:{kind:'ojos',id}};return ojUltimoAnalisis}
async function ojAnalisisGaleria(){if(!ojUltimoAnalisis)throw Error('Mide o compara primero.');if(typeof galGuardar!=='function')throw Error('Galería no disponible.');const blob=new Blob([JSON.stringify(ojUltimoAnalisis,null,2)],{type:'application/json'});return galGuardar({kind:'text',blob,nombre:'ojos-'+Date.now()+'.analisis.json',prov:'Ojos',sourceRef:ojUltimoAnalisis.sourceRef,schema:ojUltimoAnalisis.schema})}
async function ojAnalisisRedes(){const p=await ojAnalisisGaleria(),t='👁 Análisis Ojos · '+ojUltimoAnalisis.tipo+'\n\n'+JSON.stringify(ojUltimoAnalisis.datos,null,2);if(typeof redPublicarCreacion==='function')return redPublicarCreacion(t,p,'Ojos',(typeof redSocialSala!=='undefined'&&redSocialSala?.id)||'',true,'',(typeof redSocialSala!=='undefined'&&redSocialSala?.canal)||'');if(typeof redPublicar==='function')return redPublicar(t,'muro',{tema:'Ojos',sourceRef:ojUltimoAnalisis.sourceRef},crypto.randomUUID());throw Error('Redes no disponibles.')}
async function ojAnalisisP2P(){if(!ojUltimoAnalisis)throw Error('Mide o compara primero.');if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');return mdvRedEnviarArchivoP2P(new Blob([JSON.stringify(ojUltimoAnalisis,null,2)],{type:'application/json'}),'ojos-'+Date.now()+'.analisis.json','application/json',{sourceRef:ojUltimoAnalisis.sourceRef})}
function ojMontarAcciones(){const host=document.getElementById('ojRes');if(!host||document.getElementById('ojAcciones'))return;const bar=document.createElement('div');bar.id='ojAcciones';bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin-top:8px';const add=(t,fn)=>{const b=document.createElement('button');b.type='button';b.className='nf-mini';b.textContent=t;b.onclick=()=>Promise.resolve(fn()).catch(e=>ojOcrMsg(e.message,'err'));bar.appendChild(b)};add('Guardar análisis',ojAnalisisGaleria);add('Enviar a Redes',ojAnalisisRedes);add('Enviar P2P',ojAnalisisP2P);host.insertAdjacentElement('afterend',bar)}
window.ojImportarAnalisis=function(data){if(!data||data.schema!=='mdv-ojos-analisis-v1')throw Error('Análisis Ojos no válido.');ojUltimoAnalisis=data;const out=document.getElementById('ojRes');if(out)out.innerHTML='<pre style="white-space:pre-wrap">'+mfEsc(JSON.stringify(data.datos,null,2))+'</pre>';return true};
async function ojCargarUrl(){const input=document.getElementById('ojUrl'),url=(input?.value||'').trim();if(!/^https?:\/\//i.test(url)){ojOcrMsg('Escribe una URL http/https válida.','err');return}try{if(typeof ensureNet==='function')await ensureNet('Ojos · cargar imagen por URL');ojOcrMsg('Cargando imagen…');const r=await fetch(url,{mode:'cors'});if(!r.ok)throw Error('HTTP '+r.status);const blob=await r.blob();if(!blob.type.startsWith('image/'))throw Error('La URL no devolvió una imagen.');const f=new File([blob],url.split('/').pop()?.split('?')[0]||'imagen-url',{type:blob.type});document.getElementById('ojNomA').textContent=f.name;ojCargar(f,'A');ojOcrMsg('Imagen cargada desde URL. Pulsa Medir A.')}catch(e){ojOcrMsg('No se pudo cargar la URL: '+e.message,'err')}}
function initOj(){
  if(ojInit||!document.getElementById('ojosRaiz'))return;ojInit=true;
  const a=document.getElementById('ojFileA'),b=document.getElementById('ojFileB');document.getElementById('ojBtnFile')?.addEventListener('click',()=>a?.click());document.getElementById('ojBtnFileB')?.addEventListener('click',()=>b?.click());
  a?.addEventListener('change',()=>{const f=a.files?.[0];if(f){document.getElementById('ojNomA').textContent=f.name;ojCargar(f,'A')}a.value=''});b?.addEventListener('change',()=>{const f=b.files?.[0];if(f){document.getElementById('ojNomB').textContent=f.name;ojCargar(f,'B')}b.value=''});
  document.getElementById('ojBtnMedir')?.addEventListener('click',ojMedir);document.getElementById('ojBtnComp')?.addEventListener('click',ojComparar);document.getElementById('ojBtnOcr')?.addEventListener('click',()=>typeof ojOCR==='function'&&ojOCR());document.getElementById('ojBtnUrl')?.addEventListener('click',ojCargarUrl);document.getElementById('ojUrl')?.addEventListener('keydown',e=>{if(e.key==='Enter')ojCargarUrl()});ojMontarAcciones();
}

/* ---------- FORGE-GIT: comando listo para pegar ---------- */
function fgComando(){
  const cmd = document.getElementById('fgCmd').value;
  const args = document.getElementById('fgArgs').value.trim();
  const msg = document.getElementById('fgMsg').value.trim();
  let linea = 'git ' + cmd + (args ? ' ' + args : '');
  if(cmd === 'commit' && !args && msg) linea += ' -m "' + msg.replace(/"/g, '\\"') + '"';
  return linea;
}
function fgEjecutar(){
  const linea = fgComando();
  const st = document.getElementById('fgStat');
  const out = document.getElementById('fgOut');
  if(out) out.textContent = linea;
  navigator.clipboard.writeText(linea)
    .then(() => { if(st) st.textContent = 'Comando copiado: pégalo en una terminal externa dentro de la carpeta.'; toast('Comando git copiado'); })
    .catch(() => { if(st) st.textContent = 'No se pudo copiar: selecciona el texto de abajo.'; });
}
async function fgInspeccionar(){
 const st=document.getElementById('fgStat'),out=document.getElementById('fgOut');
 if(typeof wsHandle==='undefined'||!wsHandle){if(st)st.textContent='Conecta primero «Archivos del PC».';return}
 try{
  let head='',config='';try{head=await wsRead('.git/HEAD',{noWiki:true})}catch(_){ }
  try{config=await wsRead('.git/config',{noWiki:true})}catch(_){ }
  if(!head&&!config){if(st)st.textContent='La carpeta conectada no parece tener .git/ (o no es accesible).';return}
  const branch=(head.match(/^ref:\s+refs\/heads\/(.+)/m)||[])[1]||head.trim().slice(0,40)||'HEAD';
  const remotes=[...config.matchAll(/\[remote\s+"([^"]+)"\][\s\S]*?url\s*=\s*([^\r\n]+)/g)].map(m=>m[1]+': '+m[2].trim());
  const datos={schema:'mdv-git-inspeccion-v1',rama:branch,remotos:remotes,carpeta:window.wsName||'',creado:new Date().toISOString()};
  out.textContent='Repositorio conectado\nRama: '+branch+'\n'+(remotes.length?'Remotos:\n'+remotes.map(x=>'  '+x).join('\n'):'Sin remoto visible en .git/config');
  if(st)st.textContent='GitForge está leyendo el repositorio real de la carpeta; los comandos siguen siendo manuales porque el navegador no ejecuta git.';
  window._fgUltimaInspeccion=datos;
 }catch(e){if(st)st.textContent='No se pudo inspeccionar Git: '+e.message}
}
async function fgCompartirInspeccion(destino){const d=window._fgUltimaInspeccion;if(!d)throw Error('Inspecciona primero el repositorio.');const blob=new Blob([JSON.stringify(d,null,2)],{type:'application/json'});if(destino==='galeria'){if(typeof galGuardar!=='function')throw Error('Galería no disponible.');return galGuardar({kind:'text',blob,nombre:'git-inspeccion-'+Date.now()+'.json',prov:'GitForge',sourceRef:{kind:'gitforge',id:'git:'+d.rama},schema:d.schema})}if(destino==='p2p'){if(typeof mdvRedEnviarArchivoP2P!=='function')throw Error('P2P no disponible.');return mdvRedEnviarArchivoP2P(blob,'git-inspeccion-'+Date.now()+'.json','application/json',{sourceRef:{kind:'gitforge',id:'git:'+d.rama}})}throw Error('Destino desconocido.')}
function fgMontarAcciones(){const root=document.getElementById('fgRaiz');if(!root||document.getElementById('fgInspeccionar'))return;const bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:7px 0';const mk=(id,t,fn)=>{const b=document.createElement('button');b.id=id;b.type='button';b.className='nf-mini';b.textContent=t;b.onclick=()=>Promise.resolve(fn()).catch(e=>{const st=document.getElementById('fgStat');if(st)st.textContent=e.message});return b};bar.append(mk('fgInspeccionar','Inspeccionar repo conectado',fgInspeccionar),mk('fgAGaleria','Inspección → Galería',()=>fgCompartirInspeccion('galeria')),mk('fgAP2P','Inspección → P2P',()=>fgCompartirInspeccion('p2p')));document.getElementById('fgStat')?.insertAdjacentElement('afterend',bar)}
function initFg(){ if(fgInit) return; if(!document.getElementById('fgRaiz')) return; fgInit = true;
  document.getElementById('fgBtn').addEventListener('click', fgEjecutar);
  ['fgCmd','fgArgs','fgMsg'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => { const o = document.getElementById('fgOut'); if(o) o.textContent = fgComando(); });
  });
  fgMontarAcciones(); const o = document.getElementById('fgOut'); if(o) o.textContent = fgComando();
}

(function(){
  try{
    const prev = renderForjas;
    renderForjas = function(){ prev(); if(typeof initMd === 'function') initMd(); if(typeof initOj === 'function') initOj(); initFg(); };
  }catch(e){ console.warn('md/oj/fg·hook:', e); }
})();

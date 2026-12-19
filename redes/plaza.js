/* Mar de Vidrio · La Plaza
   Grupos de charla (trabajo y pueblo) sobre la sala P2P/E2E que ya existe:
   charla + archivos ordenados + pizarra compartida. No abre ningún canal nuevo hacia fuera:
   usa la misma sala, la misma frase y el mismo cifrado. Solo viaja lo que tú envías.
   Todo se exporta e importa en JSON/PNG y se pueden traer chats de WhatsApp (.txt) y Telegram (.json). */
(function(W){
  'use strict';
  const LS='mdv_plaza_v1', LS_PZ='mdv_plaza_pizarra_v1';
  const AW=960, AH=540, MAXITEMS=3000;
  const TIPOS={
    trabajo:{ico:'💼',nombre:'Trabajo',sug:'Equipo de trabajo',ayuda:'Grupos de trabajo: escuelas, talleres, cooperativas, equipos.'},
    pueblo:{ico:'🏘️',nombre:'Pueblo',sug:'La plaza del pueblo',ayuda:'La plaza del pueblo: vecinas y vecinos, asociaciones, avisos y ayuda mutua.'}
  };
  const P={tipo:'trabajo',grupo:null,tab:'charla',ctx:null,send:null,items:new Map(),herr:'lapiz',color:'#e11d48',hola:null,refresco:null,filtro:'',q:'',trazo:null,montado:false};
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const slug=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);
  const $=id=>document.getElementById(id);
  const avisa=(t,e)=>{try{if(typeof toast==='function')toast(t,e?'err':undefined)}catch(_){}};
  const uid=()=>(W.crypto&&crypto.randomUUID?crypto.randomUUID():('p'+Date.now().toString(36)+Math.random().toString(36).slice(2,8)));
  function ctx(){try{return typeof W.mdvRedP2PContext==='function'?W.mdvRedP2PContext():{}}catch(_){return {}}}
  function conectada(){const c=ctx();return !!(c.transporte&&c.sala)}
  function salaDe(tipo,nombre){return 'plaza:'+tipo+':'+slug(nombre)}
  function leer(){try{const d=JSON.parse(localStorage.getItem(LS)||'{}');return {grupos:Array.isArray(d.grupos)?d.grupos:[]}}catch(_){return {grupos:[]}}}
  function guardar(d){try{localStorage.setItem(LS,JSON.stringify(d))}catch(e){avisa('No se pudo guardar La Plaza: '+(e.message||e),1)}}
  function grupoDe(sala){return leer().grupos.find(g=>g.sala===sala)||null}
  function ponGrupo(g){const d=leer();const i=d.grupos.findIndex(x=>x.sala===g.sala);if(i>=0)d.grupos[i]=Object.assign(d.grupos[i],g);else d.grupos.unshift(g);guardar(d)}
  function fraseGuardada(sala){try{const l=JSON.parse(localStorage.getItem('mdv_red_salas_v1')||'[]');const x=l.find(s=>s.sala===sala);return x?x.frase:''}catch(_){return ''}}
  function permisoIA(sala){const g=grupoDe(sala);return !!g&&g.ia===true}

  /* ───────────── sala: canal «plaza» (pizarra) ───────────── */
  function limpia(it){
    if(!it||typeof it!=='object')return null;
    const id=String(it.id||'').slice(0,64); if(!/^[\w.:-]{3,64}$/.test(id))return null;
    const k=it.k==='nota'?'nota':'trazo', num=(v,a,b)=>Math.max(a,Math.min(b,Number(v)||0));
    const o={id,k,t:Number(it.t)||0,por:String(it.por||'').slice(0,40),c:/^#[0-9a-fA-F]{6}$/.test(it.c)?it.c:'#111111',del:!!it.del};
    if(k==='nota'){o.x=num(it.x,0,AW);o.y=num(it.y,0,AH);o.txt=String(it.txt||'').slice(0,400)}
    else{o.w=num(it.w||3,1,24);o.pts=(Array.isArray(it.pts)?it.pts:[]).slice(0,4000).map(n=>Math.round(num(n,0,AW)))}
    return o;
  }
  function fusiona(raw){
    const it=limpia(raw); if(!it)return false;
    const v=P.items.get(it.id); if(v&&(v.t>it.t||(v.t===it.t&&v.del===it.del)))return false;
    if(!v&&P.items.size>=MAXITEMS)return false;
    P.items.set(it.id,it); return true;
  }
  function guardaPizarra(){
    const s=P.ctx&&P.ctx.sala||P.grupo; if(!s)return;
    try{const d=JSON.parse(localStorage.getItem(LS_PZ)||'{}');d[s]=[...P.items.values()];localStorage.setItem(LS_PZ,JSON.stringify(d))}catch(_){}
  }
  function cargaPizarra(sala){
    P.items=new Map();
    try{const d=JSON.parse(localStorage.getItem(LS_PZ)||'{}');(d[sala]||[]).forEach(fusiona)}catch(_){}
  }
  async function emitir(m,peer){
    const c=P.ctx; if(!c||!P.send)return;
    const s=JSON.stringify(m), d=c.frase?await W.mdvCifrar(s,c.frase,c.sala+' · plaza'):s;
    await P.send(d,peer);
  }
  async function recibir(m,peer){
    if(!m||typeof m!=='object')return;
    if(m.t==='hola'){
      const todos=[...P.items.values()];
      for(let i=0;i<todos.length||i===0;i+=150)await emitir({t:'estado',items:todos.slice(i,i+150)},peer);
      return;
    }
    let cambio=false;
    if(m.t==='estado'&&Array.isArray(m.items)){m.items.forEach(x=>{if(fusiona(x))cambio=true});if(P.hola){clearInterval(P.hola);P.hola=null}}
    else if(m.t==='item'&&fusiona(m.item))cambio=true;
    if(cambio){guardaPizarra();dibuja()}
  }
  W.mdvPlazaConectar=function(c){
    mdvPlazaDesconectar();
    P.ctx=c; cargaPizarra(c.sala);
    try{
      const [env,rec]=c.room.makeAction('plaza'); P.send=env;
      rec(async(data,peer)=>{try{const pl=c.frase?await W.mdvDescifrar(data,c.frase,c.sala+' · plaza'):data;await recibir(JSON.parse(pl),peer)}catch(_){/* sin la frase: ruido */}});
      let n=0;
      P.hola=setInterval(()=>{if(++n>10){clearInterval(P.hola);P.hola=null;return}if((ctx().peers||{size:0}).size)emitir({t:'hola'}).catch(()=>{})},4000);
    }catch(_){P.send=null}
  };
  function mdvPlazaDesconectar(){
    if(P.hola){clearInterval(P.hola);P.hola=null}
    P.send=null;P.ctx=null;
  }
  W.mdvPlazaDesconectar=mdvPlazaDesconectar;

  /* ───────────── operaciones (UI y forja) ───────────── */
  async function pon(it){
    it.t=Date.now(); it.por=it.por||(typeof W.redQuien==='function'?W.redQuien():'');
    if(!fusiona(it))return false;
    guardaPizarra(); dibuja();
    try{await emitir({t:'item',item:it})}catch(_){}
    return true;
  }
  async function entrar(tipo,nombre,frase){
    nombre=String(nombre||'').trim();
    if(!nombre){avisa('Pon el nombre del grupo',1);return false}
    const sala=salaDe(tipo,nombre); frase=String(frase||'')||fraseGuardada(sala);
    if(!frase){avisa('Pon la frase del grupo: es la que cifra los mensajes',1);return false}
    if(typeof W.renderRedP2P==='function')W.renderRedP2P();
    const a=$('p2pSala'),b=$('p2pFrase'); if(!a||!b){avisa('La sala P2P no está disponible',1);return false}
    a.value=sala;b.value=frase;
    await W.redConectar();
    const c=ctx(); if(c.sala!==sala||!c.transporte){avisa('No se pudo conectar el grupo. Revisa la red.',1);return false}
    const prev=grupoDe(sala);
    ponGrupo({id:sala,sala,nombre,tipo,ia:prev?prev.ia:false,creado:prev?prev.creado:Date.now()});
    P.tipo=tipo;P.grupo=sala;P.tab='charla';pintar();return true;
  }
  W.mdvPlazaEntrar=entrar;
  function mensajes(sala){try{return (typeof W.redChatLS==='function'?W.redChatLS(sala).msgs:[])||[]}catch(_){return []}}
  const CATS=[['doc','📄 Documentos',/\.(pdf|docx?|odt|txt|md|rtf|epub|xlsx?|ods|csv|pptx?|odp)$/i],['img','🖼️ Imágenes',/\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i],['aud','🎧 Audio',/\.(mp3|wav|ogg|flac|m4a|opus|aac|mid|midi)$/i],['vid','🎞️ Vídeo',/\.(mp4|webm|mkv|mov|avi|m4v)$/i],['cod','💻 Código y proyectos',/\.(js|ts|py|html?|css|json|sh|bat|c|cpp|h|rs|go|java|xml|ya?ml|mdvnexo|mdvplaza)$/i],['zip','📦 Comprimidos',/\.(zip|7z|rar|tar|gz|tgz|bz2|xz)$/i]];
  function categoria(nombre,mime){
    for(const [id,,re] of CATS)if(re.test(nombre||''))return id;
    const m=String(mime||''); if(m.startsWith('image/'))return 'img'; if(m.startsWith('audio/'))return 'aud'; if(m.startsWith('video/'))return 'vid';
    return 'otros';
  }
  const catNombre=id=>(CATS.find(c=>c[0]===id)||[0,'📁 Otros'])[1];
  async function archivos(sala){
    if(typeof W.redChatAll!=='function')return [];
    let rec=[]; try{rec=await W.redChatAll('files')||[]}catch(_){}
    return rec.filter(r=>String(r.id).startsWith(sala+':')).map(r=>({id:r.id,nombre:r.nombre||'(sin nombre)',mime:r.mime||'',peso:r.peso||0,fecha:r.fecha||0,cat:categoria(r.nombre,r.mime)})).sort((a,b)=>b.fecha-a.fecha);
  }
  const SENSIBLE=/(^|[\\/])(id_rsa|id_ed25519|\.env|\.netrc)$|\.(pem|key|p12|pfx|ppk|kdbx)$/i;
  async function enviarArchivos(files){
    for(const f of files){
      if(SENSIBLE.test(f.name)&&!confirm('«'+f.name+'» parece una clave o un archivo personal. La sala no debería llevar claves ni archivos personales. ¿Enviarlo de todos modos?'))continue;
      try{await W.mdvRedEnviarArchivoP2P(f,f.name,f.type||'application/octet-stream')}catch(e){avisa('No se pudo enviar '+f.name+': '+(e.message||e),1)}
    }
    await pintaTab();
  }

  /* ───────────── importar chats de otras apps ───────────── */
  function parseWhatsApp(txt){
    const out=[];let cur=null;
    const re=/^\[?(\d{1,2}[\/.]\d{1,2}[\/.]\d{2,4}),?\s+(\d{1,2}:\d{2})(?::\d{2})?(?:\s?[AaPp]\.?\s?[Mm]\.?)?\]?\s*(?:-\s*)?([^:\n]{1,60}?):\s([\s\S]*)$/;
    for(const l of String(txt).replace(/\r/g,'').replace(/[\u200e\u200f\u202a-\u202e]/g,'').split('\n')){
      const m=re.exec(l);
      if(m){cur={fecha:m[1]+' '+m[2],autor:m[3].trim(),texto:m[4]};out.push(cur)}
      else if(cur&&l.trim())cur.texto+='\n'+l;
    }
    return out;
  }
  function parseTelegram(txt){
    const d=JSON.parse(txt);
    const arr=Array.isArray(d.messages)?d.messages:((d.chats&&d.chats.list)||[]).flatMap(c=>c.messages||[]);
    const plano=t=>Array.isArray(t)?t.map(x=>typeof x==='string'?x:(x&&x.text)||'').join(''):String(t||'');
    return arr.filter(m=>m&&m.type!=='service'&&plano(m.text).trim()).map(m=>({fecha:String(m.date||'').replace('T',' '),autor:String(m.from||m.actor||'').slice(0,60)||'(sin nombre)',texto:plano(m.text)}));
  }
  function importaMsgs(sala,lista){
    const msgs=lista.slice(0,20000).map((m,i)=>({tipo:'texto',id:'imp-'+Date.now().toString(36)+'-'+i,texto:String(m.texto).slice(0,4000),autor:String(m.autor).slice(0,60),fecha:m.fecha,huella:'',importado:true}));
    if(!msgs.length)return 0;
    if(typeof W.casaTexto==='function'&&typeof W.guardarColeccionLocal==='function'){
      const todo=JSON.parse(W.casaTexto(localStorage.getItem('mdv_red_chat_v1'))||'{}');const caja=todo[sala]||{msgs:[]};
      caja.msgs.push(...msgs);todo[sala]=caja;W.guardarColeccionLocal('mdv_red_chat_v1',todo,'el chat de la sala');
    }else msgs.forEach(m=>W.redChatGuarda(sala,m));
    return msgs.length;
  }
  function importaChat(sala,texto){
    const t=String(texto||'').trim(); let lista;
    if(t.startsWith('{')||t.startsWith('[')){
      const d=JSON.parse(t);
      if(d&&d.formato==='mdv-plaza-1')return importaGrupo(sala,d);
      lista=parseTelegram(t);
    }else lista=parseWhatsApp(t);
    return {mensajes:importaMsgs(sala,lista),pizarra:0};
  }
  /* Exportar e importar un grupo entero (sin la frase). */
  function exportaGrupo(sala){
    const g=grupoDe(sala)||{sala,nombre:sala,tipo:'trabajo'};
    return {formato:'mdv-plaza-1',creado:new Date().toISOString(),grupo:{nombre:g.nombre,tipo:g.tipo,sala:g.sala},
      chat:mensajes(sala).filter(m=>m&&(m.texto||m.tipo==='archivo')).map(m=>({id:m.id,tipo:m.tipo==='archivo'?'archivo':'texto',texto:m.texto||'',nombre:m.nombre||'',autor:m.autor,fecha:m.fecha})),
      pizarra:(P.grupo===sala||P.ctx&&P.ctx.sala===sala)?[...P.items.values()]:(()=>{try{return JSON.parse(localStorage.getItem(LS_PZ)||'{}')[sala]||[]}catch(_){return []}})()};
  }
  function importaGrupo(sala,d){
    if(!d||d.formato!=='mdv-plaza-1')throw Error('Paquete de La Plaza no reconocido.');
    const ya=new Set(mensajes(sala).map(m=>m.id));
    const nuevos=(d.chat||[]).filter(m=>m&&m.id&&!ya.has(m.id)&&m.tipo!=='archivo').map(m=>({texto:m.texto,autor:m.autor,fecha:m.fecha}));
    const n=importaMsgs(sala,nuevos);
    let p=0;
    if(P.ctx&&P.ctx.sala===sala){(d.pizarra||[]).forEach(x=>{if(fusiona(x))p++});if(p){guardaPizarra();dibuja()}}
    else{try{const s=JSON.parse(localStorage.getItem(LS_PZ)||'{}');const m=new Map((s[sala]||[]).map(x=>[x.id,x]));(d.pizarra||[]).forEach(x=>{const y=limpia(x);if(y&&(!m.has(y.id)||m.get(y.id).t<y.t)){m.set(y.id,y);p++}});s[sala]=[...m.values()].slice(0,MAXITEMS);localStorage.setItem(LS_PZ,JSON.stringify(s))}catch(_){}}
    return {mensajes:n,pizarra:p};
  }

  /* ───────────── pizarra: dibujo ───────────── */
  function trocea(g,txt,ancho){
    const out=[];let l='';
    for(const w of String(txt).split(/\s+/)){const t=l?l+' '+w:w;if(g.measureText(t).width>ancho&&l){out.push(l);l=w}else l=t}
    if(l)out.push(l);return out.slice(0,7);
  }
  const NW=176,NH=116;
  function dibuja(){
    const cv=$('plzCanvas'); if(!cv)return;
    const g=cv.getContext('2d'); g.fillStyle='#fffdf7';g.fillRect(0,0,AW,AH);
    g.strokeStyle='rgba(0,0,0,.06)';g.lineWidth=1;for(let x=40;x<AW;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,AH);g.stroke()}for(let y=40;y<AH;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(AW,y);g.stroke()}
    const arr=[...P.items.values()].filter(i=>!i.del).sort((a,b)=>a.t-b.t);
    for(const it of arr){
      if(it.k==='trazo'){
        g.strokeStyle=it.c;g.lineWidth=it.w;g.lineCap='round';g.lineJoin='round';g.beginPath();
        for(let i=0;i<it.pts.length;i+=2){if(i)g.lineTo(it.pts[i],it.pts[i+1]);else g.moveTo(it.pts[i],it.pts[i+1])}
        if(it.pts.length===2)g.lineTo(it.pts[0]+.1,it.pts[1]);g.stroke();
      }else{
        g.save();g.globalAlpha=.22;g.fillStyle=it.c;g.fillRect(it.x,it.y,NW,NH);g.restore();
        g.strokeStyle=it.c;g.lineWidth=2;g.strokeRect(it.x,it.y,NW,NH);
        g.fillStyle='#111';g.font='14px system-ui,sans-serif';g.textBaseline='top';
        trocea(g,it.txt,NW-16).forEach((l,i)=>g.fillText(l,it.x+8,it.y+8+i*15));
        g.fillStyle='rgba(0,0,0,.45)';g.font='10px system-ui,sans-serif';g.fillText(it.por||'',it.x+8,it.y+NH-14);
      }
    }
    if(P.trazo&&P.trazo.pts.length>=2){g.strokeStyle=P.color;g.lineWidth=3;g.lineCap='round';g.lineJoin='round';g.beginPath();for(let i=0;i<P.trazo.pts.length;i+=2){if(i)g.lineTo(P.trazo.pts[i],P.trazo.pts[i+1]);else g.moveTo(P.trazo.pts[i],P.trazo.pts[i+1])}g.stroke()}
    const n=$('plzPizN');if(n)n.textContent=arr.filter(i=>i.k==='nota').length+' notas · '+arr.filter(i=>i.k==='trazo').length+' trazos';
  }
  function dist2(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));const x=ax+t*dx,y=ay+t*dy;return (px-x)*(px-x)+(py-y)*(py-y)}
  function golpea(x,y){
    const arr=[...P.items.values()].filter(i=>!i.del).sort((a,b)=>b.t-a.t);
    for(const it of arr){
      if(it.k==='nota'){if(x>=it.x&&x<=it.x+NW&&y>=it.y&&y<=it.y+NH)return it}
      else{const r=(it.w+8)*(it.w+8);if(it.pts.length===2&&dist2(x,y,it.pts[0],it.pts[1],it.pts[0],it.pts[1])<=r)return it;for(let i=0;i+3<it.pts.length;i+=2)if(dist2(x,y,it.pts[i],it.pts[i+1],it.pts[i+2],it.pts[i+3])<=r)return it}
    }
    return null;
  }
  function montaPizarra(caja){
    caja.innerHTML='<div class="plz-herr"><button type="button" class="nf-mini" data-h="lapiz">✏️ Lápiz</button><button type="button" class="nf-mini" data-h="nota">🗒️ Nota</button><button type="button" class="nf-mini" data-h="borrar">🧽 Borrar</button>'
      +'<input type="color" id="plzColor" value="'+P.color+'" aria-label="Color"><span id="plzPizN" class="plz-peq"></span>'
      +'<span class="plz-sep"></span><button type="button" class="nf-mini" id="plzPng">PNG</button><button type="button" class="nf-mini" id="plzLimpiar">Vaciar</button></div>'
      +'<div class="plz-lienzo"><canvas id="plzCanvas" width="'+AW+'" height="'+AH+'"></canvas></div>'
      +'<p class="plz-peq">Lo que dibujas o escribes aquí lo ven solo las personas conectadas a este grupo, cifrado con la frase del grupo.</p>';
    const cv=$('plzCanvas');
    const pos=e=>{const r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.left)*AW/r.width),Math.round((e.clientY-r.top)*AH/r.height)]};
    const marca=()=>caja.querySelectorAll('[data-h]').forEach(b=>b.classList.toggle('on',b.dataset.h===P.herr));
    caja.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{P.herr=b.dataset.h;marca()});marca();
    $('plzColor').oninput=e=>{P.color=e.target.value};
    cv.addEventListener('pointerdown',e=>{
      const [x,y]=pos(e);
      if(P.herr==='lapiz'){cv.setPointerCapture(e.pointerId);P.trazo={pts:[x,y]};dibuja()}
      else if(P.herr==='borrar'){const it=golpea(x,y);if(it)pon(Object.assign({},it,{del:true}))}
      else notaEn(x,y,e.clientX,e.clientY);
    });
    cv.addEventListener('pointermove',e=>{
      const [x,y]=pos(e);
      if(P.trazo){const p=P.trazo.pts,lx=p[p.length-2],ly=p[p.length-1];if(Math.abs(x-lx)+Math.abs(y-ly)>=3&&p.length<4000){p.push(x,y);dibuja()}}
      else if(P.herr==='borrar'&&e.buttons){const it=golpea(x,y);if(it)pon(Object.assign({},it,{del:true}))}
    });
    const fin=()=>{if(!P.trazo)return;const t=P.trazo;P.trazo=null;if(t.pts.length>=2)pon({id:uid(),k:'trazo',pts:t.pts,c:P.color,w:3});else dibuja()};
    cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
    $('plzPng').onclick=()=>cv.toBlob(b=>{if(b&&typeof W.downloadBlob==='function')W.downloadBlob(b,'pizarra-'+slug((grupoDe(P.grupo)||{}).nombre||'plaza')+'.png')});
    $('plzLimpiar').onclick=async()=>{if(!confirm('¿Vaciar la pizarra? Se vacía también para las personas conectadas (se puede volver a dibujar).'))return;for(const it of [...P.items.values()])if(!it.del)await pon(Object.assign({},it,{del:true}))};
    dibuja();
  }
  function notaEn(x,y,cx,cy){
    const cv=$('plzCanvas'); if(!cv)return;
    const ant=document.getElementById('plzNotaIn'); if(ant)ant.remove();
    const ta=document.createElement('textarea'); ta.id='plzNotaIn'; ta.maxLength=400; ta.placeholder='Escribe la nota… (Intro para guardar)';
    const r=cv.getBoundingClientRect(), wrap=cv.parentElement.getBoundingClientRect();
    ta.style.cssText='position:absolute;left:'+Math.max(0,cx-wrap.left)+'px;top:'+Math.max(0,cy-wrap.top)+'px;width:180px;height:90px;z-index:3';
    cv.parentElement.appendChild(ta); setTimeout(()=>ta.focus(),40);
    let hecho=false;
    const cierra=()=>{if(hecho)return;hecho=true;const t=ta.value.trim();ta.remove();if(t)pon({id:uid(),k:'nota',x:Math.min(x,AW-NW),y:Math.min(y,AH-NH),txt:t,c:P.color})};
    ta.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();cierra()}else if(e.key==='Escape'){hecho=true;ta.remove()}});
    ta.addEventListener('blur',cierra);
  }

  /* ───────────── interfaz ───────────── */
  function estilo(){
    if($('plzEstilo'))return;
    const s=document.createElement('style');s.id='plzEstilo';
    s.textContent='#redPlaza{display:grid;gap:12px;padding:4px 0;width:100%;box-sizing:border-box;min-width:0}#redPlaza>*{min-width:0}#redPlaza .plz-tipos{display:flex;gap:8px;flex-wrap:wrap}#redPlaza .plz-tipos button.on,#redPlaza .nf-mini.on{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}'
      +'#redPlaza .plz-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}#redPlaza .plz-card{border:1px solid var(--border);border-radius:10px;padding:10px;display:grid;gap:6px;background:var(--bg-card,transparent)}'
      +'#redPlaza .plz-form{display:flex;gap:8px;flex-wrap:wrap;align-items:end}#redPlaza .plz-form label{display:grid;gap:3px;font-size:12px}#redPlaza .plz-peq{font-size:11px;color:var(--text-muted)}'
      +'#redPlaza .plz-tabs{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#redPlaza .plz-msgs{max-height:340px;overflow:auto;display:grid;gap:6px;border:1px solid var(--border);border-radius:10px;padding:8px}'
      +'#redPlaza .plz-env{display:flex;gap:6px}#redPlaza .plz-env input[type=text]{flex:1}#redPlaza .plz-lienzo{position:relative;border:1px solid var(--border);border-radius:10px;overflow:hidden;background:#fffdf7}#redPlaza canvas{width:100%;height:auto;display:block;touch-action:none;cursor:crosshair}'
      +'#redPlaza .plz-herr{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#redPlaza .plz-sep{flex:1}#redPlaza .plz-fila{display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--border);padding:5px 0;font-size:13px}#redPlaza .plz-fila b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
    document.head.appendChild(s);
  }
  function pintar(){
    const r=$('redPlaza'); if(!r)return; estilo();
    const d=leer(), c=ctx(), T=TIPOS[P.tipo];
    const lista=d.grupos.filter(g=>g.tipo===P.tipo);
    r.innerHTML='<h3 style="margin:0">La Plaza</h3>'
      +'<div class="plz-tipos" role="tablist">'+Object.keys(TIPOS).map(k=>'<button type="button" class="nf-mini'+(k===P.tipo?' on':'')+'" data-tipo="'+k+'">'+TIPOS[k].ico+' '+TIPOS[k].nombre+'</button>').join('')+'</div>'
      +'<div class="plz-peq">'+esc(T.ayuda)+'</div>'
      +'<div class="plz-lista">'+(lista.length?lista.map(g=>'<div class="plz-card"><b>'+esc(g.nombre)+'</b><span class="plz-peq">'+(c.sala===g.sala?'● conectado · '+((c.peers&&c.peers.size)||0)+' conectadas':'sin conectar')+'</span><div class="plz-herr"><button type="button" class="nf-mini" data-entra="'+esc(g.sala)+'">Entrar</button><button type="button" class="nf-mini" data-quita="'+esc(g.sala)+'">Quitar de la lista</button></div></div>').join(''):'<div class="plz-peq">Aún no tienes grupos de '+esc(T.nombre.toLowerCase())+'. Crea uno o entra con el nombre y la frase que te dé alguien.</div>')+'</div>'
      +'<form class="plz-form" id="plzForm"><label>Nombre del grupo<input class="red-in" id="plzNombre" maxlength="60" placeholder="'+esc(T.sug)+'" required></label>'
      +'<label>Frase del grupo<input class="red-in" id="plzFrase" type="password" autocomplete="off" placeholder="La misma para todas"></label>'
      +'<button class="panel-btn primary" type="submit" style="width:auto">Entrar o crear</button></form>'
      +'<div class="plz-peq">Mismo nombre y misma frase = mismo grupo. La frase cifra todo y no se envía a nadie. Importar: <label class="nf-mini" style="cursor:pointer">📥 Grupo de Mar de Vidrio (.json)<input type="file" id="plzImpGrupo" accept=".json,application/json" hidden></label></div>'
      +'<div id="plzGrupo"></div>';
    r.querySelectorAll('[data-tipo]').forEach(b=>b.onclick=()=>{P.tipo=b.dataset.tipo;P.grupo=conectada()&&grupoDe(ctx().sala)&&grupoDe(ctx().sala).tipo===P.tipo?ctx().sala:null;pintar()});
    r.querySelectorAll('[data-entra]').forEach(b=>b.onclick=()=>{const g=grupoDe(b.dataset.entra);if(!g)return;if(conectada()&&ctx().sala===g.sala){P.grupo=g.sala;pintar();return}entrar(g.tipo,g.nombre,'')});
    r.querySelectorAll('[data-quita]').forEach(b=>b.onclick=()=>{if(!confirm('¿Quitar este grupo de la lista? Tu chat y tus archivos de este equipo no se borran.'))return;const d2=leer();d2.grupos=d2.grupos.filter(g=>g.sala!==b.dataset.quita);guardar(d2);if(P.grupo===b.dataset.quita)P.grupo=null;pintar()});
    $('plzForm').onsubmit=async e=>{e.preventDefault();await entrar(P.tipo,$('plzNombre').value,$('plzFrase').value)};
    $('plzImpGrupo').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const dd=JSON.parse(await f.text());if(dd.formato!=='mdv-plaza-1')throw Error('no es un grupo de La Plaza');const g=dd.grupo||{};const tipo=TIPOS[g.tipo]?g.tipo:'trabajo';const sala=salaDe(tipo,g.nombre||'importado');ponGrupo({id:sala,sala,nombre:g.nombre||'importado',tipo,ia:false,creado:Date.now()});const res=importaGrupo(sala,dd);avisa('Grupo importado: '+res.mensajes+' mensajes, '+res.pizarra+' elementos de pizarra. Entra con su frase para conectarte.');P.tipo=tipo;pintar()}catch(er){avisa('No se pudo importar: '+(er.message||er),1)}};
    pintaGrupo();
  }
  function pintaGrupo(){
    const caja=$('plzGrupo'); if(!caja)return;
    const c=ctx(), g=P.grupo&&grupoDe(P.grupo);
    if(!g||!(c.transporte&&c.sala===g.sala)){caja.innerHTML='';return}
    caja.innerHTML='<div class="plz-card" style="gap:10px"><div class="plz-tabs"><b>'+TIPOS[g.tipo].ico+' '+esc(g.nombre)+'</b><span class="plz-peq">'+((c.peers&&c.peers.size)||0)+' conectadas</span><span class="plz-sep"></span>'
      +['charla:💬 Charla','archivos:📁 Archivos','pizarra:🖍️ Pizarra'].map(x=>{const [id,t]=x.split(':');return '<button type="button" class="nf-mini'+(P.tab===id?' on':'')+'" data-tab="'+id+'">'+t+'</button>'}).join('')+'</div>'
      +'<div id="plzCuerpo"></div>'
      +'<div class="plz-herr"><label class="plz-peq"><input type="checkbox" id="plzIA"'+(g.ia?' checked':'')+'> Mi IA puede escribir en este grupo (charla y pizarra)</label><span class="plz-sep"></span>'
      +'<button type="button" class="nf-mini" id="plzExp">📤 Exportar grupo</button></div></div>';
    caja.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{P.tab=b.dataset.tab;pintaGrupo()});
    $('plzIA').onchange=e=>{ponGrupo({sala:g.sala,ia:e.target.checked})};
    $('plzExp').onclick=()=>{const dd=exportaGrupo(g.sala);const b=new Blob([JSON.stringify(dd,null,2)],{type:'application/json'});if(typeof W.downloadBlob==='function')W.downloadBlob(b,slug(g.nombre)+'.mdvplaza.json')};
    pintaTab();
  }
  async function pintaTab(){
    const cu=$('plzCuerpo'); if(!cu||!P.grupo)return;
    const g=grupoDe(P.grupo); if(!g)return;
    if(P.tab==='pizarra'){if(!$('plzCanvas')||cu.dataset.tab!=='pizarra'){cu.dataset.tab='pizarra';montaPizarra(cu)}return}
    cu.dataset.tab=P.tab;
    if(P.tab==='archivos'){
      const todos=await archivos(g.sala), cuenta={};todos.forEach(a=>{cuenta[a.cat]=(cuenta[a.cat]||0)+1});
      const q=P.q.toLowerCase(), vis=todos.filter(a=>(!P.filtro||a.cat===P.filtro)&&(!q||a.nombre.toLowerCase().includes(q)));
      cu.innerHTML='<div class="plz-herr"><label class="nf-mini" style="cursor:pointer">⬆ Compartir archivos<input type="file" id="plzSube" multiple hidden></label><input class="red-in" id="plzBusca" placeholder="Buscar archivo" value="'+esc(P.q)+'" style="max-width:220px"><span class="plz-peq">'+todos.length+' archivos</span></div>'
        +'<div class="plz-herr"><button type="button" class="nf-mini'+(P.filtro?'':' on')+'" data-f="">Todos</button>'+Object.keys(cuenta).map(k=>'<button type="button" class="nf-mini'+(P.filtro===k?' on':'')+'" data-f="'+k+'">'+catNombre(k)+' ('+cuenta[k]+')</button>').join('')+'</div>'
        +'<div>'+(vis.length?vis.map(a=>'<div class="plz-fila"><span>'+catNombre(a.cat).split(' ')[0]+'</span><b title="'+esc(a.nombre)+'">'+esc(a.nombre)+'</b><span class="plz-peq">'+Math.max(1,Math.round(a.peso/1024))+' KB</span><button type="button" class="nf-mini" data-baja="'+esc(a.id)+'" data-nom="'+esc(a.nombre)+'">⬇ Guardar</button></div>').join(''):'<div class="plz-peq">Aún no hay archivos en este grupo. Los que compartas o recibas aparecerán aquí ordenados por tipo.</div>')+'</div>'
        +'<p class="plz-peq">Los archivos viajan cifrados por la sala. No envíes claves ni archivos personales.</p>';
      $('plzSube').onchange=e=>enviarArchivos([...e.target.files]);
      $('plzBusca').oninput=e=>{P.q=e.target.value;pintaTab().then(()=>{const b=$('plzBusca');if(b){b.focus();b.setSelectionRange(b.value.length,b.value.length)}})};
      cu.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{P.filtro=b.dataset.f;pintaTab()});
      cu.querySelectorAll('[data-baja]').forEach(b=>b.onclick=async()=>{const bl=await W.redChatFileGet(b.dataset.baja);if(!bl)return avisa('El archivo no está disponible en este equipo',1);W.downloadBlob(bl,b.dataset.nom)});
      return;
    }
    /* charla */
    if(!$('plzMsgs')){
      cu.innerHTML='<div class="plz-msgs" id="plzMsgs"></div><div class="plz-env"><label class="nf-mini" style="cursor:pointer" title="Compartir archivo">📎<input type="file" id="plzAdj" multiple hidden></label><input type="text" class="red-in" id="plzTxt" placeholder="Escribe al grupo…" maxlength="2000"><button type="button" class="panel-btn primary" id="plzEnv" style="width:auto">Enviar</button></div>'
        +'<div class="plz-peq">Traer un chat de otra app: <label class="nf-mini" style="cursor:pointer">📥 WhatsApp (.txt) o Telegram (.json)<input type="file" id="plzImp" accept=".txt,.json,text/plain,application/json" hidden></label> — se guarda solo en este equipo, no se envía a nadie.</div><div class="plz-peq" id="plzImpEst"></div>';
      const manda=async()=>{const i=$('plzTxt'),t=i.value.trim();if(!t)return;i.value='';try{await W.mdvAudienciaEnviarSala(g.sala,t)}catch(e){avisa(e.message||String(e),1);i.value=t}pintaMsgs()};
      $('plzEnv').onclick=manda;$('plzTxt').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();manda()}};
      $('plzAdj').onchange=e=>enviarArchivos([...e.target.files]);
      $('plzImp').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>30e6){avisa('Archivo demasiado grande (máx. 30 MB)',1);return}try{const r=importaChat(g.sala,await f.text());$('plzImpEst').textContent='Importados '+(r.mensajes||0)+' mensajes en este equipo.';pintaMsgs()}catch(er){$('plzImpEst').textContent='No se pudo importar: '+(er.message||er)}};
    }
    pintaMsgs();
  }
  let ultimo='';
  function pintaMsgs(){
    const a=$('plzMsgs'); if(!a||!P.grupo)return;
    const ms=mensajes(P.grupo).slice(-300), firma=ms.length+':'+(ms.length?ms[ms.length-1].id||ms[ms.length-1].fecha:'')+':'+P.grupo;
    if(firma===ultimo&&a.childElementCount)return; ultimo=firma;
    a.innerHTML='';
    if(!ms.length){a.innerHTML='<div class="plz-peq" style="text-align:center">Grupo vacío: el primer mensaje lo pones tú.</div>';return}
    for(const m of ms){
      const d=document.createElement('div');d.className='red-post';
      const cab=document.createElement('div');cab.innerHTML='<b></b> <small></small>';cab.firstChild.textContent=(m.tipo==='archivo'?'📎 ':'')+(m.autor||'');cab.querySelector('small').textContent=(m.fecha||'')+(m.importado?' · importado':'');
      d.appendChild(cab);
      const t=document.createElement('div');t.className='txt';t.style.whiteSpace='pre-wrap';t.textContent=m.tipo==='archivo'?(m.nombre||'archivo'):(m.texto||'');d.appendChild(t);
      a.appendChild(d);
    }
    a.scrollTop=a.scrollHeight;
  }
  W.mdvPlazaPintar=function(){pintar();if(!P.refresco)P.refresco=setInterval(()=>{const r=$('redPlaza');if(!r||r.hidden)return;pintaMsgs();const c=$('plzGrupo');if(c&&!conectada()&&c.innerHTML)pintaGrupo()},1500)};

  /* ───────────── para cualquier IA (forja «plaza-casa») ───────────── */
  const sinSala=()=>({ok:false,motivo:'No hay grupo de La Plaza conectado. Pide al usuario que entre en uno.'});
  const sinPermiso=()=>({ok:false,motivo:'El usuario no ha activado «Mi IA puede escribir en este grupo». Pídeselo.'});
  W.MDVPlaza={
    grupos(){const c=ctx();return {ok:true,conectado:c.sala||null,grupos:leer().grupos.map(g=>({nombre:g.nombre,tipo:g.tipo,sala:g.sala,iaPuedeEscribir:!!g.ia}))}},
    charlaLeer(i){const c=ctx();if(!c.sala||!c.transporte)return sinSala();const n=Math.max(1,Math.min(200,Number(i&&i.ultimos)||30));return {ok:true,sala:c.sala,mensajes:mensajes(c.sala).slice(-n).map(m=>({autor:m.autor||'',fecha:m.fecha||'',texto:m.tipo==='archivo'?'[archivo] '+(m.nombre||''):(m.texto||'')}))}},
    async charlaEnviar(i){const c=ctx();if(!c.sala||!c.transporte)return sinSala();if(!permisoIA(c.sala))return sinPermiso();const t=String((i&&(i.texto||i.mensaje))||'').trim().slice(0,2000);if(!t)return {ok:false,motivo:'Falta el texto'};await W.mdvAudienciaEnviarSala(c.sala,t);pintaMsgs();return {ok:true}},
    pizarraLeer(){const c=ctx();if(!c.sala||!c.transporte)return sinSala();const a=[...P.items.values()].filter(x=>!x.del);return {ok:true,notas:a.filter(x=>x.k==='nota').map(x=>({id:x.id,texto:x.txt,x:x.x,y:x.y,color:x.c,por:x.por})),trazos:a.filter(x=>x.k==='trazo').length}},
    async pizarraNota(i){const c=ctx();if(!c.sala||!c.transporte)return sinSala();if(!permisoIA(c.sala))return sinPermiso();const t=String((i&&(i.texto||i.nota))||'').trim().slice(0,400);if(!t)return {ok:false,motivo:'Falta el texto de la nota'};const col=/^#[0-9a-fA-F]{6}$/.test(i&&i.color)?i.color:'#2563eb';const n=[...P.items.values()].filter(x=>!x.del&&x.k==='nota').length;const id=uid();await pon({id,k:'nota',x:Number(i&&i.x)>=0?Number(i.x):20+(n%4)*200,y:Number(i&&i.y)>=0?Number(i.y):20+Math.floor(n/4)*130,txt:t,c:col,por:'IA'});return {ok:true,id}},
    async archivosListar(){const c=ctx();if(!c.sala||!c.transporte)return sinSala();return {ok:true,archivos:(await archivos(c.sala)).map(a=>({nombre:a.nombre,tipo:catNombre(a.cat),kb:Math.max(1,Math.round(a.peso/1024))}))}},
    importarChat(i){const c=ctx();if(!c.sala)return sinSala();try{const r=importaChat(c.sala,String((i&&i.texto)||''));return Object.assign({ok:true},r)}catch(e){return {ok:false,motivo:e.message||String(e)}}}
  };
  W.mdvPlazaImportarChat=importaChat; W.mdvPlazaParsear={whatsapp:parseWhatsApp,telegram:parseTelegram};
  function registraForja(){
    try{
      const F=W.MDVForjaOro;
      if(F&&typeof F.register==='function'&&!F.get('plaza-casa')){
        F.register({id:'plaza-casa',name:'La Plaza',file:'redes/plaza.js',description:'Grupos de charla, archivos y pizarra compartida (trabajo y pueblo)',capabilities:[
          {id:'plaza.grupos',label:'Listar los grupos de La Plaza',handler:'MDVPlaza.grupos',tags:['plaza','grupos'],outputs:['json'],cost:'low'},
          {id:'plaza.charla.leer',label:'Leer los últimos mensajes del grupo conectado',handler:'MDVPlaza.charlaLeer',tags:['plaza','charla','leer'],inputs:['ultimos?'],outputs:['json'],cost:'low'},
          {id:'plaza.charla.enviar',label:'Escribir en el grupo (si el usuario lo permite)',handler:'MDVPlaza.charlaEnviar',tags:['plaza','charla','enviar'],inputs:['texto'],outputs:['json'],cost:'low'},
          {id:'plaza.pizarra.leer',label:'Leer las notas de la pizarra del grupo',handler:'MDVPlaza.pizarraLeer',tags:['plaza','pizarra','leer'],outputs:['json'],cost:'low'},
          {id:'plaza.pizarra.nota',label:'Poner una nota en la pizarra del grupo (si el usuario lo permite)',handler:'MDVPlaza.pizarraNota',tags:['plaza','pizarra','nota'],inputs:['texto','color?'],outputs:['json'],cost:'low'},
          {id:'plaza.archivos.listar',label:'Listar los archivos compartidos del grupo',handler:'MDVPlaza.archivosListar',tags:['plaza','archivos','listar'],outputs:['json'],cost:'low'}
        ]});
      }
    }catch(_){}
  }
  registraForja();
  document.addEventListener('DOMContentLoaded',()=>setTimeout(registraForja,0),{once:true});
  W.addEventListener('load',()=>setTimeout(registraForja,0),{once:true});
})(window);



/* CHAT + MESA */
const chatInput=$('#chatInput'), sendBtn=$('#sendBtn'), chatMessages=$('#chatMessages'), chatScroll=$('#chatScroll');
chatInput.addEventListener('input', function(){
  this.style.height='auto';
  this.style.height=(this.scrollHeight)+'px';
  mdvRefreshChatSend();
});
chatInput.addEventListener('keydown', e=>{
  if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); if(chatInput.value.trim()||attachments.length)sendMessage(); }
});
let chatFollowsBottom = true;
chatScroll.style.overflowAnchor = 'none';
chatScroll.addEventListener('scroll', ()=>{
  if(!chatScroll.clientHeight) return;
  chatFollowsBottom = chatScroll.scrollHeight - chatScroll.clientHeight - chatScroll.scrollTop <= 24;
}, {passive:true});

function scrollBottom(){
  if(chatFollowsBottom && chatScroll.clientHeight) chatScroll.scrollTop = chatScroll.scrollHeight;
}
if(typeof ResizeObserver === 'function'){
  const chatResizeObserver = new ResizeObserver(()=>scrollBottom());
  chatResizeObserver.observe(chatMessages);
  chatResizeObserver.observe(chatScroll);
}
let codeSeq = 0;
function inlineFmt(s){
  const codes = [];
  s = s.replace(/`([^`\n]+)`/g, (_, c) => { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + codes[+i] + '</code>');
  return s;
}
function textToHtml(t){
  const lines = String(t).split('\n');
  let out = '', inList = false;
  const closeList = () => { if(inList){ out += '</div>'; inList = false; } };
  for(const raw of lines){
    const line = esc(raw);
    const li = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if(li){
      if(!inList){ out += '<div class="md-list">'; inList = true; }
      out += '<div class="md-li">' + inlineFmt(li[1]) + '</div>';
      continue;
    }
    closeList();
    const h = line.match(/^\s*#{1,4}\s+(.*)$/);
    if(h){ out += '<div class="md-h">' + inlineFmt(h[1]) + '</div>'; continue; }
    if(/^\s*\|.*\|\s*$/.test(line)){
      out += '<div class="md-li" style="padding-left:6px;font-family:monospace;font-size:12.5px">' +
        line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').replace(/\|/g, ' · ') + '</div>';
      continue;
    }
    out += inlineFmt(line) + '<br>';
  }
  closeList();
  return out.replace(/(?:<br>)+$/, '');
}
function codeBlockHtml(lang, code){
  const l = (lang || 'texto').replace(/[^a-z0-9+#._-]/gi, '').slice(0, 16) || 'texto';
  return `<div class="code-block" data-code-id="${++codeSeq}"><div class="code-header"><span class="code-lang">${esc(l)}</span><div class="code-actions">` +
    `<button class="code-action" type="button" onclick="copyCode(this)">Copiar</button>` +
    `<button class="code-action" type="button" onclick="downloadCode(this)">Descargar</button>` +
    `</div></div><pre>${esc(code)}</pre></div>`;
}
function renderRich(text){
  const src = String(text == null ? '' : text);
  const re = /```([^\n`]*)\r?\n([\s\S]*?)```/g;
  let out = '', last = 0, m;
  while((m = re.exec(src))){
    if(m.index > last) out += textToHtml(src.slice(last, m.index));
    out += codeBlockHtml(m[1].trim(), m[2].replace(/\r?\n$/, ''));
    last = re.lastIndex;
  }
  if(last < src.length) out += textToHtml(src.slice(last));
  return out || '<span style="color:var(--text-muted)">(vacío)</span>';
}
function mdvMessageTimeFields(m={}){
  const o={};for(const k of ['sentAt','startedAt','deliveredAt'])if(Number.isFinite(m[k])&&m[k]>0)o[k]=m[k];return o;
}
function mdvMessageTimeLabel(m={}){
  const time=n=>new Date(n).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
  const parts=[];
  if(m.sentAt)parts.push('Enviado '+time(m.sentAt));
  if(m.startedAt)parts.push('Inicio '+time(m.startedAt));
  if(m.deliveredAt)parts.push('Entregado '+time(m.deliveredAt));
  if(m.startedAt&&m.deliveredAt>=m.startedAt){const seconds=Math.floor((m.deliveredAt-m.startedAt)/1000);parts.push(Math.floor(seconds/60)+' min '+seconds%60+' s');}
  return parts.join(' · ');
}
let mdvMessageVoice=null,mdvVoiceEpoch=0;
function mdvReadMessage(btn){
  if(!window.speechSynthesis){toast('Voz no disponible');return;}
  const epoch=++mdvVoiceEpoch,previous=mdvMessageVoice;
  if(previous){previous.textContent='🔊';mdvMessageVoice=null;speechSynthesis.cancel();}
  if(previous===btn)return;
  const parts=ttsChunks(btn.closest('.msg-content').querySelector('.msg-bubble').innerText,180);
  let index=0;
  mdvMessageVoice=btn;btn.textContent='⏹';
  function finish(){if(epoch===mdvVoiceEpoch&&mdvMessageVoice===btn){btn.textContent='🔊';mdvMessageVoice=null;}}
  function next(){
    if(epoch!==mdvVoiceEpoch||mdvMessageVoice!==btn)return;
    if(index>=parts.length){finish();return;}
    const u=new SpeechSynthesisUtterance(parts[index++]);u.lang='es-ES';
    u.onend=next;u.onerror=e=>{if(!/cancel|interrupt/i.test(e?.error||''))toast('La voz del navegador falló: '+(e?.error||'sin detalle')+(speechSynthesis.getVoices().length?'':' · este navegador no tiene ninguna voz instalada'));finish();};speechSynthesis.speak(u);
  }
  next();
}
function appendMsg(role, text, opts={}){
  const div = document.createElement('div');
  div.className = 'msg ' + role;
  const modelTag = opts.modelName ? `<div class="msg-model-tag">${esc(opts.modelName)}</div>` : '';
  const timing=mdvMessageTimeFields(opts);
  if(!opts.historical&&!Object.keys(timing).length)timing[role==='user'?'sentAt':'deliveredAt']=Date.now();
  const timeLabel=mdvMessageTimeLabel(timing);
  const timeHtml=timeLabel?`<div class="msg-time">${esc(timeLabel)}</div>`:'';
  const atts = opts.attachments || [];
  const attHtml = atts.length ? '<div class="msg-atts">' + atts.map(a => {
    if(a.kind === 'image' && a.dataUrl){
      return `<a class="msg-att-img" href="${a.dataUrl}" target="_blank" rel="noopener" title="${escA(a.name)}"><img src="${a.dataUrl}" alt="${escA(a.name)}"></a>`;
    }
    const note = a.kind === 'image' && !a.dataUrl ? ' · imagen no guardada' : '';
    return `<span class="msg-att-file" title="${escA(a.name + note)}"><span class="attach-ico">${attIcon(a.kind)}</span>${esc(a.name)}<small>${fmtBytes(a.size)}${note}</small></span>`;
  }).join('') + '</div>' : '';
  const bubble = role === 'user'
    ? `<div class="msg-bubble pre">${esc(text)}</div>`
    : `<div class="msg-bubble">${renderRich(text)}</div>`;
  div.innerHTML = `<div class="msg-avatar">${role==='user'?'Tú':LOGO_SVG}</div>
    <div class="msg-content">${modelTag}${bubble}${attHtml}${timeHtml}<button type="button" aria-label="Leer o detener mensaje" onclick="mdvReadMessage(this)">🔊</button><button class="msg-copy-btn" type="button" onclick="copyMessageFromButton(this)">Copiar</button></div>`;
  chatMessages.appendChild(div);
  scrollBottom();
  return div;
}
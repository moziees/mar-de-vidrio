
/* ═══ mdvCripto · cifrado real (WebCrypto): AES-GCM + PBKDF2, clave por frase ═══
   Lo privado viaja y descansa CIFRADO: sin la frase, hasta leyendo el disco
   solo hay ruido. Lo público es únicamente lo que cada cual publica. */
/* mv1: transporte P2P (compatible con todas las versiones; el canal ya va además por DTLS).
   mv2: lo que DESCANSA en disco o se publica (identidad portable, publicaciones cifradas):
        sal aleatoria de 16 bytes por mensaje + 600 000 iteraciones (recomendación OWASP),
        para que quien copie el archivo no pueda probar frases en masa.
   Descifrar acepta ambos formatos: nada de lo ya cifrado se pierde. */
const MDV_ITER_V1 = 150000, MDV_ITER_V2 = 600000;
const mdvClavesCache = new Map();
async function mdvClaveDe(frase, sal, iter){
  const salBytes = typeof sal === 'string' || sal == null ? new TextEncoder().encode(sal || 'mar-de-vidrio') : sal;
  iter = iter || MDV_ITER_V1;
  const memo = iter === MDV_ITER_V1 && typeof sal !== 'object' ? frase + '\u0000' + (sal || '') : null;
  if(memo && mdvClavesCache.has(memo)) return mdvClavesCache.get(memo);
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(frase), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salBytes, iterations: iter, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  if(memo){ if(mdvClavesCache.size > 32) mdvClavesCache.delete(mdvClavesCache.keys().next().value); mdvClavesCache.set(memo, key); }
  return key;
}
function mdvSalV2(aleatoria, sal){
  const ctx = new TextEncoder().encode('mdv2:' + (sal || ''));
  const out = new Uint8Array(aleatoria.length + ctx.length); out.set(aleatoria); out.set(ctx, aleatoria.length); return out;
}
function mdvAB64(bytes){
  /* Por tramos: de golpe, un archivo grande desbordaba la pila y no se enviaba. */
  let binario = '';
  for(let i = 0; i < bytes.length; i += 32768) binario += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(binario);
}
async function mdvCifrar(texto, frase, sal, opciones){
  const fuerte = !!(opciones && opciones.fuerte);
  const aleatoria = fuerte ? crypto.getRandomValues(new Uint8Array(16)) : null;
  const key = fuerte ? await mdvClaveDe(frase, mdvSalV2(aleatoria, sal), MDV_ITER_V2) : await mdvClaveDe(frase, sal);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(texto)));
  const cab = fuerte ? 28 : 12;
  const bytes = new Uint8Array(cab + ct.byteLength);
  if(fuerte){ bytes.set(aleatoria); bytes.set(iv, 16); } else bytes.set(iv);
  bytes.set(ct, cab);
  return (fuerte ? 'mv2.' : 'mv1.') + mdvAB64(bytes);
}
async function mdvDescifrar(b64, frase, sal){
  const txt = String(b64 || ''), v2 = txt.startsWith('mv2.');
  const raw = Uint8Array.from(atob(txt.replace(/^mv[12]\./, '')), ch => ch.charCodeAt(0));
  let key, iv, ct;
  if(v2){ key = await mdvClaveDe(frase, mdvSalV2(raw.slice(0, 16), sal), MDV_ITER_V2); iv = raw.slice(16, 28); ct = raw.slice(28); }
  else { key = await mdvClaveDe(frase, sal); iv = raw.slice(0, 12); ct = raw.slice(12); }
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return new TextDecoder().decode(pt);
}
/* el espacio público acepta publicaciones cifradas: solo quien tenga la frase las lee */
(function(){
  const caja = document.getElementById('profPublicoPrivado');
  if(!caja || caja.querySelector('#ppFrase')) return;
  const fila = document.createElement('div');
  fila.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap';
  const pass = document.createElement('input');
  pass.id = 'ppFrase'; pass.type = 'password'; pass.placeholder = 'frase secreta (opcional: publica cifrado)';
  pass.style.cssText = 'flex:1;min-width:150px;border:1px solid var(--border);border-radius:8px;background:var(--bg-app);color:var(--text-main);font:inherit;font-size:12px;padding:7px 9px;outline:none';
  fila.appendChild(pass);
  const bCif = document.createElement('button');
  bCif.className = 'panel-btn'; bCif.style.cssText = 'width:auto;padding:7px 12px';
  bCif.textContent = '🔒 Publicar cifrado';
  bCif.addEventListener('click', async () => {
    if(typeof wsHandle === 'undefined' || !wsHandle){ toast('Elige tu carpeta primero', 'err'); return; }
    const p = currentProfile();
    if(!p){ toast('Activa un perfil para publicarlo', 'err'); return; }
    const frase = document.getElementById('ppFrase').value;
    const resumen = 'Perfil: ' + p.name + '\nFecha: ' + new Date().toLocaleString() + '\nPublicado desde Mar de Vidrio.';
    const cuerpo = frase ? await mdvCifrar(resumen, frase, 'mdv_publico', {fuerte:true}) : resumen;
    const ext = frase ? '.enc' : '.md';
    await wsRawWrite('mdv_publico/' + nfSlug(p.name) + '/estado' + ext, cuerpo);
    toast(frase ? '🔒 Publicado CIFRADO: sin tu frase es ruido para todos' : 'Publicado en mdv_publico/');
  });
  fila.appendChild(bCif);
  caja.appendChild(fila);
})();

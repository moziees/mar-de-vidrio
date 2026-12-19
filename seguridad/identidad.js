
/* ═══ IDENTIDAD POR CLAVES (estilo Nostr): ECDSA P-256 por perfil, publicaciones firmadas ═══ */
const MDV_DEVICE_ID_KEY='mdv_device_identity_v1';
const MDV_PROFILE_DEVICES_KEY='mdv_profile_devices_v1';
function mdvIdentidadesLeer(){try{return JSON.parse(localStorage.getItem('mdv_identidades')||'{}')||{}}catch(_){return {}}}
function mdvIdentidadesGuardar(v){localStorage.setItem('mdv_identidades',JSON.stringify(v||{}))}
function mdvJwkCanon(pub){return JSON.stringify({kty:pub?.kty||'',crv:pub?.crv||'',x:pub?.x||'',y:pub?.y||''})}
async function mdvHuellaPublica(pub){
  const dig=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(mdvJwkCanon(pub)));
  return [...new Uint8Array(dig)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
function mdvHuellaBonita(h,n=12){const s=String(h||'').replace(/[^a-f0-9]/gi,'').toLowerCase();return (s.slice(0,n*2).match(/.{1,4}/g)||[]).join(':')}
function mdvIdentidadClave(nombre){
  const p=typeof currentProfile==='function'?currentProfile():null;
  const nom=String(nombre||p?.name||'').trim();
  if(p && (!nombre || nombre===p.name || nombre===p.id))return {key:'perfil:'+p.id,legacy:nom,profileId:p.id,name:p.name};
  if(!nom)throw new Error('Activa un perfil (o pasa un nombre) para crear su identidad');
  return {key:'nombre:'+nom,legacy:nom,profileId:'',name:nom};
}
async function mdvDeviceIdentity(){
  let d=null;try{d=JSON.parse(localStorage.getItem(MDV_DEVICE_ID_KEY)||'null')}catch(_){}
  if(d?.pub&&d?.priv&&d?.fingerprint)return d;
  const par=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const pub=await crypto.subtle.exportKey('jwk',par.publicKey),priv=await crypto.subtle.exportKey('jwk',par.privateKey);
  const fingerprint=await mdvHuellaPublica(pub);
  d={version:1,pub,priv,fingerprint,createdAt:new Date().toISOString(),label:(typeof wsName!=='undefined'&&wsName)?String(wsName):'Instalación Mar de Vidrio'};
  localStorage.setItem(MDV_DEVICE_ID_KEY,JSON.stringify(d));return d;
}
function mdvProfileDevicesLeer(){try{return JSON.parse(localStorage.getItem(MDV_PROFILE_DEVICES_KEY)||'{}')||{}}catch(_){return {}}}
function mdvProfileDevicesGuardar(v){localStorage.setItem(MDV_PROFILE_DEVICES_KEY,JSON.stringify(v||{}))}
async function mdvPerfilDispositivoEstado(){
  const p=typeof currentProfile==='function'?currentProfile():null;if(!p)return null;
  const ident=await mdvIdentidad(),dev=await mdvDeviceIdentity(),all=mdvProfileDevicesLeer(),known=Array.isArray(all[p.id])?all[p.id]:[];
  return {profileId:p.id,profileName:p.name,profileFingerprint:ident.huellaCompleta||await mdvHuellaPublica(ident.pub),deviceFingerprint:dev.fingerprint,known:known.some(x=>x.fingerprint===dev.fingerprint),devices:known};
}
async function mdvVincularDispositivoActual(){
  const p=typeof currentProfile==='function'?currentProfile():null;if(!p)throw new Error('Activa un perfil');
  const dev=await mdvDeviceIdentity(),all=mdvProfileDevicesLeer(),list=Array.isArray(all[p.id])?all[p.id]:[];
  if(!list.some(x=>x.fingerprint===dev.fingerprint))list.push({fingerprint:dev.fingerprint,label:dev.label||'Dispositivo',linkedAt:Date.now()});
  all[p.id]=list.slice(-50);mdvProfileDevicesGuardar(all);return mdvPerfilDispositivoEstado();
}
async function mdvExportarIdentidadPortable(){
  const p=typeof currentProfile==='function'?currentProfile():null;if(!p)throw new Error('Activa un perfil');
  const frase=prompt('Frase para cifrar la identidad portable del USB.\n\nLa clave privada no se exportará sin cifrar:');
  if(frase===null)return false;if(String(frase).length<8)throw new Error('Usa una frase de al menos 8 caracteres');
  const ident=await mdvIdentidad(),devs=mdvProfileDevicesLeer();
  const perfil={...p};
  const body={version:1,profile:perfil,identity:ident,trustedDevices:Array.isArray(devs[p.id])?devs[p.id]:[]};
  const cifrado=await mdvCifrar(JSON.stringify(body),frase,'mdv-identidad-portable-v1:'+p.id,{fuerte:true});
  const out={formato:'mdv-identidad-portable-v1',perfilId:p.id,nombre:p.name,huella:ident.huellaCompleta||await mdvHuellaPublica(ident.pub),cifrado};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,2)],{type:'application/json'}));a.download='identidad_'+String(p.name||'perfil').replace(/[^\w]+/g,'_')+'.mdv.json';a.click();URL.revokeObjectURL(a.href);return true;
}
async function mdvImportarIdentidadPortableFile(file){
  if(!file)throw new Error('Falta el archivo de identidad');const pkg=JSON.parse(await file.text());
  if(pkg?.formato!=='mdv-identidad-portable-v1'||!pkg.perfilId||!pkg.cifrado)throw new Error('No es una identidad portable de Mar de Vidrio');
  const frase=prompt('Frase de la identidad portable:');if(frase===null)return false;
  const body=JSON.parse(await mdvDescifrar(pkg.cifrado,frase,'mdv-identidad-portable-v1:'+pkg.perfilId));
  const real=await mdvHuellaPublica(body.identity?.pub);if(real!==pkg.huella)throw new Error('La huella criptográfica no coincide');
  let p=typeof profiles!=='undefined'?profiles.find(x=>x.id===pkg.perfilId):null;
  if(!p){p={...body.profile,id:pkg.perfilId,updatedAt:Date.now()};profiles.unshift(p)}
  const ids=mdvIdentidadesLeer(),key='perfil:'+pkg.perfilId;
  if(ids[key]){const existing=ids[key].huellaCompleta||await mdvHuellaPublica(ids[key].pub);if(existing!==real)throw new Error('Ya existe ese perfil con otra clave: no se sobrescribe')}
  ids[key]={...body.identity,huellaCompleta:real,profileId:pkg.perfilId,nombre:p.name};mdvIdentidadesGuardar(ids);
  const all=mdvProfileDevicesLeer();all[pkg.perfilId]=Array.isArray(body.trustedDevices)?body.trustedDevices:[];mdvProfileDevicesGuardar(all);
  currentProfileId=pkg.perfilId;saveProfiles();renderProfilePanel();return true;
}
function mdvImportarIdentidadPortable(){
  const i=document.createElement('input');i.type='file';i.accept='.json,.mdv.json,application/json';i.onchange=async()=>{try{if(await mdvImportarIdentidadPortableFile(i.files?.[0]))toast('Identidad portable importada y verificada')}catch(e){toast(e.message,'err')}};i.click();
}
async function mdvIdentidad(nombre){
  const ref=mdvIdentidadClave(nombre),ls=mdvIdentidadesLeer();
  if(!ls[ref.key] && ref.legacy && ls[ref.legacy]){
    /* migración: la identidad deja de depender del nombre visible y queda ligada al perfil estable */
    ls[ref.key]={...ls[ref.legacy],profileId:ref.profileId||ls[ref.legacy].profileId||'',nombre:ref.name};delete ls[ref.legacy];mdvIdentidadesGuardar(ls);
  }
  if(ls[ref.key]){
    if(!ls[ref.key].pubE){
      const parE0=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
      ls[ref.key].pubE=await crypto.subtle.exportKey('jwk',parE0.publicKey);ls[ref.key].privE=await crypto.subtle.exportKey('jwk',parE0.privateKey);
    }
    if(!ls[ref.key].huellaCompleta)ls[ref.key].huellaCompleta=await mdvHuellaPublica(ls[ref.key].pub);
    if(!ls[ref.key].huella)ls[ref.key].huella=mdvHuellaBonita(ls[ref.key].huellaCompleta,8);
    ls[ref.key].profileId=ref.profileId||ls[ref.key].profileId||'';ls[ref.key].nombre=ref.name;mdvIdentidadesGuardar(ls);return ls[ref.key];
  }
  const par=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const parE=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']);
  const pub=await crypto.subtle.exportKey('jwk',par.publicKey),priv=await crypto.subtle.exportKey('jwk',par.privateKey),pubE=await crypto.subtle.exportKey('jwk',parE.publicKey),privE=await crypto.subtle.exportKey('jwk',parE.privateKey);
  const huellaCompleta=await mdvHuellaPublica(pub),huella=mdvHuellaBonita(huellaCompleta,8);
  ls[ref.key]={pub,priv,pubE,privE,huella,huellaCompleta,profileId:ref.profileId,nombre:ref.name,creada:new Date().toISOString()};mdvIdentidadesGuardar(ls);return ls[ref.key];
}
async function mdvFirmar(texto, nombre){
  const id = await mdvIdentidad(nombre);
  const priv = await crypto.subtle.importKey('jwk', id.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, priv, new TextEncoder().encode(texto));
  return 'sig1.' + btoa(String.fromCharCode(...new Uint8Array(sig)));
}
async function mdvVerificarFirma(texto, sigB64, pubJwk){
  const pub = await crypto.subtle.importKey('jwk', pubJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const sig = Uint8Array.from(atob(String(sigB64 || '').replace(/^sig1\./, '')), ch => ch.charCodeAt(0));
  return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, sig, new TextEncoder().encode(texto));
}
/* fila de identidad en el panel Perfiles */
function mdvFilaIdentidad(){
  const caja=document.getElementById('profPublicoPrivado');if(!caja||caja.querySelector('#idHuella'))return;
  const fila=document.createElement('div');fila.style.cssText='display:flex;gap:6px;flex-wrap:wrap;align-items:center';
  const b=document.createElement('button');b.className='panel-btn primary';b.style.cssText='width:auto;padding:7px 12px';b.textContent='Mi identidad';
  const hu=document.createElement('span');hu.id='idHuella';hu.style.cssText='font-size:11px;color:var(--text-muted);font-family:ui-monospace,monospace';
  b.addEventListener('click',async()=>{try{const id=await mdvIdentidad(),st=await mdvPerfilDispositivoEstado();hu.textContent=mdvHuellaBonita(id.huellaCompleta||id.huella,8)+' · dispositivo '+mdvHuellaBonita(st.deviceFingerprint,6)+(st.known?' · vinculado':' · nuevo/no vinculado');toast('Identidad verificada')}catch(e){toast(e.message,'err')}});
  fila.append(b,hu);caja.appendChild(fila);
  const acciones=document.createElement('div');acciones.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
  const vinc=document.createElement('button');vinc.className='nf-mini';vinc.textContent='Vincular este dispositivo';vinc.onclick=async()=>{try{const st=await mdvVincularDispositivoActual();hu.textContent=mdvHuellaBonita(st.profileFingerprint,8)+' · dispositivo '+mdvHuellaBonita(st.deviceFingerprint,6)+' · vinculado';toast('Dispositivo vinculado a este perfil')}catch(e){toast(e.message,'err')}};
  const exp=document.createElement('button');exp.className='nf-mini';exp.textContent='Identidad portable USB';exp.onclick=()=>mdvExportarIdentidadPortable().catch(e=>toast(e.message,'err'));
  const imp=document.createElement('button');imp.className='nf-mini';imp.textContent='Importar identidad';imp.onclick=()=>mdvImportarIdentidadPortable();
  acciones.append(vinc,exp,imp);caja.appendChild(acciones);
  mdvPerfilDispositivoEstado().then(st=>{if(st)hu.textContent=mdvHuellaBonita(st.profileFingerprint,8)+' · dispositivo '+mdvHuellaBonita(st.deviceFingerprint,6)+(st.known?' · vinculado':' · nuevo/no vinculado')}).catch(()=>{});
}
function mdvListaIdentidades(){
  const caja=document.getElementById('profPublicoPrivado');if(!caja)return;let lista=document.getElementById('profIdentidades');
  if(!lista){lista=document.createElement('div');lista.id='profIdentidades';lista.style.cssText='display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--text-muted)';caja.appendChild(lista)}
  const ls=mdvIdentidadesLeer(),rows=Object.entries(ls);
  lista.innerHTML='<b style="font-size:12px;color:var(--text-main)">Identidades criptográficas</b>'+(rows.length?rows.map(([k,v])=>'<div>🔑 <b style="color:var(--text-main)">'+mfEsc(v.nombre||k.replace(/^perfil:|^nombre:/,''))+'</b> · <span style="font-family:ui-monospace,monospace">'+mfEsc(mdvHuellaBonita(v.huellaCompleta||v.huella,6))+'</span></div>').join(''):'<div>Aún no hay claves. Pulsa «Mi identidad».</div>')+'<div style="font-size:10.5px">Perfil y dispositivo tienen huellas distintas. Ser el mismo perfil no convierte automáticamente otro PC en equipo vinculado.</div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px"><button class="nf-mini" id="profIrP2P">Abrir P2P/E2E</button></div>';
  document.getElementById('profIrP2P')?.addEventListener('click',()=>{closePanel();openPanel('p2p')});
}


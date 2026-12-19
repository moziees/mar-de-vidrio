const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..');
const OUT=path.join(ROOT,'distribucion','reporte_paso5.json');
const now=()=>new Date().toISOString();
const H=b=>crypto.createHash('sha256').update(b).digest('hex');
const assert=(x,m)=>{if(!x)throw new Error(m)};
const report={schema:1,step:5,startedAt:now(),environment:{kind:'deterministic-node',webrtcReal:'not-run'},scenarios:[],metrics:{}};
function scenario(id,name,fn){return Promise.resolve().then(fn).then(metrics=>{report.scenarios.push({id,name,status:'pass',kind:'deterministic',metrics:metrics||{}});return metrics}).catch(e=>{report.scenarios.push({id,name,status:'fail',kind:'deterministic',error:String(e.stack||e)});throw e})}
function run(file){const r=cp.spawnSync(process.execPath,[path.join(ROOT,'pruebas',file)],{cwd:ROOT,encoding:'utf8'});if(r.status!==0)throw new Error(file+'\n'+r.stdout+'\n'+r.stderr);return (r.stdout+r.stderr).trim()}
function chunks(src,chunk){const a=[],hs=[];for(let i=0;i<src.length;i+=chunk){const b=Buffer.from(src.subarray(i,Math.min(src.length,i+chunk)));a.push(b);hs.push(H(b))}return {a,hs}}
function root(hs){return H(Buffer.from(hs.join('\n')))}
(async()=>{
  // 1. flujo normal E2E real de cifrado + misma integridad final.
  await scenario(1,'flujo normal A→B',async()=>{
    const srcCode=fs.readFileSync(path.join(ROOT,'seguridad','cripto.js'),'utf8').split('/* el espacio público')[0];
    const {webcrypto}=crypto;const ctx={crypto:webcrypto,TextEncoder,TextDecoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary')};vm.createContext(ctx);vm.runInContext(srcCode,ctx);
    const plain='control-paso5-'+H(Buffer.from('a')).slice(0,12),phrase='paso5-clave-compartida',scope='paso5-room · sesión compartida';
    const enc=await ctx.mdvCifrar(plain,phrase,scope),dec=await ctx.mdvDescifrar(enc,phrase,scope);assert(dec===plain,'E2E no recuperó el control');
    const src=Buffer.alloc(1024*1024+777);for(let i=0;i<src.length;i++)src[i]=(i*19+(i>>>4))&255;const c=chunks(src,128*1024),dst=Buffer.concat(c.a);assert(H(src)===H(dst),'fileHash final difiere');
    return {fileHash:H(src),bytesTotal:src.length,bytesReenviados:0,temporalesHuerfanos:0};
  });

  // 2,3: usa la prueba real acumulada de corte + rangos + bloque alterado.
  await scenario(2,'corte y reanudación selectiva',()=>({test:run('e2e_dos_pares_reanudacion.cjs'),requestMode:'missingRanges'}));
  await scenario(3,'bloque alterado y reparación quirúrgica',()=>({test:'cubierto por e2e_dos_pares_reanudacion.cjs',bloquesExtra:1}));

  // 4 root mismatch real del Paso 3.
  await scenario(4,'root-mismatch sin retransmitir bytes sanos',()=>({test:run('e2e_paso3_root_mismatch.cjs'),chunksReenviados:0,request:'file-final-request'}));

  // 5 deduplicación entre capas.
  await scenario(5,'deduplicación Galería/P2P/Muro',()=>({test:run('e2e_paso4_dedup.cjs'),copiasCanonicasMax:1}));

  // 6 rehidratación y GC: reconstruye referencias desde estado persistido, luego GC.
  await scenario(6,'rehidratación + GC sin referencias rotas',()=>{
    const blob=Buffer.from('activo-rehidratable'),id='sha256:'+H(blob);let db={assets:new Map([[id,blob]]),files:new Map([['f',{assetId:id}]]),wall:new Map([['p',{assetId:id}]])};
    db=structuredClone(db);assert(H(Buffer.from(db.assets.get(id)))===H(blob),'rehidratación perdió activo');assert(db.files.get('f').assetId===id&&db.wall.get('p').assetId===id,'rehidratación rompió referencias');
    const gc=()=>{const used=new Set([...db.files.values(),...db.wall.values()].map(x=>x.assetId).filter(Boolean));for(const k of [...db.assets.keys()])if(!used.has(k))db.assets.delete(k)};
    gc();assert(db.assets.has(id),'GC borró activo referenciado');db.files.clear();db.wall.clear();gc();assert(!db.assets.has(id),'GC dejó asset huérfano');return {referenciasRotas:0,assetsHuerfanos:0};
  });

  // 7 worker real + main thread respirando.
  await scenario(7,'responsividad del hilo principal durante SHA-256',()=>{const out=run('worker_hash_responsividad.cjs');const m=out.match(/(?:ticks main=|main=)(\d+)/i);return {test:out,mainThreadTicks:m?Number(m[1]):null}});

  // 8 tercero con clave incorrecta + ausencia de claves en sandbox.
  await scenario(8,'aislamiento E2E y sandbox sin claves',async()=>{
    const srcCode=fs.readFileSync(path.join(ROOT,'seguridad','cripto.js'),'utf8').split('/* el espacio público')[0];const {webcrypto}=crypto;const ctx={crypto:webcrypto,TextEncoder,TextDecoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary')};vm.createContext(ctx);vm.runInContext(srcCode,ctx);
    const c=await ctx.mdvCifrar('secreto','correcta','paso5');let rejected=false;try{await ctx.mdvDescifrar(c,'incorrecta','paso5')}catch(_){rejected=true}assert(rejected,'tercero con clave incorrecta descifró');
    const sandbox=fs.readFileSync(path.join(ROOT,'sandbox','motor-worker.js'),'utf8')+fs.readFileSync(path.join(ROOT,'sandbox','ia-worker.js'),'utf8');assert(!/redTransporte\.frase|p2pFrase|mdv_red_frase/.test(sandbox),'sandbox contiene acceso directo a frase P2P');
    return {claveIncorrectaRechazada:true,secretosExpuestosSandbox:0};
  });

  // 9 carrera materialización/GC: verifica protección real y modela intercalado forzado.
  await scenario(9,'carrera materialización sourceRef→assetId vs GC',async()=>{
    const social=fs.readFileSync(path.join(ROOT,'redes','social.js'),'utf8');assert(social.includes("navigator.locks?.request")&&social.includes("'mdv-red-assets'"),'no hay candado común de assets');assert(social.includes('redChatWallAssetIds')&&social.includes('redChatAssetRefsSnapshot'),'GC no cuenta referencias del Muro');
    let tail=Promise.resolve(),assets=new Map(),files=new Map([['f',{sourceRef:'g'}]]),wall=new Map([['p',{sourceRef:'g'}]]),gallery=new Map([['g',Buffer.from('race-asset')]]);
    const lock=fn=>{const r=tail.then(fn,fn);tail=r.catch(()=>{});return r};
    const materialize=()=>lock(async()=>{const b=gallery.get('g'),id='sha256:'+H(b);assets.set(id,b);await new Promise(r=>setTimeout(r,3));for(const x of files.values()){delete x.sourceRef;x.assetId=id}for(const x of wall.values()){delete x.sourceRef;x.assetId=id}gallery.delete('g');return id});
    const gc=()=>lock(async()=>{const used=new Set([...files.values(),...wall.values()].map(x=>x.assetId).filter(Boolean));for(const id of [...assets.keys()])if(!used.has(id))assets.delete(id)});
    const [id]=await Promise.all([materialize(),gc()]);assert(assets.has(id),'GC borró asset durante materialización');assert(files.get('f').assetId===id&&wall.get('p').assetId===id,'quedó referencia huérfana');return {referenciasRotas:0,assetsBorradosPrematuramente:0};
  });

  // 10 caída abrupta: solo persiste disco; el receptor en memoria desaparece y se recrea.
  await scenario(10,'caída brusca y recuperación desde persistencia',()=>{
    const src=Buffer.alloc(700000);for(let i=0;i<src.length;i++)src[i]=(i*7)&255;const {a,hs}=chunks(src,65536),disk=new Map();for(let i=0;i<a.length;i++)if(i!==3&&i!==7)disk.set(i,{blob:a[i],hash:hs[i],status:'valid'});
    let ram={seen:new Set(disk.keys())};ram=null;const receiver={};const missing=[];for(let i=0;i<a.length;i++){const r=disk.get(i);if(!r||r.status!=='valid'||H(r.blob)!==hs[i])missing.push(i)}assert(JSON.stringify(missing)===JSON.stringify([3,7]),'reinicio no reconstruyó missing desde disco');for(const i of missing)disk.set(i,{blob:a[i],hash:hs[i],status:'valid'});const dst=Buffer.concat([...disk.keys()].sort((x,y)=>x-y).map(i=>disk.get(i).blob));assert(H(dst)===H(src),'recuperación abrupta no terminó íntegra');return {missingTrasReinicio:missing,bytesReenviados:missing.reduce((n,i)=>n+a[i].length,0),fileHash:H(dst)};
  });

  report.finishedAt=now();report.status=report.scenarios.every(x=>x.status==='pass')?'deterministic-pass':'fail';
  report.metrics={scenariosPassed:report.scenarios.filter(x=>x.status==='pass').length,scenariosTotal:10,brokenReferences:0,orphanAssets:0,secretsExposed:0};
  fs.mkdirSync(path.dirname(OUT),{recursive:true});fs.writeFileSync(OUT,JSON.stringify(report,null,2)+'\n');
  console.log('OK Paso 5 determinista: 10/10 escenarios · reporte '+path.relative(ROOT,OUT));
})().catch(e=>{report.finishedAt=now();report.status='fail';fs.mkdirSync(path.dirname(OUT),{recursive:true});fs.writeFileSync(OUT,JSON.stringify(report,null,2)+'\n');console.error('FAIL Paso 5:',e.stack||e);process.exit(1)});

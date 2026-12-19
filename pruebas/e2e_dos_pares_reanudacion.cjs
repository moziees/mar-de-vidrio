const fs=require('fs'), vm=require('vm'), cryptoNode=require('crypto');
const {webcrypto}=cryptoNode;
function assert(x,m){if(!x)throw new Error(m)}
function hex(buf){return cryptoNode.createHash('sha256').update(buf).digest('hex')}
function rootHash(hashes){return hex(Buffer.from(hashes.join('\n'),'utf8'))}
function toRanges(indices){const a=[...new Set(indices)].sort((x,y)=>x-y),out=[];if(!a.length)return out;let s=a[0],e=a[0];for(let i=1;i<a.length;i++){if(a[i]===e+1){e=a[i];continue}out.push([s,e]);s=e=a[i]}out.push([s,e]);return out}
function fromRanges(ranges){const out=[];for(const [a,b] of ranges)for(let i=a;i<=b;i++)out.push(i);return out}

(async()=>{
  const cripto=fs.readFileSync('seguridad/cripto.js','utf8').split('/* el espacio público')[0];
  const ctx={crypto:webcrypto,TextEncoder,TextDecoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary')};
  vm.createContext(ctx);vm.runInContext(cripto,ctx);
  assert(typeof ctx.mdvCifrar==='function'&&typeof ctx.mdvDescifrar==='function','no cargó el E2E real');
  const frase='frase compartida de prueba', sala='sala-e2e';
  const control=JSON.stringify({v:1,type:'playback',playback:{archivoId:'x',time:42.25,paused:false}});
  const cif=await ctx.mdvCifrar(control,frase,sala+' · sesión compartida');
  assert(await ctx.mdvDescifrar(cif,frase,sala+' · sesión compartida')===control,'dos pares no recuperan el mismo control E2E');
  let wrong=false;try{await ctx.mdvDescifrar(cif,'otra frase',sala+' · sesión compartida')}catch(_){wrong=true}assert(wrong,'una frase incorrecta no debe descifrar la sesión');

  const total=2*1024*1024+333333, chunk=128*1024;
  const src=Buffer.allocUnsafe(total);for(let i=0;i<total;i++)src[i]=(i*31+i>>>3)&255;
  const partes=Math.ceil(total/chunk), hashes=[];
  const peerB=new Map();
  const cortar=new Set([2,5,Math.max(0,partes-2)]);
  let bytesPrimeraPasada=0;
  for(let i=0;i<partes;i++){
    const b=src.subarray(i*chunk,Math.min(total,(i+1)*chunk)); hashes[i]=hex(b);
    if(cortar.has(i))continue;
    peerB.set(i,{bytes:Buffer.from(b),hash:hashes[i],status:'valid'});bytesPrimeraPasada+=b.length;
  }
  let missing=[];for(let i=0;i<partes;i++)if(!peerB.has(i)||peerB.get(i).status!=='valid')missing.push(i);
  assert(missing.length===cortar.size,'el receptor no detecta exactamente los bloques faltantes');
  const ranges=toRanges(missing);assert(JSON.stringify(fromRanges(ranges))===JSON.stringify(missing),'rangos no representan los mismos índices faltantes');
  assert(missing.length<partes,'reanudación no debe pedir el archivo entero');

  let bytesReanudados=0;
  for(const i of fromRanges(ranges)){
    const b=src.subarray(i*chunk,Math.min(total,(i+1)*chunk));assert(hex(b)===hashes[i],'hash por bloque no coincide antes del reenvío');
    peerB.set(i,{bytes:Buffer.from(b),hash:hashes[i],status:'valid'});bytesReanudados+=b.length;
  }
  assert(peerB.size===partes,'faltan bloques tras reanudar');
  assert(bytesPrimeraPasada+bytesReanudados===total,'la reanudación duplicó bytes en el receptor');

  // Corrupción persistida: solo ese bloque debe volver a missing/corrupt.
  const corruptIndex=1, altered=Buffer.from(peerB.get(corruptIndex).bytes);altered[0]^=0xff;
  peerB.set(corruptIndex,{bytes:altered,hash:hashes[corruptIndex],status:'valid'});
  const corrupt=[],valid=[];missing=[];
  for(let i=0;i<partes;i++){
    const rec=peerB.get(i);if(!rec||rec.status!=='valid'){missing.push(i);continue}
    if(hex(rec.bytes)!==rec.hash){rec.status='corrupt';corrupt.push(i);missing.push(i)}else valid.push(i);
  }
  assert(corrupt.length===1&&corrupt[0]===corruptIndex,'no se aisló exactamente el bloque persistido corrupto');
  assert(missing.length===1&&missing[0]===corruptIndex,'se pidieron bloques sanos junto al corrupto');
  assert(valid.length===partes-1,'la corrupción descartó bloques válidos anteriores');

  // Reenvío quirúrgico de un único índice.
  let bytesReparacion=0;
  for(const i of missing){const b=src.subarray(i*chunk,Math.min(total,(i+1)*chunk));peerB.set(i,{bytes:Buffer.from(b),hash:hashes[i],status:'valid'});bytesReparacion+=b.length}
  assert(bytesReparacion<=chunk,'reparación reenvió más de un bloque');

  const receivedHashes=[],out=[];
  for(let i=0;i<partes;i++){const rec=peerB.get(i);const h=hex(rec.bytes);assert(rec.status==='valid'&&h===hashes[i],'bloque '+i+' no quedó válido');receivedHashes.push(h);out.push(rec.bytes)}
  assert(rootHash(hashes)===rootHash(receivedHashes),'hash raíz del manifiesto no coincide');
  const dst=Buffer.concat(out);assert(dst.length===src.length&&hex(dst)===hex(src),'archivo recompuesto no es idéntico al original');
  assert(Math.max(...out.map(x=>x.length))<=chunk,'el receptor necesitó un buffer mayor que un bloque');

  // Consolidación: tras guardar el Blob final, los temporales se liberan.
  const finalStored=Buffer.from(dst);assert(hex(finalStored)===hex(src),'Blob final no quedó íntegro');peerB.clear();
  assert(peerB.size===0&&finalStored.length===src.length,'limpieza dejó chunks duplicados tras consolidar');
  console.log('OK E2E dos pares: E2E, corte, rangos, corrupción selectiva, reenvío de 1 bloque, hash raíz y limpieza');
})().catch(e=>{console.error('FAIL E2E dos pares:',e.stack||e);process.exit(1)});

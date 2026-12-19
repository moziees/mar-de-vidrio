(async()=>{
  const checks=[];
  const ok=(name,cond)=>{if(!cond)throw Error('Fallo: '+name);checks.push(name)};
  ok('mdvCopiarFlujo disponible',typeof mdvCopiarFlujo==='function');
  ok('mdvTarFlujo disponible',typeof mdvTarFlujo==='function');
  let count=0,max=0,closed=false;
  const size=12*1024*1024+123;
  const fake={size,slice:(a,b)=>({arrayBuffer:async()=>{const n=Math.min(b,size)-a;max=Math.max(max,n);return {byteLength:n}}})};
  const dest={createWritable:async()=>({write:async b=>{count+=b.byteLength},close:async()=>{closed=true},abort:async()=>{}}),getFile:async()=>({size:count})};
  await mdvCopiarFlujo(fake,dest);
  ok('copia completa por bloques',count===size&&max<=1024*1024&&closed);
  let aborted=false;const c=new AbortController();
  try{await mdvCopiarFlujo(new Blob(['x']),{createWritable:async()=>({write:async()=>c.abort(),abort:async()=>{aborted=true},close:async()=>{throw Error('no cerrar')}})},c.signal)}catch(e){ok('cancelación',e.name==='AbortError'&&aborted)}
  return 'OK: '+checks.join(', ');
})()

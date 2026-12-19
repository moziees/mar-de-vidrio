const fs=require('fs'),{Worker}=require('worker_threads');
const src=fs.readFileSync('sandbox/hash-worker.js','utf8');
function assert(x,m){if(!x)throw new Error(m)}
const wrapper=`const {parentPort}=require('worker_threads');globalThis.crypto=require('crypto').webcrypto;globalThis.self=globalThis;self.postMessage=(m)=>parentPort.postMessage(m);\n${src}\nparentPort.on('message',(data)=>self.onmessage({data}));`;
(async()=>{
  const w=new Worker(wrapper,{eval:true});
  const values=[];
  for(let n=0;n<96;n++){const a=new Uint8Array(256*1024);for(let i=0;i<a.length;i+=4096)a[i]=(n+i)&255;values.push(a.buffer)}
  let ticks=0;const timer=setInterval(()=>ticks++,1);const t0=Date.now();
  const result=await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(new Error('worker SHA-256 no respondió')),15000);
    w.once('message',m=>{clearTimeout(timeout);resolve(m)});w.once('error',reject);
    w.postMessage({id:1,op:'sha256-batch',values});
  });
  clearInterval(timer);await w.terminate();
  assert(result&&result.ok&&Array.isArray(result.hashes)&&result.hashes.length===values.length,'resultado de hashes incompleto');
  assert(ticks>0,'el hilo principal no tuvo oportunidad de procesar eventos durante el hash');
  assert(Date.now()-t0<15000,'validación excesivamente lenta');
  console.log('OK worker SHA-256: 96 bloques validados fuera del hilo principal · ticks main='+ticks);
})().catch(e=>{console.error('FAIL worker SHA-256:',e.stack||e);process.exit(1)});

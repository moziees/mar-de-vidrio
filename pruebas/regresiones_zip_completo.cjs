const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const JSZip=require('../vendor/jszip.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..','fuentes','workspace',f),'utf8');
const adj=read('adjuntos.js'),agent=read('agente.js');
const ctx=vm.createContext({Blob,TextDecoder,DecompressionStream,console});
vm.runInContext(agent.slice(agent.indexOf('function wsIsSecretPath'),agent.indexOf('async function buscarEnProyecto'))+adj.slice(adj.indexOf('const mdvIndicesZip='),adj.indexOf('async function handleAttachFiles')),ctx);
(async()=>{
 const z=new JSZip();
 z.file('a/b/código.js','a'.repeat(5000000)+'FINAL');z.file('otra/a.bin',new Uint8Array([0,5,9]));z.file('.env','privado');
 const blob=new Blob([await z.generateAsync({type:'uint8array',compression:'DEFLATE'})]);
 const idx=await ctx.mdvZipIndice(blob);
 assert.equal(idx.size,2);
 assert((await (await ctx.mdvZipTexto(blob,'a/b/código.js')).text()).endsWith('FINAL'));
 assert.equal((await ctx.mdvZipTexto(blob,'otra/a.bin')).size,3);
 await assert.rejects(ctx.mdvZipTexto(blob,'.env'));
 const ctl=new AbortController();ctl.abort();await assert.rejects(ctx.mdvZipTexto(blob,'a/b/código.js',ctl.signal));
 if(process.argv[2]){
  const original=await fs.openAsBlob(process.argv[2]);
  const all=await ctx.mdvZipIndice(original);
  const target=[...all.keys()].find(p=>p.endsWith('Mar_de_Vidrio/core/runtime.js'));
  assert((await (await ctx.mdvZipTexto(original,target)).text()).includes('function modelRespond'));
  console.log(all.size,'entradas indexadas, núcleo leído');
 }
 console.log('PASS ZIP');
})().catch(err=>{console.error(err);process.exitCode=1});

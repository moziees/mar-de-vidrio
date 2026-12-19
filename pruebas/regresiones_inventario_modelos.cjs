const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+1));
(async()=>{
const code=read('fuentes/core/chat-base.js'),models=read('fuentes/modelos/descarga.js');
const c=vm.createContext({console,setTimeout,fetch:()=>{throw Error('No debe acceder a red')},localStorage:{setItem(){throw Error('No debe persistir permisos')}},window:{}});
vm.runInContext(cut(code,'let mdvModelFolder=','/* Detección de servidores locales'),c);
c.files=[{name:'a.GGUF',webkitRelativePath:'Modelos/a.GGUF',size:6000000000,arrayBuffer(){throw Error('No cargar pesos')}},{name:'b.safetensors',size:22},{name:'secreto.txt',size:1}];
assert.deepEqual(JSON.parse(vm.runInContext('JSON.stringify(mdvModelInventoryFromFiles(files))',c)),[{name:'a.GGUF',relative:'Modelos/a.GGUF',size:6000000000},{name:'b.safetensors',relative:'b.safetensors',size:22}]);
const file=(name,size)=>({name,kind:'file',getFile:async()=>({size,arrayBuffer(){throw Error('No leer pesos')}})}),dir=(name,entries)=>({name,kind:'directory',async *values(){yield* entries;}});
c.handle=dir('models',[file('a.gguf',6000000000),dir('sub',[file('b.onnx',45),file('no.txt',1)])]);
let result=await vm.runInContext('mdvReadModelFolder(handle)',c);assert.equal(result.length,2);assert.equal(result[1].relative,'sub/b.onnx');
assert.equal(await vm.runInContext('mdvReadModelFolder(handle,()=>false)',c),null);
// SHA-256 incremental: límites de bloque, padding y varios bloques de lectura.
const crypto=require('node:crypto');
for(const n of [0,1,55,56,63,64,65,127,128,1024*1024-1,1024*1024,1024*1024+57]){
  const data=crypto.randomBytes(n);c.hashFixture=new Blob([data]);
  assert.equal(await vm.runInContext('mdvHashModelFile(hashFixture)',c),crypto.createHash('sha256').update(data).digest('hex'));
}
vm.runInContext(cut(models,'let enginePrefs = {}','function loadJobs('),c);
c.model={id:'local:test',engine:'test',type:'openai',contextWindow:65536};
assert.equal(vm.runInContext('maxTokensOf(model)',c),65536);assert(vm.runInContext('requestMaxTokens(model,[{content:"hola"}])',c)>8192);
assert.equal(vm.runInContext('maxTokensOf({...model,maxTokens:16384})',c),16384);
vm.runInContext('enginePrefs.test={maxTokens:20000}',c);assert.equal(vm.runInContext('maxTokensOf(model)',c),20000);
console.log('PASS inventario de disco: 6 GB sin lectura de pesos, subcarpetas, filtrado, cancelación, sin red ni persistencia. Contexto anunciado y preferencias superiores a 8192.');
})().catch(e=>{console.error(e);process.exitCode=1;});

const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,a);return s.slice(i,j);};
(async()=>{
 const models=read('fuentes/modelos/descarga.js'),req=read('fuentes/galeria/estudio.js');
 const storage=new Map([['mdv_engine_prefs',JSON.stringify({ollama:{numCtx:512,maxTokens:4096}})]]),payloads=[];
 const C=vm.createContext({console,URL,Blob,TextDecoder,TextEncoder,AbortController,DOMException,setTimeout,clearTimeout,toast:()=>{},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});
 vm.runInContext("const ENGINE_PREFS_KEY='mdv_engine_prefs';"+part(models,'let enginePrefs = {}','function loadJobs(')+part(req,'function buildRequest(','async function chromeChat('),C);
 C.a={id:'ollama-a',engine:'ollama',type:'ollama',model:'phi4-mini:q4_k_m',url:'http://127.0.0.1:11434/api/chat',maxTokens:8192};
 C.b={id:'ollama-b',engine:'ollama',type:'ollama',model:'llama3.2:1b',url:'http://127.0.0.1:11434/api/chat',maxTokens:16384};
 vm.runInContext('loadEnginePrefs()',C);
 // La preferencia histórica del motor no se reparte entre modelos: no hay 512/4096 impuesto por nombre o proveedor.
 assert.equal(vm.runInContext('numCtxOf(a)',C),0);assert.equal(vm.runInContext('maxTokensOf(a)',C),8192);
 assert.equal(vm.runInContext('numCtxOf(b)',C),0);assert.equal(vm.runInContext('maxTokensOf(b)',C),16384);
 assert.notEqual(vm.runInContext('mdvEnginePrefsKey(a)',C),vm.runInContext('mdvEnginePrefsKey(b)',C));
 vm.runInContext('setEngineCtx(mdvEnginePrefsKey(a),4096);setEngineMax(mdvEnginePrefsKey(a),2048);loadEnginePrefs()',C);
 assert.equal(vm.runInContext('numCtxOf(a)',C),4096);assert.equal(vm.runInContext('maxTokensOf(a)',C),2048);
 assert.equal(vm.runInContext('numCtxOf(b)',C),0);assert.equal(vm.runInContext('maxTokensOf(b)',C),16384);
 C.messages=[{role:'user',content:'hola'}];
 const body=vm.runInContext('buildRequest(a,messages,requestMaxTokens(a,messages)).body',C);
 assert.equal(body.options.num_ctx,4096);assert(body.options.num_predict>0&&body.options.num_predict<=2048);
 const mismatch=vm.runInContext('mdvLocalContextMismatch(a,Error("request (4225 tokens) exceeds the available context size (512 tokens), try increasing it"))',C);
 assert.equal(mismatch.code,'MDV_CONTEXT_CAPACITY');assert(mismatch.message.includes('num_ctx=4096'));
 vm.runInContext('setEngineMax(mdvEnginePrefsKey(a),0);setEngineCtx(mdvEnginePrefsKey(a),0);loadEnginePrefs()',C);
 assert.equal(vm.runInContext('numCtxOf(a)',C),0);assert.equal(vm.runInContext('maxTokensOf(a)',C),8192);
 assert.equal(JSON.parse(storage.get('mdv_engine_prefs')).ollama.numCtx,512,'la preferencia antigua se conserva pero no se aplica a todos los modelos');
 console.log('PASS preferencias aisladas por modelo; ningún 512/4096 especial por Phi; legado conservado sin contaminar otros modelos.');
})().catch(e=>{console.error(e);process.exitCode=1;});

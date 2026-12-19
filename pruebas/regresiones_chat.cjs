const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const runtime=fs.readFileSync(path.join(root,'core/runtime.js'),'utf8');
const sourceChat=fs.readFileSync(path.join(root,'fuentes/memoria/chats.js'),'utf8');
const sourceAgent=fs.readFileSync(path.join(root,'fuentes/workspace/agente.js'),'utf8');
const webllm=fs.readFileSync(path.join(root,'fuentes/galeria/estudio.js'),'utf8');
const narra=fs.readFileSync(path.join(root,'forjas/narra-y-comunes.js'),'utf8');
for(const [name,text] of [['runtime',runtime],['fuente chat',sourceChat]]){
  assert.ok(!/pareceCortada\(reply\)/.test(text),name+': no debe auto-continuar por puntuación');
  assert.ok(/mdvCortePorTokens\(m\)/.test(text),name+': debe continuar solo por finish reason de tokens');
  assert.ok(!/tokenContinuations\s*<\s*1/.test(text)&&text.includes('continuationParts.has(fragment)'),name+': continuidad por corte real y progreso, no por contador');
  assert.ok(/requestMaxTokens\(m, msgs\)/.test(text),name+': debe respetar contexto configurado');
}
assert.ok(!/Math\.min\(2048,\s*maxTokens/.test(webllm),'WebLLM no debe forzar 2048 tokens');
assert.ok(!/f\.size\s*<=\s*64\s*\*\s*1024\s*\*\s*1024/.test(sourceAgent),'Agente PDF no debe bloquear >64 MiB');
assert.ok(!/cerrarFrase\(txt\)/.test(narra),'Narración no debe amputar la última frase');
assert.ok(/Contenido parcial por presupuesto dinámico de contexto/.test(runtime),'La ventana web parcial debe avisarlo explícitamente');
assert.ok(/mdvWebDocStore/.test(runtime)&&/mdvWebDocLines/.test(runtime)&&/web:doc:/.test(runtime),'El contenido web completo debe persistirse y ser recuperable por rangos');
console.log('OK: sin recorte heurístico, WebLLM respeta configuración, PDF sin barrera 64 MiB, continuación por límite real mientras haya progreso');

// Comprueba el contexto real construido para el modelo, sin enviar los originales a ningún proveedor.
const vm=require('node:vm');
const proyecto=fs.readFileSync(path.join(root,'fuentes/workspace/proyecto.js'),'utf8');
const rules=fs.readFileSync(path.join(root,'.mdv.rules'),'utf8');
const ctx=vm.createContext({URL,Blob,TextEncoder,TextDecoder,console,wsHandle:null,wsMode:'read',contextTokensOf:m=>m.contextWindow||0,maxTokensOf:()=>1024});
const section=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i);return s.slice(i,j);};

vm.runInContext(fs.readFileSync(path.join(root,'core/ser-time-registro.js'),'utf8'),ctx);
vm.runInContext(section(proyecto,'const MDV_RULES_FILE','let mdvRepoWikiCache')+section(proyecto,'function mdvRulesPrompt()','function mdvRepoWikiLoad()')+proyecto.slice(proyecto.indexOf('function mdvProjectWriteGuard('))+section(sourceChat,'function mdvLocalSourceMessages(','async function chatCall('),ctx);
(async()=>{
  assert.equal(vm.runInContext('MDV_DEFAULT_RULES',ctx),rules);
  assert.throws(()=>vm.runInContext('mdvProjectWriteGuard()',ctx),/Solo leer/);ctx.wsMode='auto';assert.equal(vm.runInContext('mdvProjectWriteGuard()',ctx),true);ctx.wsMode='read';
  await vm.runInContext('mdvRulesReload()',ctx);
  const messages=[{role:'user',content:'¿Qué es TIME? El Umbral de la Roca Egipto y los sellos.'}];
  ctx.messages=messages;
  const local=vm.runInContext("mdvLocalSourceMessages({url:'http://127.0.0.1:8080/v1/chat/completions',contextWindow:8192},messages)",ctx);
  assert(local[0].content.includes('Eres Mar de Vidrio.'));
  assert(local[0].content.includes('No sustituyas el modelo elegido'));
  assert(!local[0].content.includes('Fuente literal: core/privado/'));
  assert(!sourceChat.includes('MDVSERTimeLiteral'));
  assert(!fs.readFileSync(path.join(root,'Mar_de_Vidrio.html'),'utf8').includes('ser-time-literal.js'));
  assert.equal(local.at(-1),messages[0]);
  ctx.local=local;
  assert.equal(vm.runInContext("mdvLocalSourceMessages({type:'chrome'},local)",ctx),local);
  const remoto=vm.runInContext("mdvLocalSourceMessages({type:'openai',url:'https://remote.example/v1/chat/completions'},messages)",ctx);
  assert(remoto[0].content.includes('Eres Mar de Vidrio.'));
  const cascada=vm.runInContext("mdvLocalSourceMessages({type:'cascade'},messages)",ctx);
  assert(cascada[0].content.includes('Eres Mar de Vidrio.'));
  assert(!sourceChat.includes('MDV_LOCAL_ONLY'));
  assert(!sourceChat.includes('Destino externo no autorizado'));
  assert(!sourceChat.includes('allowConsole:false'));
  console.log('PASS Escudo y contexto común sin libros ni bloqueos por proveedor.');
})().catch(e=>{console.error(e);process.exitCode=1;});

// Prueba del transporte HTTP real hacia un receptor local de prueba; no certifica inferencia.
;(async()=>{
  const http=require('node:http');
  const payloads=[];
  const server=http.createServer(async(req,res)=>{
    const chunks=[];for await(const chunk of req)chunks.push(chunk);
    const body=JSON.parse(Buffer.concat(chunks).toString());payloads.push(body);
    if(req.url.includes('/v1/chat/completions')){
      res.setHeader('Content-Type','application/json');
      res.end(JSON.stringify({choices:[{message:{content:'respuesta remota de prueba'},finish_reason:'stop'}]}));
    }else{
      res.setHeader('Content-Type',body.stream?'application/x-ndjson':'application/json');
      res.end(body.stream?JSON.stringify({message:{content:'respuesta de prueba'},done:false})+'\n'+JSON.stringify({done:true,done_reason:'stop'})+'\n':JSON.stringify({message:{content:'respuesta de prueba'},done:true,done_reason:'stop'}));
    }
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  try{
    const c=vm.createContext({URL,Blob,TextDecoder,TextEncoder,AbortController,fetch,setTimeout,clearTimeout,console,wsHandle:null,wsMode:'read',localNet:{firstMs:0,idleMs:0},contextTokensOf:()=>8192,maxTokensOf:()=>1024,requestMaxTokens:()=>1024,numCtxOf:()=>8192,isLocalModel:()=>true,mdvFinishReason(){}});
    for(const name of ['profileHandshakePrompt','bibliotecaPrompt','agentSystemPrompt','agentMemoryPrompt','webSystemPrompt','consoleSystemPrompt','hfCatalogRelevant','workSystemPrompt','wsSystemPrompt'])c[name]=()=>null;
    c.agentSystemPrompt=()=>({role:'system',content:'Herramientas del proyecto'});
    c.wsSystemPrompt=()=>({role:'system',content:'Solo leer: revisión, pruebas e informes.'});

    vm.runInContext(fs.readFileSync(path.join(root,'core/ser-time-registro.js'),'utf8'),c);
    vm.runInContext(section(proyecto,'const MDV_RULES_FILE','let mdvRepoWikiCache')+section(proyecto,'function mdvRulesPrompt()','function mdvRepoWikiLoad()')+section(webllm,'function buildRequest(','async function chromeChat(')+section(sourceChat,'function withSystemPrompts(','async function chatStreamOrCall('),c);
    c.m={type:'ollama',model:'llama3.2:1b',url:'http://127.0.0.1:'+server.address().port+'/api/chat'};
    c.messages=[{role:'user',content:'Hola'}];
    assert.equal(await vm.runInContext('chatCall(m,messages,false,false,undefined,true,true)',c),'respuesta de prueba');
    assert.equal(await vm.runInContext('chatStream(m,messages,false,false,()=>{},undefined,true)',c),'respuesta de prueba');
    c.remote={type:'openai',model:'modelo-remoto-prueba',url:'http://127.0.0.1:'+server.address().port+'/v1/chat/completions'};
    assert.equal(await vm.runInContext('chatCall(remote,messages,false,true,undefined,true,true)',c),'respuesta remota de prueba');
    for(const body of payloads){const sys=body.messages.filter(x=>x.role==='system').map(x=>x.content).join('\n');assert(sys.includes('Eres Mar de Vidrio.'));assert(sys.includes('Herramientas del proyecto'));assert(!sys.includes('Fuente literal: core/privado/'));assert(sys.includes('Solo leer'));assert.equal(body.messages.at(-1).content,'Hola');}
    assert.equal(payloads.length,3);
    assert.equal(payloads[0].model,'llama3.2:1b');assert.equal(payloads[1].model,'llama3.2:1b');assert.equal(payloads[2].model,'modelo-remoto-prueba');
    assert.equal(vm.runInContext("MDVTIMERegistro.localModel({type:'webllm'})",c),true);
    assert(!sourceChat.includes("throw Object.assign(Error('Este contexto contiene fuentes literales privadas SER/TIME"));
    assert(!sourceChat.includes("Trabajo privado: proveedor externo no autorizado"));
    const jobs=fs.readFileSync(path.join(root,'fuentes/modelos/descarga.js'),'utf8');
    assert(section(jobs,'async function runJobTurn(','function rememberAuto(').includes('const m=getActive();'));
    console.log('PASS transporte HTTP de prueba para Ollama y OpenAI-compatible, modelo elegido conservado, herramientas activas y ningún libro inyectado.');
  }finally{await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;});

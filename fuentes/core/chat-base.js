


/* Código del chat */
function copyCode(btn){
  navigator.clipboard.writeText(btn.closest('.code-block').querySelector('pre').innerText);
  toast('Código copiado');
}
function downloadCode(btn){
  const pre = btn.closest('.code-block').querySelector('pre');
  const lang = btn.closest('.code-block').querySelector('.code-lang').textContent.toUpperCase();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([pre.innerText], {type:'text/plain'}));
  a.download = lang.includes('BASH') ? 'codigo.sh' : 'codigo.js';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Archivo descargado');
}
function guessLangByContent(c){
  const s = String(c || '');
  if(/^\s*(<!doctype|<html)/i.test(s)) return 'html';
  if(/^\s*#!\s*\/(usr\/)?bin\/(ba)?sh/i.test(s)) return 'bash';
  if(/^\s*(SELECT|CREATE|INSERT|UPDATE|DELETE)\b/i.test(s) && /\bFROM\b|\bTABLE\b|\bINTO\b/i.test(s)) return 'sql';
  if(/^\s*(def |class |import |from \w+ import|print\()/m.test(s)) return 'python';
  if(/^\s*[.#]?[\w-]+\s*\{[^}]*:[^}]*\}/m.test(s) && !/function|=>|const /.test(s)) return 'css';
  if(/^\s*[{[]/.test(s) && /":/.test(s)) return 'json';
  return 'js';
}
function runCode(btn){
  const block = btn.closest('.code-block');
  const pre = block.querySelector('pre');
  const code = pre.innerText;
  const tag = (block.querySelector('.code-lang').textContent || '').trim().toLowerCase();
  const map = {'python-pc':'python-pc', bash:'bash', sh:'bash', shell:'bash', zsh:'bash', javascript:'js', js:'js', node:'js',
    typescript:'ts', ts:'ts', python:'python', python3:'python', py:'python', sql:'sql', sqlite:'sql',
    html:'html', css:'css', json:'json', markdown:'markdown', md:'markdown', regex:'regex'};
  const lang = map[tag] || guessLangByContent(code);
  syncActive();
  let i = tabs.findIndex(t => t.name === 'codigo_del_chat');
  if(i < 0){ tabs.push({name:'codigo_del_chat', lang:lang, content:code}); i = tabs.length - 1; }
  else { tabs[i].lang = lang; tabs[i].content = code; }
  activeTab = i; renderTabs(); ideCode.value = code;
  toggleIDE(true);
  toast('Consola: ' + langLabel(lang) + ' · ejecutando…');
  runInConsole(code, lang, 'codigo_del_chat');
}
function lastCode(){
  const b=[...document.querySelectorAll('#chatMessages .code-block')].pop();
  return b ? b.querySelector('pre').innerText : null;
}
function copyLastCode(){
  const c=lastCode();
  if(!c){ toast('No hay código'); return; }
  navigator.clipboard.writeText(c);
  toast('Último código copiado');
}
function downloadLastCode(){
  const c=lastCode();
  if(!c){ toast('No hay código'); return; }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([c],{type:'text/plain'}));
  a.download='ultimo_codigo.txt';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Último código descargado');
}

/* ========== MOTORES Y MODELOS ========== */
const LOCAL_ENGINES = [
  {id:'ollama',    name:'Ollama',      base:'http://localhost:11434', type:'ollama', hint:'Corre en tu PC. Muestra los modelos que ya tienes descargados.',
   diag:['Ollama no está activo → <code>ollama serve</code>',
         'CORS bloqueado → <code>OLLAMA_ORIGINS=* ollama serve</code>',
         'Ollama en otro equipo o contenedor → allí <code>OLLAMA_HOST=0.0.0.0 ollama serve</code>',
         'Abierta como archivo (file://) → sírvela con <code>python3 -m http.server 8000</code>']},
  {id:'lmstudio',  name:'LM Studio',   base:'http://localhost:1234',  type:'openai', hint:'LM Studio → Developer → Start Server (puerto 1234).',
   diag:['El servidor local de LM Studio no está arrancado',
         'LM Studio → Developer → Start Server (puerto 1234)']},
  {id:'jan',       name:'Jan',         base:'http://localhost:1337',  type:'openai', hint:'Jan → Settings → Local API Server → Start (puerto 1337).'},
  {id:'llamacpp',  name:'llama.cpp',   base:'http://localhost:8080',  type:'openai', hint:'Arranca llama-server apuntando al puerto 8080.'},
  {id:'vllm',      name:'vLLM',        base:'http://localhost:8000',  type:'openai', hint:'vLLM sirve su API compatible en el puerto 8000.'},
  {id:'koboldcpp', name:'KoboldCpp',   base:'http://localhost:5001',  type:'openai', hint:'KoboldCpp con la API abierta (puerto 5001).'},
  {id:'webllm', name:'Navegador WebGPU', base:'', type:'webllm',
   hint:'Experimental: la IA corre DENTRO de la pestaña (WebLLM + WebGPU), sin Ollama ni servidores. Necesita Chrome/Edge reciente con WebGPU; la primera carga descarga cientos de MB y luego queda en caché.',
   diag:['Sin WebGPU en este navegador o equipo → prueba Chrome/Edge actualizados',
         'PC sin GPU compatible → usa los motores locales de siempre (Ollama)',
         'Primera carga lenta → el modelo se descarga una vez y queda en caché']},
];
const modelosWorkersAI=['@cf/meta/llama-3.1-8b-instruct','@cf/qwen/qwen2.5-coder-32b-instruct','@cf/qwen/qwen3-30b-a3b-fp8','@cf/qwen/qwen3.8-27b','@cf/mistralai/mistral-small-3.1-24b-instruct','@cf/mistral/mistral-7b-instruct-v0.1'];
const CLOUD_DEFAULTS = [
  {id:'cloudflare',group:'online',engine:'cloudflare',name:'Cloudflare Workers AI',type:'openai',model:modelosWorkersAI[0],url:'https://api.cloudflare.com',key:'',keyUrl:'https://dash.cloudflare.com/profile/api-tokens',hint:'Cuota diaria compartida. Introduce el ID de cuenta y un token con acceso a Workers AI.'},
  {id:'minimax', group:'online', engine:'minimax', name:'MiniMax', type:'openai',
   url:'https://api.minimax.io/v1/chat/completions', model:'MiniMax-M3.1-Flash', key:'', maxTokens:32768,
   keyUrl:'https://platform.minimax.io',
   hint:'Modelos M3.1 Flash y M3: 1M de contexto, multimodal y razonamiento. Con una clave, la casa trabaja con una mente de verdad: lee tus adjuntos, usa la consola de Python y te ayuda a depurar tu codigo.'},
  /* ===== GRATIS SIN CLAVE (verificados desde este equipo) ===== */
  {id:'kilo', group:'free', engine:'kilo', name:'Kilo (gratis)', url:'https://ai-gateway.kilo.ai/api/v1/chat/completions', model:'nvidia/nemotron-3-ultra-550b-a55b:free', key:'', type:'openai',
   hint:'Gratis y sin clave. Gateway con modelos :free de NVIDIA, Cohere, Liquid y más.'},
  {id:'ovh', group:'free', engine:'ovh', name:'OVHcloud', url:'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', model:'gemma-4-26b-a4b', key:'', type:'openai',
   hint:'Gratis y sin clave. Catálogo libre: Gemma, Qwen, Nemotron y DeepSeek.'},
  /* DeepSeek gratis y sin clave, por OVHcloud (el DeepSeek oficial pide clave de pago). Entra en «Automático · gratis». */
  {id:'ovhdeepseek', group:'free', engine:'ovhdeepseek', name:'DeepSeek (OVHcloud, gratis)', url:'https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/chat/completions', model:'DeepSeek-R1-Distill-Llama-70B', key:'', type:'openai',
   hint:'Gratis y sin clave, por OVHcloud. Si OVH cambia el nombre del modelo, la cascada gratis pasa sola al siguiente.'},
  {id:'pollinations', group:'online', engine:'pollinations', name:'Pollinations', url:'https://gen.pollinations.ai/v1/chat/completions', model:'openai/gpt-5.4-nano', key:'', type:'openai',
   keyUrl:'https://enter.pollinations.ai', hint:'Catálogo nuevo. La generación requiere una clave y presupuesto disponible.'},
  {id:'pollinationsfree', group:'free', engine:'pollinationsfree', name:'Pollinations (sin clave)', url:'https://text.pollinations.ai/openai', model:'openai', key:'', type:'openai',
   hint:'Gratis y sin clave. Límite anónimo: 1 respuesta cada 45 s por IP.'},
  {id:'llm7', group:'online', engine:'llm7', name:'LLM7.io', url:'https://api.llm7.io/v1/chat/completions', model:'gpt-oss:20b', key:'', type:'openai',
   hint:'Cuota gratuita con token. Consulta las condiciones de tu cuenta.'},
  {id:'aihorde', group:'free', engine:'aihorde', name:'AI Horde (anónimo)', url:'https://oai.aihorde.net/v1/chat/completions', model:'koboldcpp/Qwen3-0.6B', key:'0000000000', type:'openai',
   hint:'Clave pública 0000000000. Cola con prioridad baja: a veces tarda en arrancar.'},

  /* ===== CLAVE GRATIS FÁCIL ===== */
  {id:'nanogpt',group:'online',engine:'nanogpt',name:'NanoGPT',url:'https://api.nano-gpt.com/api/v1/chat/completions',model:'',key:'',type:'openai',keyUrl:'https://nano-gpt.com/api',
   hint:'Catálogo de texto con precios publicados. Actualiza y selecciona un modelo.'},
  {id:'groq', group:'online', engine:'groq', name:'Groq', url:'https://api.groq.com/openai/v1/chat/completions', model:'openai/gpt-oss-120b', key:'', type:'openai', keyUrl:'https://console.groq.com/keys',
   hint:'Muy rápido. Crea clave gratis en console.groq.com'},
  {id:'qwen', group:'online', engine:'qwen', name:'Qwen (Alibaba)', url:'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', model:'qwen-plus', key:'', type:'openai', keyUrl:'https://bailian.console.aliyun.com/', hint:'Qwen en la nube (DashScope / Model Studio). Clave en bailian.console.aliyun.com. Modelos: qwen-plus, qwen-max, qwen-turbo. Fuera de China cambia la URL a dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions.'},
  {id:'qwentoken', group:'online', engine:'qwentoken', name:'Qwen · Token Plan', url:'https://token-plan.cn-beijing.maas.aliyuncs.com/v1/chat/completions', model:'qwen-plus', key:'', type:'openai', keyUrl:'https://bailian.console.aliyun.com/', hint:'Plan de Tokens: usa la clave EXCLUSIVA del plan (sk-sp-…) y esta URL propia; se copian en «Mis suscripciones». La clave general de Bailian NO descuenta cuota del plan.'},
  {id:'openai', group:'online', engine:'openai', name:'OpenAI (GPT)', url:'https://api.openai.com/v1/chat/completions', model:'gpt-4o-mini', key:'', type:'openai', keyUrl:'https://platform.openai.com/api-keys', hint:'GPT con tu clave de la API de OpenAI (sk-…). Pulsa actualizar para ver y elegir los modelos de tu cuenta.'},
  {id:'anthropic', group:'online', engine:'anthropic', name:'Claude (Anthropic)', url:'https://api.anthropic.com/v1/messages', model:'claude-sonnet-5-5', key:'', type:'anthropic', keyUrl:'https://console.anthropic.com/settings/keys', hint:'Claude con tu clave de la API de Anthropic (sk-ant-…). Ojo: la suscripción de claude.ai no da clave de API; la API se paga aparte en console.anthropic.com.'},
  {id:'openrouter', group:'online', engine:'openrouter', name:'OpenRouter', url:'https://openrouter.ai/api/v1/chat/completions', model:'openrouter/free', key:'', type:'openai', keyUrl:'https://openrouter.ai/keys',
   hint:'Muchos modelos :free. Una sola clave para todos.'},
  {id:'gemini', group:'online', engine:'gemini', name:'Google Gemini', url:'https://generativelanguage.googleapis.com/v1beta/models', model:'gemini-3.8-flash', key:'', type:'gemini', keyUrl:'https://aistudio.google.com/apikey',
   hint:'Clave gratis en aistudio.google.com/apikey'},
  {id:'mistral', group:'online', engine:'mistral', name:'Mistral', url:'https://api.mistral.ai/v1/chat/completions', model:'mistral-small-latest', key:'', type:'openai', keyUrl:'https://console.mistral.ai',
   hint:'Capa free disponible. console.mistral.ai'},
  {id:'mistral-code', group:'online', engine:'mistral-code', name:'Codestral (Mistral · código)', url:'https://api.mistral.ai/v1/chat/completions', model:'codestral-latest', key:'', type:'openai', keyUrl:'https://console.mistral.ai',
   hint:'Especialista en programación de Mistral. Misma clave y capa free que Mistral.'},
  {id:'deepseek', group:'online', engine:'deepseek', name:'DeepSeek', url:'https://api.deepseek.com/v1/chat/completions', model:'deepseek-chat', key:'', type:'openai', keyUrl:'https://platform.deepseek.com/api_keys',
   hint:'Clave en platform.deepseek.com. Modelos deepseek-chat y deepseek-reasoner.'},
  {id:'cerebras', group:'online', engine:'cerebras', name:'Cerebras', url:'https://api.cerebras.ai/v1/chat/completions', model:'gpt-oss-120b', key:'', type:'openai', keyUrl:'https://cloud.cerebras.ai',
   hint:'Rápido. Capa gratis en cloud.cerebras.ai'},
  {id:'cohere', group:'online', engine:'cohere', name:'Cohere', url:'https://api.cohere.com/compatibility/v1/chat/completions', model:'command-a-03-2025', key:'', type:'openai', keyUrl:'https://dashboard.cohere.com/api-keys',
   hint:'Compatibilidad OpenAI. Clave en dashboard.cohere.com'},
  {id:'sambanova', group:'online', engine:'sambanova', name:'SambaNova', url:'https://api.sambanova.ai/v1/chat/completions', model:'Meta-Llama-3.3-70B-Instruct', key:'', type:'openai', keyUrl:'https://cloud.sambanova.ai/apis',
   hint:'Capa gratuita con clave. cloud.sambanova.ai'},
  {id:'together', group:'online', engine:'together', name:'Together', url:'https://api.together.xyz/v1/chat/completions', model:'openai/gpt-oss-120b', key:'', type:'openai', keyUrl:'https://api.together.xyz/settings/api-keys',
   hint:'Clave en api.together.xyz. Modelos gpt-oss y Qwen.'},
  {id:'nvidia', group:'online', engine:'nvidia', name:'NVIDIA NIM', url:'https://integrate.api.nvidia.com/v1/chat/completions', model:'openai/gpt-oss-20b', key:'', type:'openai', keyUrl:'https://build.nvidia.com',
   hint:'Clave gratuita en build.nvidia.com'},
  {id:'fireworks', group:'online', engine:'fireworks', name:'Fireworks', url:'https://api.fireworks.ai/inference/v1/chat/completions', model:'accounts/fireworks/models/gpt-oss-120b', key:'', type:'openai', keyUrl:'https://fireworks.ai/account/api-keys',
   hint:'Clave en fireworks.ai. Modelos gpt-oss, Qwen, GLM.'},
  {id:'deepinfra', group:'online', engine:'deepinfra', name:'DeepInfra', url:'https://api.deepinfra.com/v1/openai/chat/completions', model:'meta-llama/Meta-Llama-3.1-8B-Instruct', key:'', type:'openai', keyUrl:'https://deepinfra.com/dash/api_keys',
   hint:'Clave en deepinfra.com. Llama, gpt-oss, Qwen.'},
  {id:'hyperbolic', group:'online', engine:'hyperbolic', name:'Hyperbolic', url:'https://api.hyperbolic.xyz/v1/chat/completions', model:'meta-llama/Llama-3.3-70B-Instruct', key:'', type:'openai', keyUrl:'https://app.hyperbolic.xyz/settings',
   hint:'Clave en app.hyperbolic.xyz'},
  {id:'huggingface', group:'online', engine:'huggingface', name:'HuggingFace', url:'https://router.huggingface.co/v1/chat/completions', model:'meta-llama/Llama-3.1-8B-Instruct', key:'', type:'openai', keyUrl:'https://huggingface.co/settings/tokens',
   hint:'Token en huggingface.co/settings/tokens'},
];

let models = [], activeId = '';
let openEngineId = 'ollama', modalEngine = 'ollama', modalModel = '';
const localScan = {};
localScan['webllm'] = {status:'idle', models:[]}; /* se comprueba solo al pulsar «Probar» */
const geminiScan = {};
let nanoTodos=false;
function nanoPrecio(p){
 const valido=v=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v))&&Number(v)>=0;
 if(!p||!valido(p.prompt)||!valido(p.completion))return {cero:false,texto:'Tarifa sin confirmar'};
 const cero=Number(p.prompt)===0&&Number(p.completion)===0;
 return {cero,texto:cero?'Entrada y salida a 0 USD':'Entrada '+p.prompt+' / salida '+p.completion+' USD por millón'};
}
const catalogosRemotos={
  nanogpt:['https://api.nano-gpt.com/api/v1/models?detailed=true','Tarifas de texto según catálogo',true],
  ovh:['https://oai.endpoints.kepler.ai.cloud.ovh.net/v1/models','Acceso anónimo sujeto a cuota'],
  pollinations:['https://gen.pollinations.ai/text/models','Catálogo público · generación con clave y presupuesto'],
  huggingface:['https://router.huggingface.co/v1/models','Créditos de inferencia según cuenta'],
  openrouter:['https://openrouter.ai/api/v1/models','Variantes gratuitas con clave · sujetas a cuota'],
  groq:['https://api.groq.com/openai/v1/models','Acceso y cuota según cuenta',true],
  mistral:['https://api.mistral.ai/v1/models','Acceso y cuota según cuenta',true],
  'mistral-code':['https://api.mistral.ai/v1/models','Catálogo de Mistral · misma clave',true],
  kilo:['https://ai-gateway.kilo.ai/api/v1/models','Variantes gratuitas publicadas por Kilo'],
  minimax:['https://api.minimax.io/v1/models','Tus modelos MiniMax · contexto de 1M · razonamiento'],
  aihorde:['https://aihorde.net/api/v2/status/models?type=text','Trabajadores disponibles · cola comunitaria'],
  openai:['https://api.openai.com/v1/models','Modelos de tu cuenta de OpenAI',true],
  anthropic:['https://api.anthropic.com/v1/models','Modelos de tu cuenta de Anthropic',true]
};
const listasRemotas=new Map();
function idsCatalogo(id,json){
  const rows=Array.isArray(json)?json:json.data;
  if(!Array.isArray(rows))throw Error('Formato de catálogo desconocido');
  const ids=new Set();
  for(const m of rows){
    const k=m.id||m.name;
    if(typeof k!=='string'||!k||k.length>240)continue;
    if(m.capabilities?.completion_chat===false||/whisper|orpheus|guardrails|moderation|embedding|rerank/i.test(k))continue;
    if(m.architecture?.output_modalities&&!m.architecture.output_modalities.includes('text'))continue;
    if((id==='openrouter'||id==='kilo')&&!(k==='openrouter/free'||k.endsWith(':free')||id==='kilo'&&String(m.pricing?.prompt)==='0'&&String(m.pricing?.completion)==='0'))continue;
    if(id==='openai'&&(!/^(gpt|o\d|chatgpt)/i.test(k)||/realtime|audio|transcribe|tts|image|search|instruct/i.test(k)))continue;
    if(id==='pollinations'&&Array.isArray(m.supported_endpoints)&&!m.supported_endpoints.some(r=>typeof r==='string'&&r.includes('chat/completions')))continue;
    ids.add(k);
  }
  return [...ids].sort((a,b)=>a.localeCompare(b));
}
async function actualizarCatalogoChat(id){
  const m=models.find(x=>x.id===id);
  /* MiniMax tiene dos plataformas (internacional y china) con claves distintas: el
     catalogo se consulta en el mismo servidor que el chat. */
  const spec=(id==='minimax'&&m)
    ? [String(providerRequestUrl(m)||'https://api.minimax.io/v1/chat/completions').replace(/\/chat\/completions$/,'/models'), catalogosRemotos[id][1], true]
    : catalogosRemotos[id];
  if(!spec||!m||webMode==='off'){toast('Activa internet para consultar el catálogo');return}
  if(spec[2]&&!m.key){toast('Introduce tu clave para consultar los modelos de tu cuenta');return}
  if(spec[2]&&new URL(m.url).origin!==new URL(spec[0]).origin){toast('La URL configurada corresponde a otro servidor');return}
  const previo=listasRemotas.get(id)||{};
  if(previo.busy)return;
  const estado={...previo,busy:true,error:'',ts:Date.now()};listasRemotas.set(id,estado);
  try{
    const mismatch = id === 'minimax' && keyProviderMismatch(m);
    if(mismatch) throw new Error(mismatch);
    const res=await fetch(spec[0],{headers:id==='anthropic'?{'x-api-key':m.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}:spec[2]?{Authorization:'Bearer '+m.key}:{},redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!res.ok)throw Error('HTTP '+res.status);
    const json=await res.json();estado.ids=idsCatalogo(id,json);
    if(id==='nanogpt'){estado.precios=new Map(json.data.filter(m=>m.available!==false&&m.status!=='paused').map(m=>[m.id,nanoPrecio(m.pricing)]));estado.ids=estado.ids.filter(k=>estado.precios.has(k))}
  }catch(e){estado.error=e.message}
  finally{estado.busy=false;if(openEngineId===id)renderEngineDetail()}
}
function selectorCatalogoChat(m,q){
  const id=m.id,estado=listasRemotas.get(id);
  if(webMode==='auto'&&(!catalogosRemotos[id][2]||m.key)&&(!estado||Date.now()-estado.ts>600000)&&!estado?.busy)actualizarCatalogoChat(id);
  const elegido=modalEngine===id&&modalModel?modalModel:m.model;
  if(id==='nanogpt'){
    const ids=(estado?.ids||[]).filter(k=>(nanoTodos||estado.precios?.get(k)?.cero)&&(!q||k.toLowerCase().includes(q)));
    const nota=estado?.error?'Consulta fallida · '+estado.error:estado?.busy?'Consultando…':!estado?.ids?'Introduce tu clave y actualiza el catálogo.':ids.length?ids.length+' modelos visibles.':'Ningún modelo coincide con el filtro y la búsqueda.';
    return '<label><input type="checkbox" '+(nanoTodos?'checked':'')+' onchange="nanoTodos=this.checked;renderEngineDetail()"> Mostrar también tarifas de pago o desconocidas</label><select aria-label="Modelos NanoGPT" data-motor="nanogpt" onchange="if(this.value)pickModel(this.dataset.motor,this.value)"><option value="">Selecciona un modelo</option>'+ids.map(k=>'<option value="'+escA(k)+'" '+(elegido===k?'selected':'')+'>'+esc(k+' · '+estado.precios.get(k).texto)+'</option>').join('')+'</select><button class="mini-btn" data-motor="nanogpt" onclick="actualizarCatalogoChat(this.dataset.motor)">Actualizar modelos</button> <small>'+esc(nota)+'</small>';
  }
  const opciones=[...new Set([elegido,...(estado?.ids||(id==='openrouter'?['openrouter/free','qwen/qwen3-coder:free','openai/gpt-oss-120b:free']:id==='kilo'?['minimax/minimax-m2.1:free', 'z-ai/glm-5:free', 'cohere/north-mini-code:free', 'poolside/laguna-s-2.1:free', 'poolside/laguna-xs-2.1:free', 'liquid/lfm-2.5-2.6b:free', 'dots-studio/dots-3-note-preview:free', 'nvidia/nemotron-3.5-lightning:free', 'nvidia/nemotron-3.5-super-vl:free']:[]))])].filter(k=>k&&(k===elegido||!q||k.toLowerCase().includes(q)));
  return '<div class="field"><label>Modelos de chat · '+esc(catalogosRemotos[id][1])+'</label><select onchange="pickModel(this.dataset.motor,this.value)" data-motor="'+escA(id)+'">'+opciones.map(k=>'<option value="'+escA(k)+'"'+(k===elegido?' selected':'')+'>'+esc(k)+'</option>').join('')+'</select></div><button class="mini-btn" data-motor="'+escA(id)+'" onclick="actualizarCatalogoChat(this.dataset.motor)">Actualizar modelos</button> <small>'+esc(estado?.error?'Consulta fallida · '+estado.error:estado?.busy?'Consultando…':estado?.ids?estado.ids.length+' modelos · '+new Date(estado.ts).toLocaleTimeString():'Modelo configurado · catálogo por consultar')+'</small>';
}

const GEMINI_TTL = 600000;
const GEMINI_PREF = ['gemini-3.8-flash','gemini-3.6-flash','gemini-3.5-flash-lite','gemini-3.1-flash-lite'];
/* Una sola consulta de modelos a la vez por proveedor: quien llega mientras otra está en marcha
   ESPERA a que termine (antes se iba sin lista y el reintento tras un 404 fallaba). */
const geminiScanEnCurso = {};
function fetchGeminiModels(m, force){
  const id = m.engine || m.id;
  const cur = geminiScan[id];
  if(!m.key){ geminiScan[id] = {status:'nokey', models:[], ts:Date.now()}; refreshModelUI(); return Promise.resolve(); }
  if(cur && cur.status==='busy' && geminiScanEnCurso[id]) return geminiScanEnCurso[id];
  if(!force && cur && cur.status==='ok' && (Date.now()-cur.ts) < GEMINI_TTL) return Promise.resolve();
  geminiScan[id] = {status:'busy', models:(cur && cur.models)||[], ts:Date.now()};
  refreshModelUI();
  const prom = mdvGeminiListar(m, id).finally(() => { if(geminiScanEnCurso[id] === prom) delete geminiScanEnCurso[id]; });
  geminiScanEnCurso[id] = prom;
  return prom;
}
async function mdvGeminiListar(m, id){
  try{
    const mismatch = keyProviderMismatch(m);
    if(mismatch) throw new Error(mismatch);
    const base = String(providerRequestUrl(m)||'').replace(/\/+$/,'');
    const out = []; let token = ''; const paginasVistas=new Set();
    do{
      const url = base + (token ? (base.includes('?')?'&':'?') + 'pageToken=' + encodeURIComponent(token) : '');
      const res = await fetch(url, {headers:{'x-goog-api-key': m.key}});
      if(!res.ok) throw new Error('HTTP ' + res.status);
      const j = await res.json();
      for(const mm of (j.models||[])){
        if((mm.supportedGenerationMethods||[]).includes('generateContent')){
          out.push({id:String(mm.name||'').replace(/^models\//,''), name:mm.displayName||''});
        }
      }
      token = j.nextPageToken || ''; if(token&&paginasVistas.has(token))throw Error('Paginación repetida');paginasVistas.add(token);
    }while(token);
    geminiScan[id] = {status:'ok', models:out, ts:Date.now()};
    m._st = 'ok';
    if(out.length){
      const ids = out.map(o=>o.id);
      if(!ids.includes(m.model)){
        const pref = GEMINI_PREF.find(p=>ids.includes(p));
        m.model = pref || out[0].id;
        saveModels();
      }
    }
  }catch(e){
    geminiScan[id] = {status:'off', models:[], error:String(e.message||e), ts:Date.now()};
    m._st = 'fail';
  }
  refreshModelUI();
}
let voiceRec = null, voiceOn = false;
function toggleVoice(){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.getElementById('micBtn');
  if(!SR){ toast('Tu navegador no ofrece dictado por voz; usa Chrome o Edge.'); return; }
  if(voiceOn){ stopVoice(); return; }
  const rec = new SR();
  rec.lang = 'es-ES'; rec.continuous = true; rec.interimResults = true;
  let finalTxt = '';
  const base = chatInput.value ? chatInput.value.replace(/\s+$/,'') + ' ' : '';
  rec.onresult = e => {
    let interim = '';
    for(let i=e.resultIndex;i<e.results.length;i++){
      const r = e.results[i];
      if(r.isFinal) finalTxt += r[0].transcript + ' ';
      else interim += r[0].transcript;
    }
    chatInput.value = (base + finalTxt + interim).replace(/\s+/g,' ').trim();
    chatInput.dispatchEvent(new Event('input'));
  };
  rec.onerror = e => { toast('Dictado: ' + (e.error || 'error')); stopVoice(); };
  rec.onend = () => { if(voiceOn) stopVoice(); };
  voiceRec = rec; voiceOn = true;
  if(btn) btn.classList.add('rec');
  try{ rec.start(); toast('Dictando… pulsa el micro para parar'); }
  catch(_){ stopVoice(); }
}
function stopVoice(){
  voiceOn = false;
  if(voiceRec){ try{ voiceRec.stop(); }catch(_){} voiceRec = null; }
  const btn = document.getElementById('micBtn'); if(btn) btn.classList.remove('rec');
  chatInput.dispatchEvent(new Event('input'));
}
let scanPromise = null;
const AUTO_ENTRY = {
  id:'autofree', group:'free', engine:'autofree', name:'Automático · gratis',
  url:'', model:'', key:'', type:'cascade',
  hint:'Prueba Pollinations, LLM7, OVHcloud, DeepSeek (OVHcloud), AI Horde y Kilo en orden y usa el primero que responda. Sin clave.'
};
const FREE_ORDER = ['pollinationsfree','llm7','ovh','ovhdeepseek','aihorde','kilo'];

function seedModels(){
  models = [];
  for(const d of CLOUD_DEFAULTS) models.push(JSON.parse(JSON.stringify(d)));
  models.push(JSON.parse(JSON.stringify(AUTO_ENTRY)));
}
function loadModels(){
  try{ models = JSON.parse(localStorage.getItem('mdv_models_v5')) || []; }catch(_){ models = []; }
  if(!Array.isArray(models)) models = [];
  models = models.filter(m => m && typeof m==='object' && m.id);

  models.forEach(m => { if(!m.engine) m.engine = m.id; });
  for(const d of CLOUD_DEFAULTS){
    if(!models.some(m => m.id===d.id)) models.push(JSON.parse(JSON.stringify(d)));
  }
  const kilo=models.find(m=>m.id==='kilo');
  if(kilo?.url==='https://api.kilo.ai/api/gateway/chat/completions') kilo.url='https://ai-gateway.kilo.ai/api/v1/chat/completions';
  const llm7=models.find(m=>m.id==='llm7');
  if(llm7){llm7.group='online';if(llm7.key==='unused')llm7.key=''}
  const pol=models.find(m=>m.id==='pollinations');
  if(pol && pol.url==='https://text.pollinations.ai/openai'){
    const actual=CLOUD_DEFAULTS.find(m=>m.id==='pollinations');
    Object.assign(pol,{url:actual.url,group:actual.group,keyUrl:actual.keyUrl});
    if(pol.model==='openai-fast')pol.model=actual.model;
  }
  if(!models.some(m => m.type==='cascade')) models.push(JSON.parse(JSON.stringify(AUTO_ENTRY)));
  models.forEach(m => { if(m.type==='cascade'){ m.engine='autofree'; m.group='free'; m.name=AUTO_ENTRY.name; m.hint=AUTO_ENTRY.hint; } });
  for(const d of CLOUD_DEFAULTS){
    const m = models.find(x=>x.id===d.id);
    if(m && !m.model) m.model = d.model;
  }
  models.forEach(m => { if(m.id==='aihorde' && (!m.model || /gemma-3-4b/.test(m.model))) m.model='koboldcpp/Qwen3-0.6B'; });
  models.forEach(m => { if(m.id==='llm7' && (!m.model || /^(default|gpt-4o-mini)/.test(m.model))) m.model='gpt-oss:20b'; });
  models.forEach(m => { if(m.id==='ovh' && (!m.model || m.model==='Qwen3.5-9B')) m.model='gemma-4-26b-a4b'; });
  activeId = localStorage.getItem('mdv_active_v5') || '';
}
function saveModels(){
  localStorage.setItem('mdv_models_v5', JSON.stringify(models));
  if(activeId) localStorage.setItem('mdv_active_v5', activeId);
  else localStorage.removeItem('mdv_active_v5');
}
function getActive(){
  const m = models.find(x=>x.id===activeId);
  return (m && (m.url || m.type==='chrome' || m.type==='cascade')) ? m : null;
}
/* Activar un motor desde código (para IAs externas).
   mdvActivarMotor('autofree') o mdvActivarMotor('pollinationsfree').
   Devuelve {ok,id,name} o {ok:false,error}. */
function mdvActivarMotor(id){
  if(!id) return {ok:false,error:'Pasa el id del motor (p.ej. "autofree")'};
  loadModels();
  const m = models.find(x=>x.id===id);
  if(!m) return {ok:false,error:'Motor "'+id+'" no encontrado. Disponibles: '+models.map(x=>x.id).join(', ')};
  activeId = id; saveModels(); if(typeof updateChip==='function') try{updateChip();}catch(_){}
  return {ok:true,id:m.id,name:m.name};
}
/* Listar motores disponibles (para IAs externas). */
function mdvListarMotores(){
  loadModels();
  return models.map(m=>({id:m.id,name:m.name,group:m.group,model:m.model,tieneKey:!!m.key,activo:m.id===activeId}));
}
/* Auto-activar al arrancar: si no hay motor y hay modelos gratis, elegir "autofree" (cascada gratis) */
function mdvAutoActivar(){
  if(getActive()) return; // ya hay uno
  loadModels();
  if(models.some(m=>m.id==='autofree')){ activeId='autofree'; saveModels(); }
}
function dotFor(m){ return m._st==='ok' ? 'ok' : m._st==='warn' ? 'warn' : m._st==='fail' ? 'fail' : ''; }
function fmtSize(b){ if(!b) return ''; const g=b/1e9; return g>=1 ? g.toFixed(1)+' GB' : Math.round(b/1e6)+' MB'; }

/* Catálogo de motores para la ventana */
function mdvQwenLocales(){
  return models.filter(m=>m.group==='local' && m.type==='openai' && /qwen/i.test(m.model||'') && m._st!=='fail');
}
function engineCatalog(){
  const list = LOCAL_ENGINES.map(e=>({...e, group:'local'}));
  list.push({id:'qwen-local',name:'Qwen · local',group:'local',type:'openai',hint:'Modelos Qwen de llama.cpp y motores locales compatibles.'});
  list.push({id:'chromeai', name:'Chrome IA', group:'local', type:'chrome', hint:'Gemini Nano dentro de Chrome. No necesita servidor.'});
  const seen = new Set(list.map(e=>e.id));
  for(const m of models){
    if(m.group==='local') continue;
    const eid = m.engine || m.id;
    if(seen.has(eid)) continue;
    seen.add(eid);
    const def = CLOUD_DEFAULTS.find(d=>d.id===eid);
    list.push({id:eid, name: def ? def.name : (m.name||eid), group:(m.group==='free'?'free':'online'), type:m.type,
      entry:m, hint:(def?def.hint:m.hint)||'', keyUrl:def?def.keyUrl:m.keyUrl});
  }
  return list;
}
function statusOf(e){
  if(e.id==='qwen-local'){
    const count=mdvQwenLocales().length;
    return {cls:count?'ok':'idle',label:count?'disponible':'sin detectar',count};
  }
  if(e.group!=='local'){
    if(e.type==='gemini'){
      const gs = geminiScan[e.id];
      if(gs && gs.status==='ok') return {cls:'ok', label:'conecta', count:gs.models.length};
      if(gs && gs.status==='off') return {cls:'fail', label:'sin conexión', count:0};
      if(gs && gs.status==='busy') return {cls:'busy', label:'listando…', count:null};
    }
    return {cls:dotFor(e.entry||{}), label:e.entry? (e.entry._st==='ok'?'conecta':e.entry._st==='fail'?'sin conexión':'sin probar') : 'sin configurar', count:null};
  }
  if(e.type==='chrome') return {cls:'', label:'integrada en Chrome', count:null};
  const sc = localScan[e.id];
  if(!sc || sc.status==='busy') return {cls:'busy', label:'buscando…', count:null};
  if(sc.status==='idle') return {cls:'', label:'pulsa «Probar»', count:null};
  if(sc.status==='off') return {cls:'fail', label:'no disponible', count:0};
  return {cls:'ok', label:'en línea', count:sc.models.length};
}
function engineIcon(name){ return (name||'?').trim().slice(0,1).toUpperCase(); }


/* Quitar un motor de los tuyos (los locales de serie no se borran). */
function eliminarMotor(id){
  const m = models.find(x => (x.engine || x.id) === id);
  if(!m){ toast('Ese motor viene de serie y no se puede eliminar.'); return; }
  models = models.filter(x => (x.engine || x.id) !== id);
  try{ mesaModels = (typeof mesaModels !== 'undefined' && Array.isArray(mesaModels)) ? mesaModels.filter(x => x !== id) : []; }catch(_){}
  try{ saveMesaSel && saveMesaSel(); }catch(_){}
  saveModels();
  if(openEngineId === id) openEngineId = '';
  renderEngineList(); renderEngineDetail(); updateChip();
  toast('Motor eliminado: ' + (m.name || id));
}
/* Borra del disco un modelo de Ollama (lo libera Ollama; los bloques compartidos con otro modelo se quedan). */
async function mdvBorrarModeloOllama(eng, modelo){
  const lm = (localScan[eng.id]?.models||[]).find(x=>x.id===modelo);
  if(!confirm('¿Borrar del disco el modelo «'+modelo+'»'+(lm?.size?' ('+fmtSize(lm.size)+')':'')+'?\nNo se puede deshacer.')) return;
  try{
    const r = await fetch(eng.base+'/api/delete', {method:'DELETE', headers:{'Content-Type':'application/json'}, body:JSON.stringify({model:modelo})});
    if(!r.ok) throw new Error('Ollama respondió HTTP '+r.status);
  }catch(err){ toast('No se ha borrado: '+err.message); return; }
  const fuera = 'local:'+eng.id+':'+modelo;
  models = models.filter(x=>x.id!==fuera);
  if(activeId===fuera) activeId = '';
  modalModel = '';
  saveModels();
  await probeEngine(eng);
  rebuildLocalEntries(); renderEngineList(); renderEngineDetail(); updateChip();
  toast((localScan[eng.id]?.models||[]).some(x=>x.id===modelo) ? 'Ollama sigue listando «'+modelo+'»' : 'Borrado del disco: '+modelo);
}
/* Borra el motor que esté elegido en la lista. */
/* Borrar motores o modelos: solo tú, con doble confirmación explicando qué se pierde. */
function borrarMotorSeleccionado(confirmado){
  if(!confirmado){
    const eng = LOCAL_ENGINES.find(x=>x.id===openEngineId && x.type==='ollama');
    const que = eng ? 'el modelo «' + (modalModel || '?') + '» de Ollama' : 'el motor «' + openEngineId + '» de tu lista';
    const hace = eng ? 'Se borra ese modelo del DISCO de tu PC. Para volver a tenerlo hay que descargarlo otra vez.' : 'Se quita de tu lista de motores (y su clave, si tenía). Lo puedes volver a añadir.';
    if(typeof mdvBorrarSeguro === 'function') mdvBorrarSeguro({que, hace, hacer:() => borrarMotorSeleccionado(true)});
    else if(confirm('¿Estás seguro? Vas a borrar ' + que + '. ' + hace) && confirm('¿Realmente estás seguro?')) borrarMotorSeleccionado(true);
    return;
  }
  const eng = LOCAL_ENGINES.find(x=>x.id===openEngineId && x.type==='ollama');
  if(eng){
    if(modalEngine===eng.id && modalModel) return mdvBorrarModeloOllama(eng, modalModel);
    toast('Elige primero el modelo de Ollama que quieres borrar del disco.'); return;
  }
  const e = engineCatalog().find(x => x.id === openEngineId);
  if(!e){ toast('Elige primero un motor de la lista.'); return; }
  if(!e.entry){ toast('«'+e.name+'» viene de serie y no se puede borrar.'); return; }
  eliminarMotor(e.id);
}
/* Fuera de golpe los motores que est\u00e1n ca\u00eddos (punto rojo). */
function limpiarMotoresCaidos(confirmado){
  const malos = engineCatalog().filter(e => e.entry && statusOf(e).cls === 'fail');
  if(!malos.length){ toast('No hay motores ca\u00eddos: todo responde.'); return; }
  if(!confirmado){
    const que = malos.length + ' motor(es) que no responden: ' + malos.map(m => m.name || m.id).join(', ');
    const hace = 'Se quitan de tu lista de motores, con sus claves. Puede que solo estuvieran apagados un momento. Los puedes volver a añadir.';
    if(typeof mdvBorrarSeguro === 'function') mdvBorrarSeguro({que, hace, hacer:() => limpiarMotoresCaidos(true)});
    else if(confirm('¿Estás seguro? ' + que) && confirm('¿Realmente estás seguro?')) limpiarMotoresCaidos(true);
    return;
  }
  const ids = new Set(malos.map(m => m.id));
  models = models.filter(x => !ids.has(x.engine || x.id));
  try{ mesaModels = (typeof mesaModels !== 'undefined' && Array.isArray(mesaModels)) ? mesaModels.filter(x => !ids.has(x)) : []; }catch(_){}
  try{ saveMesaSel && saveMesaSel(); }catch(_){}
  saveModels();
  if(openEngineId && ids.has(openEngineId)) openEngineId = '';
  renderEngineList(); renderEngineDetail(); updateChip();
  toast(malos.length + ' motor(es) ca\u00eddos eliminados');
}

/* Proveedores con plan gratuito (con clave), según lo que publican; el resto, de pago. */
const MDV_PLAN_GRATUITO = new Set(['groq','gemini','mistral','mistral-code','cerebras','cohere','sambanova','nvidia','openrouter','huggingface','cloudflare','llm7','qwen']);
function renderEngineList(){
  const cont = $('#engineList'); if(!cont) return;
  const q = ($('#engineSearch')?.value || '').trim().toLowerCase();
  const cats = engineCatalog();
  const groups = [['local','En tu PC'],['free','Gratis · sin clave'],['online','Con clave']];
  let html = '';
  for(const [g,label] of groups){
    const items = cats.filter(e => e.group===g && (!q || e.name.toLowerCase().includes(q) || (e.hint||'').toLowerCase().includes(q)));
    if(!items.length) continue;
    html += `<div class="engine-group-label">${label}</div>`;
    for(const e of items){
      const st = statusOf(e);
      html += `<button class="engine-item${openEngineId===e.id?' active':''}" onclick="selectEngine('${escA(e.id)}')">
        <span class="engine-ico">${esc(engineIcon(e.name))}</span>
        <span class="engine-meta"><b>${esc(e.name)}</b><small>${esc(st.label)}</small></span>
        <span class="dot ${st.cls}"></span>
        ${st.count!==null ? `<span class="engine-count">${st.count}</span>` : ''}
      </button>`;
    }
  }
  cont.innerHTML = html || '<div class="empty-detail" style="margin:10px">Sin resultados</div>';
}

function renderEngineDetail(){
  const cont = $('#engineDetail'); if(!cont) return;
  if(openEngineId==='qwen-local'){
    cont.replaceChildren();
    const info=document.createElement('p'), list=mdvQwenLocales();
    info.textContent=list.length?'Qwen en tu equipo · selecciona el modelo que quieres usar.':'Carga Qwen en llama.cpp o en tu motor local compatible y pulsa Actualizar.';
    cont.append(info);
    for(const m of list){
      const b=document.createElement('button');b.className='model-option';b.textContent=m.name+' · '+m.model;
      b.onclick=()=>activate(m);cont.append(b);
    }
    const refresh=document.createElement('button');refresh.className='mini-btn';refresh.textContent='Actualizar';refresh.onclick=()=>scanLocals();cont.append(refresh);return;
  }
  if(openEngineId==='mdv-disk'){mdvRenderModelInventory();return;}
  const e = engineCatalog().find(x=>x.id===openEngineId);
  if(!e){ cont.innerHTML = '<div class="empty-detail">Elige un motor a la izquierda.</div>'; return; }
  const q = ($('#engineSearch')?.value || '').trim().toLowerCase();
  const active = getActive();
  let body = '';

  if(e.group==='local' && e.type!=='chrome'){
    const sc = localScan[e.id];
    if(e.type==='webllm' && (!sc || sc.status==='idle')){
      body = `<div class="empty-detail"><b>Motor dentro del navegador</b> (experimental)<br>` +
        (navigator.gpu
          ? 'Tu navegador tiene WebGPU. Pulsa <b>Probar</b> arriba para cargar el catálogo de modelos pequeños (0,5B–4B). La primera vez se descargan cientos de MB y quedan en caché; luego funciona sin Ollama ni servidores.'
          : 'Este navegador o PC no tiene WebGPU: usa los motores locales de siempre (Ollama) o la nube.') +
        `<div style="opacity:.8;margin-top:8px">Corre en el hilo principal: va lento y la interfaz puede notarlo. Es experimental.</div></div>`;
    } else if(!sc || sc.status==='busy'){
      body = `<div class="empty-detail">Buscando <b>${esc(e.name)}</b> en ${esc(e.base.replace('http://',''))}…</div>`;
    } else if(sc.status==='off'){
      const diag = (e.diag||[]).map(d=>'<div class="diag-line">· ' + d + '</div>').join('');
      body = `<div class="empty-detail"><b>${esc(e.name)} no responde</b> en ${esc(e.base.replace('http://',''))}.<br>${esc(e.hint)}
        ${diag ? '<div class="diag-box"><div class="diag-head">Posibles causas</div>' + diag + '</div>' : ''}
        <div style="opacity:.8;margin-top:8px">Solo se probó el puerto local; no se ha escaneado el disco.</div></div>`;
    } else {
      const list = sc.models.filter(m => !q || m.id.toLowerCase().includes(q));
      if(!list.length){
        body = `<div class="empty-detail">${q ? 'Ningún modelo coincide.' : 'El servidor responde pero no tiene modelos cargados.'}</div>`;
      } else {
        body = '<div class="model-grid">' + list.map(lm=>{
          const entry = models.find(m=>m.auto && m.engine===e.id && m.model===lm.id);
          const isSel = (modalEngine===e.id && modalModel===lm.id);
          const isActive = !!(active && entry && active.id===entry.id);
          return `<button class="model-option${isSel?' sel':''}" onclick="pickModel('${escA(e.id)}','${escA(lm.id)}')">
            <span class="radio"></span>
            <span style="min-width:0;flex:1">
              <span class="mo-name">${esc(lm.id)}</span>
              <span class="mo-sub">${lm.size?fmtSize(lm.size)+' · ':''}local${isActive?' · en uso':''}</span>
            </span>
            ${isActive?'<span class="badge-activo">ACTIVO</span>':''}
          </button>`;
        }).join('') + '</div>';
        const prefModel={engine:e.id,type:e.type,model:modalEngine===e.id&&modalModel?modalModel:active?.engine===e.id?active.model:''};
        const prefKey=mdvEnginePrefsKey(prefModel);
        body += `<div class="engine-adv" style="margin-top:14px">
          <div class="adv-head">Respuesta <span class="adv-hint">por modelo; vacío = decide el motor</span></div>
          <div class="adv-body"><div class="field"><label>Tokens de respuesta (num_predict; sin tope impuesto si queda vacío)</label><input type="number" min="1" value="${maxTokensOf(prefModel) || ''}" placeholder="motor/modelo" onchange="setEngineMax('${escA(prefKey)}', this.value)"></div>
          <div class="field"><label>Contexto total (num_ctx; vacío = contexto del motor)</label><input type="number" min="512" value="${numCtxOf(prefModel) || ''}" placeholder="motor/modelo" onchange="setEngineCtx('${escA(prefKey)}', this.value)"></div>
          <div class="hint" style="margin:6px 0 0">Los motores locales (Ollama, LM Studio, Jan…) no necesitan clave API. Una clave de Google solo sirve para el proveedor Gemini en la nube, no para un servidor local.</div></div>
        </div>`;
        if(e.type==='ollama'){
          body += `<div class="engine-adv" style="margin-top:14px">
            <div class="adv-head">Bajar modelos <span class="adv-hint">Ollama los descarga por ti</span></div>
            <div class="adv-body"><div id="ollamaCatalog"></div></div>
          </div>`;
        }
      }
    }
  } else if(e.type==='chrome'){
    body = `<div class="empty-detail"><b>Chrome IA (Gemini Nano)</b><br>Se usa desde el propio navegador si tu Chrome y tu equipo lo permiten. No hay nada que configurar.</div>`;
  } else if(e.type==='cascade'){
    body = `<div class="empty-detail">Se prueban en este orden y responde el primero que conteste. Hasta 60 s por motor. No necesitas clave.</div>
      <div class="model-grid">` + FREE_ORDER.map(id=>{
        const p = models.find(x=>x.id===id);
        if(!p) return '';
        const label = p._st==='ok' ? 'responde' : p._st==='warn' ? 'limitado' : p._st==='fail' ? 'sin conexión' : 'sin probar';
        return `<div class="model-option" style="cursor:default">
          <span class="radio" style="${p._st==='ok'?'background:var(--accent);border-color:var(--accent)':''}"></span>
          <span style="min-width:0;flex:1">
            <span class="mo-name">${esc(p.name)}</span>
            <span class="mo-sub">${esc(p.model||'')} · ${esc(label)}</span>
          </span>
        </div>`;
      }).join('') + `</div>`;
  } else {
    const m = e.entry || models.find(x=>(x.engine||x.id)===e.id);
    if(!m){
      body = '<div class="empty-detail">Este motor no tiene configuración guardada.</div>';
    } else {
      let grid = '';
      if(e.type==='gemini'){
        const gs = geminiScan[e.id];
        if(m.key && (!gs || (gs.status!=='busy' && (Date.now()-gs.ts) > GEMINI_TTL))) fetchGeminiModels(m);
        const list = (gs && gs.models) || [];
        const filt = list.filter(lm => !q || lm.id.toLowerCase().includes(q) || (lm.name||'').toLowerCase().includes(q));
        if(!m.key){
          grid = '<div class="empty-detail">Pega tu clave de Google para listar los modelos que acepta.</div>';
        } else if(gs && gs.status==='busy'){
          grid = '<div class="empty-detail">Listando modelos de Gemini…</div>';
        } else if(gs && gs.status==='off'){
          grid = `<div class="empty-detail">No se pudo listar modelos (${esc(gs.error||'red o clave')}). Revisa la clave y pulsa «Actualizar modelos».</div>`;
        } else if(!filt.length){
          grid = '<div class="empty-detail">Ningún modelo coincide.</div>';
        } else {
          grid = '<div class="model-grid">' + filt.map(lm=>{
            const isSel = (modalEngine===e.id && modalModel===lm.id) || (!modalModel && m.model===lm.id);
            const isActive = activeId===m.id && m.model===lm.id;
            return `<button class="model-option${isSel?' sel':''}" onclick="pickModel('${escA(e.id)}','${escA(lm.id)}')">
              <span class="radio"></span>
              <span style="min-width:0;flex:1">
                <span class="mo-name">${esc(lm.id)}</span>
                <span class="mo-sub">${esc(lm.name||'Gemini')}${isActive?' · en uso':''}</span>
              </span>
              ${isActive?'<span class="badge-activo">ACTIVO</span>':''}
            </button>`;
          }).join('') + '</div>';
        }
        grid += `<div class="detail-actions" style="margin:8px 0 0"><button class="mini-btn" onclick="fetchGeminiModels(models.find(x=>(x.engine||x.id)==='${escA(e.id)}'), true)">Actualizar modelos</button></div>`;
      } else if(m.id==='cloudflare'){
        const elegido=modalModel||m.model;
        const opciones=[...new Set([elegido,...modelosWorkersAI])].filter(k=>k&&(k===elegido||!q||k.includes(q)));
        grid='<label>Modelo de chat <select data-engine="cloudflare" onchange="pickModel(this.dataset.engine,this.value)">'+opciones.map(k=>'<option value="'+escA(k)+'"'+(k===elegido?' selected':'')+'>'+esc(k)+'</option>').join('')+'</select></label><div class="field"><label>ID de cuenta de Cloudflare</label><input data-id="cloudflare" data-field="account" onchange="editEntry(this.dataset.id,this.dataset.field,this.value.trim())" value="'+escA(m.account||'')+'"></div>';
      } else if(m.id==='minimax'){
        const elegido=modalModel||m.model;
        const opciones=[...new Set([elegido,'MiniMax-M3.1-Flash','MiniMax-M3'])].filter(k=>k&&(k===elegido||!q||k.toLowerCase().includes(q)));
        const cn=/minimaxi\.com/i.test(m.url||'');
        grid='<label>Modelo de chat <select data-engine="minimax" onchange="pickModel(this.dataset.engine,this.value)">'+opciones.map(k=>'<option value="'+escA(k)+'"'+(k===elegido?' selected':'')+'>'+esc(k)+'</option>').join('')+'</select></label>'
          +'<div class="field"><label>Servidor de MiniMax</label><div style="display:flex;gap:6px;flex-wrap:wrap">'
          +'<button type="button" class="mini-btn" style="'+(cn?'':'font-weight:700')+'" onclick="mdvMiniMaxHost(\'https://api.minimax.io/v1/chat/completions\')">Internacional · api.minimax.io</button>'
          +'<button type="button" class="mini-btn" style="'+(cn?'font-weight:700':'')+'" onclick="mdvMiniMaxHost(\'https://api.minimaxi.com/v1/chat/completions\')">China · api.minimaxi.com</button>'
          +'</div><small>La clave es distinta en cada plataforma: usa el servidor donde la creaste.</small></div>';
      } else if(catalogosRemotos[m.id]){
        grid=selectorCatalogoChat(m,q);
      } else {
        grid = `<div class="model-grid">
        <button class="model-option sel" onclick="pickModel('${escA(e.id)}','${escA(m.model||'')}')">
          <span class="radio"></span>
          <span style="min-width:0;flex:1">
            <span class="mo-name">${esc(m.model||'modelo por defecto')}</span>
            <span class="mo-sub">modelo configurado${m.key?' · clave guardada':' · sin clave'}</span>
          </span>
          ${activeId===m.id?'<span class="badge-activo">ACTIVO</span>':''}
        </button>
      </div>`;
      }
      body = grid + `
      <div class="engine-adv" style="margin-top:0;border-top:none;padding-top:0">
        <div class="adv-body">
          <div class="field"><label>Modelo</label><input value="${escA(m.model||'')}" onchange="editEntry('${escA(m.id)}','model',this.value)"></div>
          <div class="field"><label>Clave API (solo en tu navegador)</label><div style="display:flex;gap:6px;align-items:center"><input id="mdvCampoClave" type="password" value="${escA(m.key||'')}" placeholder="sk-…" onchange="editEntry('${escA(m.id)}','key',this.value)" style="flex:1;min-width:0"><button type="button" class="mini-btn" style="flex:0 0 auto" title="Ver la clave" onclick="var c=document.getElementById('mdvCampoClave');if(c){c.type=(c.type==='password'?'text':'password');this.textContent=(c.type==='password'?'👁 Ver':'🙈 Ocultar');}">👁 Ver</button></div></div>
          ${keyProviderMismatch(m)?`<div class="key-warn">${esc(keyProviderMismatch(m))}</div>`:''}
          <div class="field"><label>Tokens por respuesta (vacío = decide el proveedor)</label><input type="number" min="1" value="${maxTokensOf(m) || ''}" placeholder="proveedor/modelo" onchange="setEngineMax('${escA(mdvEnginePrefsKey(m))}', this.value)"></div>
          ${m.keyUrl?`<a class="keylink" href="${escA(m.keyUrl)}" target="_blank" rel="noopener">Conseguir clave gratis</a>`:''}
        </div>
      </div>`;
    }
  }

  const st = statusOf(e);
  cont.innerHTML = `
    <div class="detail-head">
      <div style="min-width:0">
        <h3>${esc(e.name)}</h3>
        <p>${esc(e.hint||'')}</p>
      </div>
      <span class="status-pill"><span class="dot ${st.cls}"></span>${esc(st.label)}${st.count!==null?' · '+st.count+' modelos':''}</span>
      <div class="detail-actions"><button class="mini-btn" onclick="testEngine('${escA(e.id)}')">Probar</button></div>
    </div>
    ${body}`;
  renderOllamaCatalog();
}

function mdvMiniMaxHost(url){
  const m=models.find(x=>x.id==='minimax'); if(!m) return;
  m.url=url; saveModels();
  listasRemotas.delete('minimax');
  try{ toast('Servidor MiniMax: ' + (String(url).includes('minimaxi.com') ? 'China' : 'Internacional')); }catch(_){}
  renderEngineDetail(); refreshModelUI();
}
function selectEngine(id){
  openEngineId = id; modalEngine = id; modalModel = '';
  renderEngineList(); renderEngineDetail();
}
function pickModel(engineId, modelId){
  modalEngine = engineId; modalModel = modelId;
  renderEngineList(); renderEngineDetail();
}
function providerRequestUrl(m){
  let host;
  try { host = new URL(m.url).hostname; } catch (_) { return m.url; }
  const miniMax = m.id === 'minimax' || m.engine === 'minimax';
  const googleHost = host === 'googleapis.com' || host.endsWith('.googleapis.com');
  const miniMaxHost = /(?:^|\.)(?:minimax\.io|minimaxi\.com)$/.test(host);
  if(m.type === 'gemini' && miniMaxHost) return CLOUD_DEFAULTS.find(d=>d.id==='gemini').url;
  if(miniMax && googleHost) return CLOUD_DEFAULTS.find(d=>d.id==='minimax').url;
  return m.url;
}
function keyProviderMismatch(m){
  if(!m) return null;
  const key = String(m.key || '').trim();
  const url = String(m.url || '');
  const isGoogleKey = /^(?:AIza[0-9A-Za-z_\-]{10,}|AQ\.[0-9A-Za-z_\-]{10,})$/.test(key);
  const isLocal = /localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\]/i.test(url);
  if(m.type === 'gemini'){
    if(isLocal) return 'Gemini es un servicio en la nube de Google: no funciona contra un servidor local como Ollama. Con tu clave de Google usa la URL de Google (generativelanguage.googleapis.com); para Ollama elige el motor Ollama y deja la clave vacía.';
    if(key && !isGoogleKey) return 'La clave de Gemini debe ser una API key de Google (AI Studio «AIza…» o el formato nuevo «AQ.…»). La que hay puesta no tiene ese formato.';
  } else if(isGoogleKey){
    return 'Esa clave es de Google (Gemini) y solo sirve con el proveedor Google Gemini, no con «' + (m.name || 'este motor') + '». Si quieres usar Gemini, elige ese motor; para Ollama o cualquier motor local deja la clave vacía (no la necesitan).';
  }
  return null;
}
function editEntry(id, field, value){
  const m = models.find(x=>x.id===id); if(!m) return;
  /* La clave se limpia: al copiarla arrastra a menudo un espacio o un salto de linea
     y la peticion devolvia 401 sin avisar de nada. */
  m[field] = (field === 'key' || field === 'url' || field === 'model') ? String(value || '').trim() : value;
  if(field==='key') listasRemotas.delete(id);
  if(field==='model'&&modalEngine===id) modalModel=value;
  saveModels(); updateChip();
  if(field === 'key' && m.type === 'gemini'){ const gid = m.engine||m.id; if(geminiScan[gid]) geminiScan[gid].ts = 0; }
  if(field === 'key' || field === 'model') renderEngineDetail();
}
function activate(m){
  if(!m) return;
  activeId = m.id; saveModels(); updateChip();
  closeEngineModal();
  toast('Activo: ' + m.name);
}
function useSelected(){
  if(mdvDiskImport){mdvDiskImport.controller.abort();return;}
  if(openEngineId==='mdv-disk'){return mdvUseDiskModel();}
  const e = engineCatalog().find(x=>x.id===openEngineId);
  if(!e){ toast('Elige un motor'); return; }
  if(e.type==='chrome'){
    let m = models.find(x=>x.type==='chrome');
    if(!m){
      m = {id:'chromeai', group:'local', engine:'chromeai', name:'Chrome IA', url:'', model:'', key:'', type:'chrome'};
      models.push(m);
    }
    activate(m); return;
  }
  if(e.group==='local'){
    if(modalEngine!==e.id || !modalModel){
      const current = getActive();
      if(current && current.engine===e.id){ closeEngineModal(); return; }
      toast('Elige un modelo de la lista'); return;
    }
    const entry = models.find(m=>m.auto && m.engine===e.id && m.model===modalModel)
               || models.find(m=>m.engine===e.id && m.model===modalModel);
    if(!entry){ toast('Ese modelo ya no está disponible'); scanLocals(); return; }
    activate(entry); return;
  }
  const entry = e.entry || models.find(m=>(m.engine||m.id)===e.id);
  if(!entry){ toast('Motor sin configuración'); return; }
  if(modalEngine===e.id && modalModel){ entry.model = modalModel; saveModels(); }
  activate(entry);
}
function openEngineModal(){document.getElementById('mini-engineModal')?.remove();document.getElementById('engineModal').style.removeProperty('display');
  const a = getActive();
  const cat = engineCatalog();
  if(openEngineId==='mdv-disk'&&mdvModelInventory.length){ /* conservar la vista de disco */ }
  else if(a && cat.some(e=>e.id===(a.engine||a.id))){
    openEngineId = a.engine || a.id; modalEngine = openEngineId; modalModel = a.model || '';
  } else if(!cat.some(e=>e.id===openEngineId)){
    openEngineId = cat[0] ? cat[0].id : 'ollama';
  }
  $('#engineModal').hidden = false;
  $('#engineSearch').value = '';
  renderEngineList(); renderEngineDetail();
  scanLocals();
  setTimeout(()=>{ const s=$('#engineSearch'); if(s) s.focus(); }, 30);
}
function closeEngineModal(){ $('#engineModal').hidden = true; }
function addCustomEngine(){
  const name = prompt('Nombre del motor (ej. Mi servidor local)');
  if(!name || !name.trim()) return;
  const url = prompt('URL completa del endpoint', 'http://localhost:9000/v1/chat/completions');
  if(!url || !/^https?:\/\//i.test(url.trim())){ toast('URL no válida'); return; }
  const id = 'custom:'+Date.now();
  const m = {id, group:'online', engine:id, name:name.trim(), url:url.trim(), model:'', key:'', type:'openai', hint:'Servidor compatible con OpenAI.'};
  models.push(m);
  saveModels();
  openEngineId = id; modalEngine = id; modalModel = '';
  renderEngineList(); renderEngineDetail();
  toast('Motor añadido. Escribe el modelo en Ajustes.');
}

/* Inventario de disco: selección explícita; solo metadatos hasta usar un modelo. */
let mdvModelFolder=null,mdvModelInventory=[],mdvModelFolderScan=0;
let mdvDiskSelection=null,mdvDiskImport=null;
const mdvDiskFiles=new WeakMap();
function mdvModelFileName(name){return /\.(?:gguf|safetensors|onnx|ort|pth|pt|ckpt|tflite|ggml|ggmf|ggjt)$/i.test(String(name))||/^(?:pytorch_model|model|ggml|ggmf|ggjt)(?:[-_.].*)?\.bin$/i.test(String(name));}
function mdvInventoryRow(name,relative,size,file){const row={name:String(name),relative:String(relative),size:Number(size)||0};if(file)mdvDiskFiles.set(row,file);return row;}
function mdvInventoryMatches(entry){
  // El nombre coincidente NO demuestra identidad de pesos; se indica el motor y su ID real.
  const norm=s=>String(s||'').replace(/\\/g,'/').toLowerCase();
  const basename=s=>norm(s).split('/').pop();
  const file=basename(entry.name),stem=file.replace(/\.(?:gguf|safetensors|onnx|ort|pth|pt|ckpt|tflite|ggml|ggmf|ggjt|bin)$/i,'');
  const matches=[];
  for(const eng of LOCAL_ENGINES){
    const scan=localScan[eng.id];if(scan?.status!=='ok'||eng.type==='webllm')continue;
    for(const lm of scan.models||[]){
      const model=basename(lm.id);
      if(model===file||model===stem||norm(lm.id)===norm(entry.relative)){
        if(models.some(m=>m.engine===eng.id&&m.model===lm.id&&m._st==='ok'))matches.push({engine:eng.id,model:lm.id,name:eng.name});
      }
    }
  }
  return matches;
}
function mdvDiskImportAvailable(entry){return /\.gguf$/i.test(entry.name)&&!/-\d{5}-of-\d{5}\.gguf$/i.test(entry.name)&&mdvDiskFiles.has(entry)&&localScan.ollama?.status==='ok';}
function mdvRenderModelInventory(reveal=false){
  if(openEngineId!=='mdv-disk')return;
  const cont=document.getElementById('engineDetail');if(!cont)return;
  let box=document.getElementById('mdvModelInventory');
  if(!box){cont.replaceChildren();box=document.createElement('div');box.id='mdvModelInventory';cont.append(box);cont.scrollTop=0;}
  const q=(document.getElementById('engineSearch')?.value||'').trim().toLowerCase();
  const filtered=mdvModelInventory.filter(x=>!q||x.relative.toLowerCase().includes(q));
  box.replaceChildren();
  const head=document.createElement('h3');head.textContent='Modelos en disco · '+mdvModelInventory.length;box.append(head);
  const info=document.createElement('small');info.className='hint';info.textContent='Elige un modelo y pulsa «Usar modelo». Los GGUF sin registrar se pueden importar al Ollama local si ya está disponible. Los demás motores conservan su funcionamiento.';box.append(info);
  if(mdvDiskImport){const progress=document.createElement('div');progress.className='hint';progress.id='mdvDiskImportStatus';progress.setAttribute('role','status');progress.textContent=mdvDiskImport.status;box.append(progress);}
  const list=document.createElement('div');list.className='model-grid';box.append(list);
  function addRow(entry,match,label,enabled){
    const selected=mdvDiskSelection?.entry===entry&&mdvDiskSelection?.match?.engine===match?.engine&&mdvDiskSelection?.match?.model===match?.model;
    const line=document.createElement(enabled?'button':'div');if(enabled){line.type='button';line.disabled=!!mdvDiskImport;line.addEventListener('click',()=>{mdvDiskSelection={entry,match};mdvRenderModelInventory();});}
    line.className='model-option'+(selected?' sel':'');
    const radio=document.createElement('span');radio.className='radio';line.append(radio);
    const labels=document.createElement('span');labels.style.minWidth='0';labels.style.flex='1';
    const title=document.createElement('span');title.className='mo-name';title.textContent=entry.relative;
    const sub=document.createElement('span');sub.className='mo-sub';sub.textContent=fmtSize(entry.size)+' · '+label;
    labels.append(title,sub);line.append(labels);list.append(line);
  }
  for(const entry of filtered){
    const matches=mdvInventoryMatches(entry);
    if(mdvDiskImportAvailable(entry))addRow(entry,null,'Importar este archivo al Ollama local',true);
    else if(matches.length){const match=matches.find(m=>m.engine===getActive()?.engine)||matches[0];addRow(entry,match,match.name+' · '+match.model+' (nombre coincidente)',true);}
    else addRow(entry,null,'En disco · necesita un motor compatible',false);
  }
  if(!filtered.length){const line=document.createElement('div');line.className='empty-detail';line.textContent=q?'Sin coincidencias.':'No hay modelos detectados en la selección.';list.append(line);}
  if(reveal)cont.scrollTop=0;
}
function mdvModelInventoryFromFiles(files){
  return Array.from(files||[]).filter(f=>mdvModelFileName(f.name)).map(f=>mdvInventoryRow(f.name,f.webkitRelativePath||f.name,f.size,f));
}
function mdvPublishModelInventory(result,handle=null,reveal=true){
  mdvModelFolder=handle;mdvModelInventory=result;mdvDiskSelection=null; // no reutilizar selección si cambió el archivo
  if(reveal){openEngineId='mdv-disk';const search=document.getElementById('engineSearch');if(search)search.value='';}
  renderEngineList();renderEngineDetail();
  if(reveal)toast(result.length?result.length+' archivo(s) de modelo detectado(s)':'No se encontraron archivos de modelos en la selección');
}
function mdvAcceptModelFolderFiles(input){
  if(!input.files?.length)return;
  ++mdvModelFolderScan;const result=mdvModelInventoryFromFiles(input.files);input.value='';mdvPublishModelInventory(result);
}
function mdvDropModelFiles(event){
  event.preventDefault();if(mdvDiskImport)return;const files=event.dataTransfer?.files;if(!files?.length)return;
  ++mdvModelFolderScan;mdvPublishModelInventory(mdvModelInventoryFromFiles(files));
}
async function mdvReadModelFolder(handle,valid=()=>true){
  const result=[],stack=[{handle,path:''}];let n=0;
  while(stack.length&&valid()){
    const item=stack.pop();
    for await(const entry of item.handle.values()){
      if(!valid())return null;
      const relative=item.path+entry.name;
      if(entry.kind==='directory')stack.push({handle:entry,path:relative+'/'});
      else if(entry.kind==='file'&&mdvModelFileName(entry.name)){
        const f=await entry.getFile();result.push(mdvInventoryRow(entry.name,relative,f.size,f));
      }
      if(++n%128===0)await new Promise(resolve=>setTimeout(resolve,0));
    }
  }
  return valid()?result:null;
}
async function mdvChooseModelFolder(refresh=false){
  if(mdvDiskImport){toast('Hay una importación de modelo en curso');return;}
  if(!refresh&&mdvModelInventory.length){openEngineId='mdv-disk';renderEngineList();renderEngineDetail();}
  if(typeof window.showDirectoryPicker!=='function'||(refresh&&!mdvModelFolder)){
    if(!refresh)document.getElementById('mdvModelFolderInput')?.click();return;
  }
  const seq=++mdvModelFolderScan;
  try{
    const handle=refresh?mdvModelFolder:await window.showDirectoryPicker({mode:'read'});
    if(seq!==mdvModelFolderScan)return;
    const result=await mdvReadModelFolder(handle,()=>seq===mdvModelFolderScan);
    if(result===null||seq!==mdvModelFolderScan)return;
    mdvPublishModelInventory(result,handle,!refresh);
  }catch(e){
    if(seq!==mdvModelFolderScan||e.name==='AbortError')return;
    if(!refresh&&['SecurityError','NotSupportedError','TypeError'].includes(e.name)){
      document.getElementById('mdvModelFolderInput')?.click();return;
    }
    toast('No se pudo leer la carpeta de modelos: '+e.message);
  }
}

/* Importación explícita de un GGUF al motor local existente. No arranca servidores,
   no toca el original ni sube datos a la nube. SHA-256 incremental, memoria acotada. */
async function mdvHashModelFile(file,progress=()=>{},signal){
  const K=new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
  const H=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]),W=new Uint32Array(64);
  const ro=(x,n)=>(x>>>n)|(x<<(32-n));
  function block(v,o){
    for(let i=0;i<16;i++)W[i]=v.getUint32(o+i*4,false);
    for(let i=16;i<64;i++){const x=W[i-15],y=W[i-2];W[i]=((ro(x,7)^ro(x,18)^(x>>>3))+W[i-16]+(ro(y,17)^ro(y,19)^(y>>>10))+W[i-7])>>>0;}
    let [a,b,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){const t1=(h+(ro(e,6)^ro(e,11)^ro(e,25))+((e&f)^(~e&g))+K[i]+W[i])>>>0;const t2=((ro(a,2)^ro(a,13)^ro(a,22))+((a&b)^(a&c)^(b&c)))>>>0;h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
    H[0]+=a;H[1]+=b;H[2]+=c;H[3]+=d;H[4]+=e;H[5]+=f;H[6]+=g;H[7]+=h;
  }
  const size=file.size,chunk=1024*1024;let tail=new Uint8Array(0);
  for(let off=0;off<size;off+=chunk){
    signal?.throwIfAborted();
    const data=new Uint8Array(await file.slice(off,Math.min(off+chunk,size)).arrayBuffer());
    const view=new DataView(data.buffer);let j=0;for(;j+64<=data.length;j+=64)block(view,j);
    tail=data.slice(j);progress(Math.min(off+chunk,size),size);
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  signal?.throwIfAborted();
  const last=new Uint8Array(tail.length<56?64:128);last.set(tail);last[tail.length]=128;
  const view=new DataView(last.buffer),bits=BigInt(size)*8n;view.setUint32(last.length-8,Number(bits>>32n));view.setUint32(last.length-4,Number(bits&0xffffffffn));
  for(let j=0;j<last.length;j+=64)block(view,j);
  return Array.from(H,x=>x.toString(16).padStart(8,'0')).join('');
}
function mdvDiskProgress(status){if(mdvDiskImport)mdvDiskImport.status=status;const node=document.getElementById('mdvDiskImportStatus');if(node)node.textContent=status;}
async function mdvImportDiskGGUF(entry,signal){
  const file=mdvDiskFiles.get(entry);if(!file||!mdvDiskImportAvailable(entry))throw Error('No hay motor local compatible o archivo accesible');
  const signature=new Uint8Array(await file.slice(0,4).arrayBuffer());if(signature.length!==4||String.fromCharCode(...signature)!=='GGUF')throw Error('El archivo no contiene una cabecera GGUF válida');
  const base='http://localhost:11434'; // destino fijo, sin redirecciones ni credenciales
  const opt={redirect:'error',credentials:'omit',cache:'no-store',signal};
  const hash=await mdvHashModelFile(file,(n,total)=>mdvDiskProgress('Verificando archivo · '+Math.floor(100*n/total)+' %'),signal);
  const digest='sha256:'+hash;
  const slug=entry.name.replace(/\.gguf$/i,'').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^[._-]+|[._-]+$/g,'').slice(0,64)||'modelo';
  const name='mdv-'+slug+'-'+hash.slice(0,24),tag=name+':latest';
  const tags=await fetch(base+'/api/tags',opt);if(!tags.ok)throw Error('No se pudo comprobar el catálogo local (HTTP '+tags.status+')');
  const exists=(await tags.json()).models?.some(m=>m.name===tag||m.name===name);
  if(exists){
    const shown=await fetch(base+'/api/show',{...opt,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:tag})});
    if(!shown.ok)throw Error('No se puede comprobar el modelo existente; no se sobrescribe');
    const details=await shown.json();if(!String(details.modelfile||'').includes('sha256-'+hash))throw Error('El nombre ya existe con otros pesos; no se sobrescribe');
    return tag;
  }
  mdvDiskProgress('Comprobando archivo en el motor local…');
  const blobUrl=base+'/api/blobs/'+digest;
  const head=await fetch(blobUrl,{...opt,method:'HEAD'});
  if(!head.ok){
    if(head.status!==404)throw Error('No se pudo comprobar el archivo local (HTTP '+head.status+')');
    mdvDiskProgress('Importando al motor local · '+fmtSize(file.size));
    const uploaded=await fetch(blobUrl,{...opt,method:'POST',body:file}); // File/Blob directo: no arrayBuffer de todos los pesos
    if(!uploaded.ok)throw Error('Importación rechazada (HTTP '+uploaded.status+')');
  }
  mdvDiskProgress('Registrando modelo en el motor local…');
  const created=await fetch(base+'/api/create',{...opt,method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:name,files:{[entry.name]:digest},stream:false})});
  if(!created.ok)throw Error('El motor no pudo registrar este GGUF: '+(await created.text()).slice(0,300));
  const result=await created.json();if(result.error||result.status!=='success')throw Error(result.error||'El motor no confirmó el registro');
  return tag;
}
async function mdvUseDiskModel(){
  if(mdvDiskImport){mdvDiskImport.controller.abort();return;}
  const selection=mdvDiskSelection;if(!selection||!mdvModelInventory.includes(selection.entry)){toast('Elige un modelo de la lista');return;}
  if(selection.match){
    const m=models.find(x=>x.engine===selection.match.engine&&x.model===selection.match.model&&x._st==='ok');
    if(!m){toast('Ese modelo ya no está disponible');return;}
    activate(m);return;
  }
  if(!mdvDiskImportAvailable(selection.entry)){toast('El archivo necesita un motor compatible');return;}
  mdvDiskImport={status:'Preparando importación local…',controller:new AbortController()};
  const use=document.querySelector('#engineModal .engine-foot .primary');const label=use?.textContent;if(use)use.textContent='Cancelar importación';
  mdvRenderModelInventory();
  try{
    const tag=await mdvImportDiskGGUF(selection.entry,mdvDiskImport.controller.signal);
    if(scanPromise)await scanPromise;
    await probeEngine(LOCAL_ENGINES.find(e=>e.id==='ollama'));rebuildLocalEntries();
    const m=models.find(x=>x.engine==='ollama'&&(x.model===tag||x.model===tag.replace(/:latest$/,''))&&x._st==='ok');
    if(!m)throw Error('Registro confirmado, pero el motor aún no anuncia el modelo. Pulsa Comprobar.');
    activate(m);
  }catch(e){toast(e.name==='AbortError'?'Importación cancelada; el archivo original se conserva':'No se pudo usar el modelo: '+e.message);}
  finally{mdvDiskImport=null;if(use)use.textContent=label;mdvRenderModelInventory();}
}

/* Detección de servidores locales (solo los puertos habituales) */
async function probeEngine(eng){
  if(eng.type === 'webllm'){
    if(!navigator.gpu){
      localScan[eng.id] = {status:'off', models:[], error:'Este navegador o PC no tiene WebGPU'};
      if(!$('#engineModal').hidden){ renderEngineList(); renderEngineDetail(); }
      return;
    }
    try{
      const mod = await webllmModulo();
      const lista = (mod.prebuiltAppConfig.model_list || [])
        .filter(x=>typeof x.model_id==='string')
        .map(x => ({id: x.model_id, size: 0}));
      const seen = new Set(), list = [];
      for(const x of lista){ if(!seen.has(x.id)){ seen.add(x.id); list.push(x); } }
      localScan[eng.id] = {status:'ok', models: list};
      toast('WebGPU disponible: ' + list.length + ' modelos en el catálogo · comprueba la memoria antes de cargar');
    }catch(err){
      localScan[eng.id] = {status:'off', models:[], error: String((err && err.message) || err)};
    }
    if(!$('#engineModal').hidden){ renderEngineList(); renderEngineDetail(); }
    return;
  }
  const ctl = new AbortController();
  const timer = setTimeout(()=>ctl.abort(), 2500);
  const t0 = performance.now();
  localScan[eng.id] = {status:'busy', models:(localScan[eng.id]?.models)||[], ms:0};
  try{
    let list = [];
    if(eng.type==='ollama'){
      const r = await fetch(eng.base + '/api/tags', {signal:ctl.signal, cache:'no-store'});
      if(!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      list = (j.models||[]).map(x=>({id:x.name, size:x.size, contextWindow:x.context_length||x.details?.context_length, maxTokens:x.max_output_tokens}));
    } else {
      const r = await fetch(eng.base + '/v1/models', {signal:ctl.signal, cache:'no-store'});
      if(!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      list = (j.data||[]).map(x=>({id:x.id,contextWindow:x.context_length||x.context_window||x.max_model_len,maxTokens:x.max_output_tokens}));
    }
    localScan[eng.id] = {status:'ok', models:list, ms:Math.round(performance.now()-t0)};
  }catch(err){
    localScan[eng.id] = {status:'off', models:[], ms:Math.round(performance.now()-t0),
      error: err.name==='AbortError' ? 'sin respuesta' : err.message};
  }finally{
    clearTimeout(timer);
    if(!$('#engineModal').hidden){ renderEngineList(); renderEngineDetail(); }
  }
}
function scanLocals(){
  if(scanPromise) return scanPromise;
  scanPromise = (async()=>{
    try{
      if(!$('#engineModal').hidden){ renderEngineList(); renderEngineDetail(); }
      await Promise.all(LOCAL_ENGINES.filter(e => e.type !== 'webllm').map(probeEngine));
      rebuildLocalEntries();
      if(!$('#engineModal').hidden){ renderEngineList(); renderEngineDetail(); }
    }finally{
      scanPromise = null;
    }
  })();
  return scanPromise;
}
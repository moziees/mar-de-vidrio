const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
(async()=>{
 const s=read('fuentes/memoria/chats.js');const cascade=s.slice(s.indexOf('let cascadeLastProvider'),s.indexOf('function withSystemPrompts'));
 let timers=0, abortSignal;
 const c=vm.createContext({AbortController,DOMException,Date,Math,FREE_ORDER:['x'],models:[{id:'x',name:'X',url:'https://example.test'}],buildRequest:()=>({url:'https://example.test',headers:{},body:{}}),setTimeout:()=>{timers++;throw Error('temporizador fijo')},clearTimeout(){},fetch:async(url,opt)=>{abortSignal=opt.signal;return {ok:true,json:async()=>({choices:[{message:{content:'entregado'}}]})}}});
 vm.runInContext(cascade+'\nthis.cascade=cascadeChat;',c);
 assert.equal(await c.cascade([],100,new AbortController().signal),'entregado');assert.equal(timers,0);assert.equal(abortSignal.aborted,false);
 console.log('OK proveedor gratuito sin vencimiento artificial por defecto');
 const g=read('fuentes/galeria/estudio.js');const funcs=g.slice(g.indexOf('const MDV_IMAGEN_MOTORES'),g.indexOf('const MDV_PINTOR_PALETAS'));
 let polls=0,posted=0,mode='ok',abortCtl,requests=[];
 const image=Uint8Array.from([137,80,78,71,13,10,26,10]);
 const gc=vm.createContext({URL,URLSearchParams,Blob,Uint8Array,AbortController,DOMException,atob,localStorage:{getItem:()=>null},setTimeout,clearTimeout,fetch:async(url,opt)=>{
  requests.push([url,opt.method||'GET']);
  if(url.endsWith('/prompt')){posted++;return new Response(JSON.stringify({prompt_id:'job-1'}))}
  if(url.includes('/history/')){polls++;if(mode==='cancel'){abortCtl.abort();throw new DOMException('Cancelada','AbortError')}
   return new Response(JSON.stringify(polls>=65?{'job-1':{outputs:{'7':{images:[{filename:'a.png',subfolder:'',type:'output'}]}}}}:{}))}
  if(url.includes('/view?'))return new Response(image,{headers:{'Content-Type':'image/png'}});
  throw Error('URL inesperada '+url);
 }});
 vm.runInContext(funcs+'\nthis.comfy=mdvComfyImagen;this.ext=mdvImageExt;this.request=mdvImageRequest;mdvImagenEspera=async(ms,signal)=>{signal?.throwIfAborted();};',gc);
 const blob=await gc.comfy('paisaje','http://127.0.0.1:8188','modelo.safetensors',new AbortController().signal);assert.equal(polls,65);assert.equal(posted,1);assert.equal(gc.ext(blob),'png');
 mode='cancel';abortCtl=new AbortController();await assert.rejects(gc.comfy('paisaje','http://127.0.0.1:8188','m',abortCtl.signal),e=>e.name==='AbortError');assert.equal(posted,2);
 await assert.rejects(gc.request('https://example.test'),/solo hablan con este equipo/);
 assert.ok(requests.every(([u])=>u.startsWith('http://127.0.0.1:8188/')),'la galería solo habla con el equipo');
 assert.ok(!read('redes/historias.js').includes('180000'));assert.ok(!read('estudios/pixel-integracion.js').includes('180000'));
 console.log('OK Galería de la casa: 65 consultas a ComfyUI local sin plazo artificial, un solo POST, cancela y rechaza direcciones de fuera');
 const pix=read('estudios/pixel-integracion.js');let sig,resolveCall,post=0;
 const nodes={pfOrden:{value:'nivel'},pfCrearBtn:{},pfCancelarBtn:{},pfIAStat:{classList:{toggle(){}}}};
 const pc=vm.createContext({AbortController,DOMException,window:{addEventListener(){}},document:{getElementById:id=>nodes[id],querySelector:()=>({contentWindow:{PF:{PALETTES:{bosque:1}},postMessage(){post++}}})},forjaModeloActual:()=>({name:'Modelo'}),stripThinking:s=>s,chatCall:async(m,msgs,a,b,signal)=>{sig=signal;return new Promise(resolve=>resolveCall=resolve)}});
 vm.runInContext(pix+'\nthis.crear=pfCrearIA;this.cancelar=pfCancelarIA;',pc);
 const run=pc.crear();assert.equal(nodes.pfCrearBtn.disabled,true);assert.equal(nodes.pfCancelarBtn.hidden,false);assert.equal(sig.aborted,false);
 pc.cancelar();assert.equal(sig.aborted,true);resolveCall('{"titulo":"nivel"}');await run;assert.equal(post,0);assert.equal(nodes.pfCrearBtn.disabled,false);assert.equal(nodes.pfCancelarBtn.hidden,true);
 console.log('OK PixelForge: cancelar manualmente invalida incluso una respuesta tardía; no hay plazo de 180 s');
})().catch(e=>{console.error(e);process.exitCode=1});

/* Una sola IA: dentro de Mar de Vidrio las forjas no tienen otro selector de IA. Ningún «Multi-IA» ni «Gemini #1»
   (aunque queden ajustes viejos guardados), el nombre que enseñan es el de tu modelo activo de verdad y el botón de IA
   abre «Motores y modelos» de Mar de Vidrio. */
const path=require('path'),fs=require('fs'),net=require('net'),os=require('os'),{spawn}=require('child_process');
const pf=path.resolve(__dirname,'..','PubliForge');
let chromium;try{({chromium}=require('playwright'));}catch{console.log('OMITIDA: falta Playwright');process.exit(0);}
if(!fs.existsSync(path.join(pf,'node_modules','tsx'))||!fs.existsSync(path.join(pf,'dist-mdv','forjas-mdv.js'))){console.log('OMITIDA: faltan las dependencias o el paquete de PubliForge');process.exit(0);}
const libre=()=>new Promise(ok=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
const arrancar=(puerto,env={})=>new Promise((ok,mal)=>{
  const p=spawn(process.execPath,['--import','tsx','server.ts'],{cwd:pf,env:{...process.env,...env,NODE_ENV:'production',PORT:String(puerto),MDV_TERMINAL:'0'},stdio:['ignore','pipe','pipe']});
  let log='';const fin=setTimeout(()=>{p.kill();mal(new Error('el servidor no arrancó: '+log.slice(-400)));},40000);
  const ver=d=>{log+=d;if(log.includes('PubliForge: http://127.0.0.1:'+puerto)){clearTimeout(fin);ok(p);}};
  p.stdout.on('data',ver);p.stderr.on('data',ver);p.on('exit',c=>{clearTimeout(fin);mal(new Error('el servidor salió ('+c+'): '+log.slice(-400)));});
});
const fallos=[];const ok=(c,m)=>{if(!c)fallos.push(m);};
const FORJAS=['hub','campaign','narraforge','webtoon','calcoforge','pixel2d','scene3d','musica','graphic','video','oficioforge'];
(async()=>{
const PORT=await libre();const srv=await arrancar(PORT);
const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
try{
const p=await (await b.newContext({viewport:{width:1400,height:900}})).newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{try{localStorage.setItem('forjas_multi_ai_settings_v1',JSON.stringify({provider:'gemini',model:'gemini-4-hydrogen'}))}catch(_){}});
await p.goto(`http://127.0.0.1:${PORT}/mar-de-vidrio/Mar_de_Vidrio.html`);await p.waitForTimeout(3000);
await p.evaluate(()=>{try{closeEngineModal()}catch(_){}});
await p.evaluate(()=>mdvAbrirForjaPC('hub'));
await p.waitForFunction(()=>{const r=document.querySelector('[data-forjas="raiz"]');return r&&r.shadowRoot&&/FORJAS · MAR DE VIDRIO/.test(r.shadowRoot.textContent);},null,{timeout:30000});
for(const fase of ['sin modelo','con modelo']){
 if(fase==='con modelo')await p.evaluate(()=>{window.forjaModeloActual=()=>({id:'qwen2.5:7b',name:'Qwen 2.5 7B'});});
 let nombrado=0;
 for(const f of FORJAS){
  await p.evaluate(f=>mdvAbrirForjaPC(f),f);await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>{const t=document.querySelector('[data-forjas="raiz"]').shadowRoot.textContent;
   return {malo:[...new Set(t.match(/Multi-IA|MULTI-IA|Gemini #1|GEMINI #1|Gemini 4/g)||[])],qwen:t.includes('Qwen 2.5 7B'),sin:t.includes('sin modelo activo')};});
  ok(!r.malo.length,fase+' · '+f+' enseña '+r.malo.join(','));
  if(fase==='con modelo'){ok(!r.sin,f+' dice «sin modelo» con un modelo activo');if(r.qwen)nombrado++;}
  else ok(!r.qwen,f+' nombra un modelo que no está activo');
 }
 if(fase==='con modelo')ok(nombrado>=7,'solo '+nombrado+' forjas nombran el modelo activo');
}
await p.evaluate(()=>mdvAbrirForjaPC('hub'));await p.waitForTimeout(2500);
await p.evaluate(()=>{window.__motores=0;__MDV_FORJAS__.abrirMotores=()=>{window.__motores++;};});
const hay=await p.evaluate(()=>{const x=[...document.querySelector('[data-forjas="raiz"]').shadowRoot.querySelectorAll('button')].find(x=>/^IA: /.test(x.textContent.trim()));if(x)x.click();return !!x;});
await p.waitForTimeout(500);
ok(hay,'falta el botón «IA:» en el Inicio de forjas');
ok(await p.evaluate(()=>window.__motores)===1,'el botón de IA no abre «Motores y modelos» de Mar de Vidrio');
ok(!await p.evaluate(()=>!!document.querySelector('[data-forjas="raiz"]').shadowRoot.querySelector('[aria-label*="Multi-IA"]')),'se abrió la ventana Multi-IA dentro de Mar de Vidrio');
ok(!errs.length,'errores en la página: '+errs.join(' | '));
}finally{await b.close();srv.kill();}
if(fallos.length){console.log('FALLA una sola IA en las forjas:\n - '+fallos.join('\n - '));process.exit(1);}
console.log('OK una sola IA: 11 forjas sin «Multi-IA» ni «Gemini #1», enseñan tu modelo activo y el botón abre Motores y modelos');
})().catch(e=>{console.log('FALLA '+e.message);process.exit(1);});

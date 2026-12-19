/* Campaña · «De una idea a la obra entregada»: arranca el servidor de la casa, abre Campaña en Mar de Vidrio,
   pone un modelo de pega que contesta cada forja (y falla adrede en Webtoons) y comprueba el .zip entregado:
   que dice la verdad sobre qué hizo la IA, que lleva la idea del usuario y que cada pieza sirve sola. */
const path=require('path'),fs=require('fs'),net=require('net'),os=require('os'),{spawn}=require('child_process');
const pf=path.resolve(__dirname,'..','PubliForge');
let chromium;try{({chromium}=require('playwright'));}catch{console.log('OMITIDA: falta Playwright');process.exit(0);}
if(!fs.existsSync(path.join(pf,'node_modules','tsx'))||!fs.existsSync(path.join(pf,'dist-mdv','forjas-mdv.js'))){console.log('OMITIDA: faltan las dependencias o el paquete de PubliForge');process.exit(0);}
const JSZip=require(path.join(pf,'node_modules','jszip'));
const libre=()=>new Promise(ok=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
const arrancar=(puerto,env={})=>new Promise((ok,mal)=>{
  const p=spawn(process.execPath,['--import','tsx','server.ts'],{cwd:pf,env:{...process.env,...env,NODE_ENV:'production',PORT:String(puerto),MDV_TERMINAL:'0'},stdio:['ignore','pipe','pipe']});
  let log='';const fin=setTimeout(()=>{p.kill();mal(new Error('el servidor no arrancó: '+log.slice(-400)));},40000);
  const ver=d=>{log+=d;if(log.includes('PubliForge: http://127.0.0.1:'+puerto)){clearTimeout(fin);ok(p);}};
  p.stdout.on('data',ver);p.stderr.on('data',ver);p.on('exit',c=>{clearTimeout(fin);mal(new Error('el servidor salió ('+c+'): '+log.slice(-400)));});
});
const fallos=[];const ok=(c,m)=>{if(!c)fallos.push(m);};
(async()=>{
const PORT=await libre();const srv=await arrancar(PORT);
const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
try{
const ctx=await b.newContext({viewport:{width:1400,height:900},acceptDownloads:true});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));const dialogos=[];p.on('dialog',d=>{dialogos.push(d.message());d.accept();});
await p.goto(`http://127.0.0.1:${PORT}/mar-de-vidrio/Mar_de_Vidrio.html`);await p.waitForTimeout(3000);
await p.evaluate(()=>{try{closeEngineModal()}catch(_){}});
await p.evaluate(()=>mdvAbrirForjaPC('campaign'));
await p.waitForFunction(()=>{const r=document.querySelector('[data-forjas="raiz"]');return r&&r.shadowRoot&&r.shadowRoot.querySelector('[data-obra="crear"]');},null,{timeout:30000});
await p.evaluate(()=>{const prompts=[];window.__prompts=prompts;
 const I='Café Nocturno';
 const rows=[];for(let r=0;r<14;r++){let l='';for(let c=0;c<96;c++)l+= r===13?'#': (r===12&&c%9==0?'*':(r===12&&c===90?'G':'.'));rows.push(l)}
 __MDV_FORJAS__.pedirIA=async(s,pr)=>{prompts.push(pr);await new Promise(o=>setTimeout(o,150));
  const t=pr;let d;
  if(t.includes('MundoForge'))d={worldName:I+' · barrio',era:'Hoy',entries:[{name:'Lola',kind:'personaje',owner:'',value:'dueña',lore:'Abre a las 22h'},{name:'La barra',kind:'lugar',owner:'',value:'',lore:'Madera vieja'}]};
  else if(t.includes('NarraForge'))d={title:I+': la novela',genre:'Costumbrista',literaryStyle:'Prosa',premise:'Un café que abre de noche',synopsis:'Estudiantes y café',fullText:'',characters:[{name:'Lola',role:'dueña',archetype:'operative',motivation:'resistir'}],scenes:[1,2,3,4].map(i=>({chapter:i,act:i<2?1:i<4?2:3,title:'Capítulo '+i+' '+I,location:'barra',summary:'Resumen '+i,script:'Texto del capítulo '+i,dialogueSpeaker:'Lola',dialogueLine:'¿Otro café?',choices:['sí','no']}))};
  else if(t.includes('Webtoon'))return 'Lo siento, no puedo ayudar con eso.';
  else if(t.includes('Calco'))d={title:I+' animado',episodeNumber:1,characters:[{id:'cc1',name:'Lola',archetype:'calco',primaryColor:'#C8A464',expression:'laugh',prop:'coffee'}],skits:[{title:'Apertura',durationSec:8,bgSetting:'bar',dialogueSpeaker:'Lola',dialogueText:'¡Abrimos!',secondarySpeaker:'Cliente',secondaryDialogue:'Por fin',soundEffect:'boing',fxText:'¡CAFÉ!'}]};
  else if(t.includes('MúsicaForge'))d={title:I+' (tema)',style:'lofi',bpm:84,bassNotes:[36,36,38,40,36,36,41,40],arpNotes:[60,64,67,72,60,64,67,72],leadNotes:[72,74,76,79,72,74,76,79],arrangement:['A','B','A']};
  else if(t.includes('nivel 2D'))d={title:I+' · el juego',mode:'platformer',bgColor:'#101018',solidColor:'#3a2a1a',accentColor:'#C8A464',spawnCol:2,spawnRow:11,rpgDialogues:['Bienvenido'],rows};
  else if(t.includes('PACK COMPLETO'))d={motor:{templateKind:'landing',topic:I,subtitle:'Café para estudiar de noche',audience:'Estudiantes',ctaLabel:'Reserva mesa',contactInfo:'hola@ejemplo.test',accentColor:'#C8A464',theme:'dark',stepsText:'Llega | Abrimos a las 22h\nEstudia | Wifi y enchufes'},oficio:{docType:'presupuesto',title:'Presupuesto '+I,issuerName:'Estudio',client:'Lola',body:'Web y carta',taxRate:21,irpfRate:15,items:[{desc:'Web',qty:1,price:600},{desc:'Carta',qty:2,price:100}],notes:'Validez 30 días'},tiempo:{notes:'Lanzamiento',events:[{date:'2027-01-10',time:'10:00',channel:'Instagram',text:'Anuncio apertura'}]},copies:[{network:'Instagram',hook:I+' abre',body:'De noche',cta:'Ven',hashtags:'#cafe'}]};
  else if(t.includes('copys publicitarios'))d={copies:[{network:'Instagram',hook:I+' ya abre',body:'Café hasta las 4',cta:'Ven hoy',hashtags:'#cafe #estudio'},{network:'X',hook:'Noches de estudio',body:'En '+I,cta:'Reserva',hashtags:'#estudiar'}]};
  else if(t.includes('láminas'))d={slides:[1,2,3].map(i=>({role:'r',layout:'cartel',kicker:'Nº'+i,headline:I+' '+i,body:'Cuerpo '+i,cta:'Ven',subtitle:'',durationSec:4}))};
  else d={};
  return JSON.stringify(d);};});
await p.evaluate(()=>{const ta=document.querySelector('[data-forjas="raiz"]').shadowRoot.querySelector('#mdv-obra-completa textarea');
 Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(ta,'Café Nocturno: cafetería que abre de noche para estudiantes');ta.dispatchEvent(new Event('input',{bubbles:true}));});
const dl=p.waitForEvent('download',{timeout:240000});
await p.evaluate(()=>document.querySelector('[data-forjas="raiz"]').shadowRoot.querySelector('[data-obra="crear"]').click());
const d=await dl;const tmp=path.join(os.tmpdir(),'mdv-obra-'+process.pid+'.zip');await d.saveAs(tmp);await p.waitForTimeout(800);
const pasos=await p.evaluate(()=>{const l=document.querySelector('[data-forjas="raiz"]').shadowRoot.querySelector('[data-obra="pasos"]');return l?l.innerText:'';});
const prompts=await p.evaluate(()=>window.__prompts);
ok(dialogos.some(x=>x.includes('reescribir')),'no pidió confirmación antes de reescribir las forjas');
ok(d.suggestedFilename()==='cafe-nocturno-obra-completa.zip','nombre del zip: '+d.suggestedFilename());
ok(pasos.includes('Webtoons')&&pasos.includes('se queda con la plantilla'),'la lista no muestra el fallo de Webtoons: '+pasos);
ok((pasos.match(/escrito por la IA/g)||[]).length===8,'deberían ser 8 forjas escritas por la IA: '+pasos);
ok(prompts.length===9&&prompts.every(x=>x.includes('Café Nocturno: cafetería')),'la idea no llegó a todas las forjas');
ok(!prompts.some(x=>/KRONOS|Calibre K-04|Relojer/i.test(x)),'a la IA le llega la marca de la plantilla (el reloj KRONOS) mezclada con tu idea');
ok(!errs.length,'errores en la página: '+errs.join(' | '));
const zip=await JSZip.loadAsync(fs.readFileSync(tmp));fs.unlinkSync(tmp);
const leer=n=>zip.file(n)?zip.file(n).async('string'):Promise.resolve('');
for(const n of ['00-LEEME.txt','02-libro.html','03-comic-webtoon.html','04-animacion-calco.html','05-banda-sonora.wav','06-juego-2d.html','07-web.html','08-presupuesto.html','09-calendario.ics','10-copys-redes.txt','11-subtitulos.srt','12-biblia-del-mundo.md','13-biblia-del-mundo.html','01-carrusel/lamina-03.png'])ok(!!zip.file(n),'falta '+n);
const leeme=await leer('00-LEEME.txt');
ok(/✘ Webtoons\s+PLANTILLA \(la IA falló\)/.test(leeme),'el LEEME no avisa de que Webtoons es plantilla');
ok(/✔ Videojuego 2D\s+escrito por la IA/.test(leeme),'el LEEME no dice quién hizo el juego');
for(const n of ['00-LEEME.txt','02-libro.html','10-copys-redes.txt'])ok(!/KRONOS/.test(await leer(n)),n+' lleva la marca de la plantilla (KRONOS) en tu obra');
ok((await leer('06-juego-2d.html')).includes('Café Nocturno · el juego'),'el juego no es el que escribió la IA');
ok((await leer('02-libro.html')).includes('Café Nocturno: la novela'),'el libro no es el que escribió la IA');
ok((await leer('08-presupuesto.html')).includes('848.00'),'el presupuesto no suma bien (800 + 21% IVA − 15% IRPF = 848)');
ok((await leer('12-biblia-del-mundo.md')).includes('Café Nocturno · barrio'),'la biblia no es la de la IA');
for(const n of Object.keys(zip.files).filter(n=>n.endsWith('.html'))){const h=await leer(n);ok(!/<script[^>]+src=["']https?:|<link[^>]+href=["']https?:/i.test(h),n+' carga cosas de Internet');}
const wav=await zip.file('05-banda-sonora.wav').async('uint8array');ok(String.fromCharCode(...wav.slice(0,4))==='RIFF'&&String.fromCharCode(...wav.slice(8,12))==='WAVE'&&wav.length>100000,'el WAV no es válido');
}finally{await b.close();srv.kill();}
if(fallos.length){console.log('FALLA Campaña · obra completa:\n - '+fallos.join('\n - '));process.exit(1);}
console.log('OK Campaña · obra completa: idea → 9 forjas (8 por la IA, 1 fallo avisado) → zip con 16 piezas que funcionan solas');
})().catch(e=>{console.log('FALLA '+e.message);process.exit(1);});

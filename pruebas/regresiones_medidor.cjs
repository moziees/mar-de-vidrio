// Medidor por mensaje: pasos, lo enviado, tiempos y gasto de cada modelo (sin contar lo que falló).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const mem={};const c=vm.createContext({console,Date,Math,JSON,String,Number,Array,Object,
  localStorage:{getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]}},
  document:{getElementById:()=>null,querySelector:()=>null,createElement:()=>({style:{},append(){},appendChild(){}})},
  isLocalModel:m=>m.group==='local',MDV_PLAN_GRATUITO:new Set(['groq','llm7'])});
vm.runInContext(read('fuentes/memoria/tokens.js')+'\nthis.api={mdvMedidaEmpezar,mdvMedidaModelo,mdvMedidaRespuesta,mdvMedidaFin,mdvMedidaOperacion,mdvMedidaCerrar,mdvTokensRegistrar,mdvTokensResumen,mdvMedidaPlan};',c);
const a=c.api;
assert.equal(a.mdvMedidaPlan({group:'local',type:'ollama'}),'en tu PC');
assert.equal(a.mdvMedidaPlan({group:'online',engine:'llm7'}),'gratis','sin clave es gratis');
assert.equal(a.mdvMedidaPlan({group:'online',engine:'groq',key:'k'}),'con clave · plan gratuito');
assert.equal(a.mdvMedidaPlan({group:'online',engine:'openai',key:'k'}),'con clave · de pago');
a.mdvMedidaEmpezar();
a.mdvMedidaModelo({name:'Pollinations',model:'openai',group:'free'},[{role:'system',content:'x'.repeat(4000)}]);
a.mdvMedidaFin('',null,'HTTP 500');
a.mdvMedidaModelo({name:'Ollama',model:'phi4',group:'local',type:'ollama'},[{role:'user',content:'y'.repeat(8000)}]);
a.mdvMedidaRespuesta();a.mdvTokensRegistrar('Ollama',{input:1234,output:7});a.mdvMedidaFin('Hola',null);
a.mdvMedidaOperacion('Forja · forjas.lista');
a.mdvMedidaModelo({name:'LM Studio',model:'qwen',group:'local'},[{role:'user',content:'z'.repeat(400)}]);
a.mdvMedidaFin('Respuesta de veinte c',null);
const r=a.mdvMedidaCerrar();
assert.equal(r.pasos.length,4);
assert.match(r.resumen,/4 pasos \(3 llamadas a modelos, 1 operación\)/);
assert.match(r.resumen,/enviado 12\.400 caracteres/);
assert.ok(!('Pollinations · openai' in r.gasto),'lo que falló no cuenta como gasto');
assert.deepEqual([r.gasto['Ollama · phi4'].entrada,r.gasto['Ollama · phi4'].salida,r.gasto['Ollama · phi4'].estimado],[1234,7,false]);
assert.deepEqual([r.gasto['LM Studio · qwen'].entrada,r.gasto['LM Studio · qwen'].estimado],[100,true]);
const res=a.mdvTokensResumen();
assert.match(res,/Ollama · phi4/);assert.match(res,/LM Studio · qwen.*≈/);
assert.ok(!/Pollinations/.test(res),'el motor que falló no suma tokens');
assert.equal(a.mdvMedidaCerrar(),null,'sin mensaje abierto no se mide nada');
console.log('OK medidor: pasos, enviado, gasto por modelo exacto, estimado marcado con ≈ y lo fallido sin gasto');
const chats=read('fuentes/memoria/chats.js');
assert.match(chats,/mdvMedidaEmpezar\(\);\s*\n\s*try\{ await sendMessageCore\(\); \}/);
assert.match(chats,/mdvMedidaCerrar\(\)/);
console.log('OK el chat abre y cierra la medida de cada mensaje');
{
 // Aviso de espera: gratis a los 90 s, locales a los 10 min; nunca corta solo; «Seguir esperando» vuelve a preguntar.
 assert.match(chats,/let MDV_AVISO_GRATIS_MS = 90000, MDV_AVISO_LOCAL_MS = 600000;/);
 const ini=chats.indexOf('function mdvAvisoEspera('),fin=chats.indexOf('\nconst history = [];');
 const src=chats.slice(ini,fin);assert.ok(ini>0&&fin>ini);assert.ok(!/abort\(/.test(src),'el aviso no corta nada por su cuenta');
 const timers=[];const cajas=[];
 const el=()=>({style:{},append(...x){this.hijos=(this.hijos||[]).concat(x)},setAttribute(){},remove(){this.quitado=true},hijos:[]});
 const ctx=vm.createContext({Date,Math,setTimeout:(f,ms)=>{timers.push([f,ms]);return timers.length},clearTimeout(){},scrollBottom(){},
   document:{createElement:()=>{const e=el();return e}},chatMessages:{appendChild:c=>cajas.push(c)}});
 vm.runInContext(src+';this.aviso=mdvAvisoEspera;',ctx);
 let saltos=0;const cerrar=ctx.aviso(90000,'Pollinations',{saltar:()=>saltos++});
 assert.equal(timers[0][1],90000);timers[0][0]();
 const caja=cajas[0];const botones=caja.hijos.filter(x=>x.textContent&&x.onclick);
 assert.deepEqual(botones.map(b=>b.textContent),['Saltar a otro motor','Seguir esperando']);
 botones[1].onclick();assert.ok(caja.quitado);assert.equal(timers.length,2,'seguir esperando vuelve a preguntar');assert.equal(saltos,0);
 timers[1][0]();cajas[1].hijos.find(b=>b.textContent==='Saltar a otro motor').onclick();assert.equal(saltos,1);
 cerrar();
 const c2=ctx.aviso(600000,'Ollama',{parar:()=>{}});timers[2][0]();
 assert.deepEqual(cajas[2].hijos.filter(x=>x.onclick).map(b=>b.textContent),['Seguir esperando','Parar'],'los locales no saltan a la nube');
 c2();
 console.log('OK aviso de espera: 90 s gratis (Saltar / Seguir esperando), 10 min locales (Seguir esperando / Parar), nunca corta solo');
}

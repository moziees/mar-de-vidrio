// Servidor del Nexo: lleva el mundo, pone límites, decide los bloques y pone al día a quien llega tarde.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'redes/nexo-servidor.js'),'utf8');
const enviados=[];let reloj=1000;
const ctx={Date:{now:()=>reloj},setInterval:()=>1,clearInterval(){},setTimeout(){},console,Number,Math,String,Object,Map,Set,JSON,Error,Array,
  document:{readyState:'complete',getElementById:()=>null,querySelector:()=>null,createElement:()=>({})},
  addEventListener(){}, toast(){},
  mdvP2P:{connected:true,send:async(c,d)=>{enviados.push([c,d])},on(){}},
  mdvRedP2PContext:()=>({sala:'mi-mundo'}),redConectar:async()=>{}};
ctx.globalThis=ctx;vm.createContext(ctx);vm.runInContext(src,ctx);
const S=ctx.MDVNexoServidor;
(async()=>{
  // apagado: no hace nada
  S._recibir('mundos',{id:'a',nombre:'Ana',x:1,z:1});assert.equal(enviados.length,0,'apagado no responde');
  ctx.document.getElementById=id=>({p2pSala:{value:''},p2pFrase:{value:''}})[id]||null;
  await S.encender('mi-mundo','frase secreta');
  assert(S.estado().activo,'enciende');
  assert(!JSON.stringify(enviados).includes('frase secreta'),'la frase nunca se envía');
  enviados.length=0;
  // llega Ana: se le manda el mundo
  S._recibir('mundos',{id:'a',nombre:'Ana',x:1,z:1});
  assert(enviados.some(([c,d])=>c==='nexo:mundo'&&d.para==='a'),'pone al día a quien llega');
  // bloque válido: el servidor lo difunde; inválido: no
  enviados.length=0;reloj+=1000;
  S._recibir('mundos-bloque-pide',{id:'a',k:'3,0,4',color:255});
  assert(enviados.some(([c,d])=>c==='mundos-bloque'&&d.id==='nexo'&&d.k==='3,0,4'&&d.color===255),'difunde bloque válido');
  enviados.length=0;
  S._recibir('mundos-bloque-pide',{id:'a',k:'9999,0,4',color:1});S._recibir('mundos-bloque-pide',{id:'a',k:'1,0',color:1});S._recibir('mundos-bloque-pide',{id:'a',k:'1,0,1',color:'x'});
  assert.equal(enviados.filter(([c])=>c==='mundos-bloque').length,0,'rechaza bloques malos');
  assert.equal(S.estado().bloques,1);
  // Berto llega tarde y recibe el bloque de Ana
  enviados.length=0;S._recibir('mundos',{id:'b',nombre:'Berto',x:2,z:2});
  const m=enviados.find(([c,d])=>c==='nexo:mundo'&&d.para==='b');assert(m&&m[1].bloques.length===1,'el que llega tarde ve el mundo');
  // abuso: muchos mensajes de golpe → apartado
  for(let i=0;i<200;i++)S._recibir('mundos',{id:'b',nombre:'Berto',x:2,z:2});
  assert(S.estado().apartados.includes('b'),'aparta al que abusa');
  enviados.length=0;S._recibir('mundos-bloque-pide',{id:'b',k:'5,0,5',color:1});assert.equal(enviados.length,0,'el apartado ya no cuenta');
  // sala llena
  for(let i=0;i<40;i++){reloj+=10;S._recibir('mundos',{id:'j'+i,nombre:'J'+i,x:0,z:0});}
  assert(S.estado().jugadores.length<=S.LIMITES.jugadores,'respeta el tope de jugadores');
  assert(enviados.some(([c])=>c==='nexo:lleno'),'avisa de sala llena');
  S.apagar();assert(!S.estado().activo);
  const mh=fs.readFileSync(path.join(root,'estudios/mundos.html'),'utf8');
  assert(/mundos-bloque-pide/.test(mh)&&/nexo:mundo/.test(mh)&&/nexo:fuera/.test(mh)&&/hayServidor\(\) \? soyServidor/.test(mh),'Mundos usa el servidor del Nexo cuando está');
  assert(/<script src="redes\/nexo-servidor\.js"><\/script>/.test(fs.readFileSync(path.join(root,'Mar_de_Vidrio.html'),'utf8')),'se carga en la casa');
  console.log('NEXO_SERVIDOR_OK');
})().catch(e=>{console.error(e);process.exit(1)});

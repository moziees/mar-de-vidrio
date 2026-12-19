/* Seguridad del servidor de juego (salas de Forjas Party 3D, /ws/party): arranca el servidor de verdad y lo ataca
   como lo haría un jugador malintencionado. Cada ataque tiene que acabar en «AGUANTA» y el servidor seguir sirviendo. */
const path=require('path'),fs=require('fs'),net=require('net'),{spawn}=require('child_process');
const pf=path.resolve(__dirname,'..','PubliForge');
if(!fs.existsSync(path.join(pf,'node_modules','ws'))||!fs.existsSync(path.join(pf,'node_modules','tsx'))){console.log('OMITIDA: faltan las dependencias de PubliForge (npm install)');process.exit(0);}
const WebSocket=require(path.join(pf,'node_modules','ws'));
const libre=()=>new Promise(ok=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
const arrancar=(puerto,env={})=>new Promise((ok,mal)=>{
  const p=spawn(process.execPath,['--import','tsx','server.ts'],{cwd:pf,env:{...process.env,...env,NODE_ENV:'production',PORT:String(puerto),MDV_TERMINAL:'0'},stdio:['ignore','pipe','pipe']});
  let log='';const fin=setTimeout(()=>{p.kill();mal(new Error('el servidor no arrancó: '+log.slice(-400)));},40000);
  const ver=d=>{log+=d;if(log.includes('PubliForge: http://127.0.0.1:'+puerto)){clearTimeout(fin);ok(p);}};
  p.stdout.on('data',ver);p.stderr.on('data',ver);p.on('exit',c=>{clearTimeout(fin);mal(new Error('el servidor salió ('+c+'): '+log.slice(-400)));});
});
(async()=>{
let PUERTO=await libre();
let srv=await arrancar(PUERTO);const res=[];
try{
const espera = ms => new Promise(r => setTimeout(r, ms));
const abrir = (o = {}) => new Promise((ok) => {
  const ws = new WebSocket('ws://127.0.0.1:' + PUERTO + '/ws/party', { origin: o.origin ?? ('http://127.0.0.1:' + PUERTO), perMessageDeflate: false });
  const r = { ws, msgs: [], abierto: false, cierre: null, error: null };
  ws.on('open', () => { r.abierto = true; ok(r); });
  ws.on('message', d => { try { r.msgs.push(JSON.parse(String(d))); } catch {} });
  ws.on('close', (c, why) => { r.cierre = c + ' ' + why; ok(r); });
  ws.on('unexpected-response', (_q, res) => { r.error = res.statusCode; ok(r); });
  ws.on('error', e => { r.error = r.error || e.message; ok(r); });
});
const enviar = (r, x) => { if (r.ws.readyState === 1) r.ws.send(x); };
const unir = (r, sala, player = {}) => enviar(r, JSON.stringify({ type: 'room:join', roomCode: sala, player }));
const cerrar = async (...rs) => { for (const r of rs) if (r.ws.readyState <= 1) r.ws.close(); for (let i = 0; i < 40 && rs.some(r => r.ws.readyState !== 3); i++) await espera(50); await espera(100); };
res.length = 0;
const nota = (nombre, bien, detalle) => { res.push((bien ? 'AGUANTA ' : 'FALLA   ') + nombre + ' — ' + detalle); };

// 1. Web ajena intenta conectarse
{ const r = await abrir({ origin: 'https://pagina-mala.example' }); nota('web ajena', !r.abierto, 'respuesta ' + r.error); }
// 2. Mensaje gigante (1 MB)
{ const r = await abrir(); r.ws.send('x'.repeat(1024 * 1024)); await espera(400); nota('mensaje de 1 MB', !!r.cierre, 'cerrado: ' + r.cierre); await cerrar(r); }
// 3. Avalancha: 2000 mensajes de golpe
{ const a = await abrir(), b = await abrir(); unir(a, 'ATAQUE'); unir(b, 'ATAQUE'); await espera(300);
  const antes = b.msgs.length; for (let i = 0; i < 2000; i++) { if (a.ws.readyState !== 1) break; a.ws.send(JSON.stringify({ type: 'player:move', x: i % 30, z: 1 })); }
  await espera(800); const recibidos = b.msgs.length - antes;
  nota('avalancha de 2000 movimientos', !!a.cierre && recibidos < 80, 'al otro jugador le llegaron ' + recibidos + '; atacante: ' + a.cierre); await cerrar(a, b); }
// 4. Suplantar a otro jugador
{ const a = await abrir(), b = await abrir(); unir(a, 'SUPLA', { id: 'p_victima1', name: 'Ana' }); await espera(200);
  unir(b, 'SUPLA', { id: 'p_victima1', name: 'Falsa' }); await espera(300);
  const idB = b.msgs.find(m => m.type === 'room:state')?.selfId; nota('robar la identidad de otro', idB && idB !== 'p_victima1', 'el impostor recibió ' + idB); a.ws.close(); await cerrar(a, b); }
// 5. Avatar envenenado y coordenadas imposibles
{ const a = await abrir(), b = await abrir(); unir(b, 'VENENO'); await espera(200);
  unir(a, 'VENENO', { name: 'Mal\u202evado\u0000', avatar: { armorColor: 'red;background:url(x)', __proto__x: 1, finish: 'oro', basura: 'x'.repeat(3000), petKind: '<img src=x>' } });
  await espera(300); a.ws.send(JSON.stringify({ type: 'player:move', x: 1e308, y: -5, z: 'NaN', yaw: 'Infinity' })); await espera(300);
  const j = b.msgs.find(m => m.type === 'player:joined')?.player; const mv = b.msgs.find(m => m.type === 'player:moved');
  const ok = j && !('basura' in j.avatar) && j.avatar.armorColor === '#8fa3b8' && j.avatar.finish === 'metallic' && !('petKind' in j.avatar) && j.name === 'Malvado' && mv && mv.x === 32 && mv.y === 0 && mv.z === 0 && mv.yaw === 0;
  nota('avatar envenenado y coordenadas imposibles', ok, 'nombre «' + j?.name + '», avatar ' + JSON.stringify(j?.avatar) + ', mov ' + JSON.stringify([mv?.x, mv?.y, mv?.z, mv?.yaw])); a.ws.close(); await cerrar(a, b); }
// 6. Chat a ráfagas
{ const a = await abrir(), b = await abrir(); unir(a, 'CHAT'); unir(b, 'CHAT'); await espera(300);
  for (let i = 0; i < 20; i++) a.ws.send(JSON.stringify({ type: 'chat:send', text: 'spam ' + i })); await espera(400);
  const n = b.msgs.filter(m => m.type === 'chat:message').length; nota('chat a ráfagas (20 de golpe)', n <= 6, 'pasaron ' + n + ' de 20'); a.ws.close(); await cerrar(a, b); }
// 8. Muchas conexiones desde el mismo equipo
{ await espera(500); const js = []; for (let i = 0; i < 20; i++) js.push(await abrir()); const ok = js.filter(r => r.abierto && !r.cierre).length;
  nota('20 conexiones desde un equipo', ok === 12, ok + ' aceptadas, el resto rechazadas (' + js.find(r => !r.abierto)?.error + ')'); await cerrar(...js); }
// 9. Basura binaria y JSON roto
{ const r = await abrir(); r.ws.send(Buffer.from([0, 1, 2, 255])); await espera(300); const r2 = await abrir(); r2.ws.send('{no es json'); r2.ws.send('[1,2,3]'); r2.ws.send('null'); await espera(300);
  nota('basura binaria y JSON roto', !!r.cierre && r2.abierto && !r2.cierre, 'binario: ' + r.cierre + '; JSON roto ignorado sin caerse'); await cerrar(r, r2); }
// 10. Después de todo, el servidor sigue sirviendo
{ await espera(500); const a = await abrir(), b = await abrir(); unir(a, 'FINAL', { name: 'Ana' }); unir(b, 'FINAL', { name: 'Leo' }); await espera(300);
  a.ws.send(JSON.stringify({ type: 'chat:send', text: 'hola' })); await espera(300);
  const ok = b.msgs.some(m => m.type === 'chat:message' && m.message.text === 'hola');
  nota('el servidor sigue sirviendo a los demás', ok, ok ? 'Leo recibe el «hola» de Ana' : 'no llegó'); a.ws.close(); await cerrar(a, b); }

// 7. Sala llena: con el tope por equipo subido (fiesta en red local tras un router), el jugador 33 no entra
srv.kill();PUERTO=await libre();srv=await arrancar(PUERTO,{MDV_PARTY_POR_EQUIPO:'60'});
{ const js=[];for(let i=0;i<33;i++){const r=await abrir();js.push(r);unir(r,'LLENA',{name:'J'+i});await espera(15);}
  await espera(600);const dentro=js.filter(r=>r.msgs.some(m=>m.type==='room:state')).length;const aviso=js[32].msgs.find(m=>m.type==='server:aviso')?.motivo;
  nota('sala de 32 con 33 jugadores',dentro===32&&!!aviso,dentro+' dentro; el 33 recibe «'+aviso+'»');await cerrar(...js);}
}finally{srv.kill();}
console.log(res.join('\n'));
if(res.some(x=>x.startsWith('FALLA'))){process.exitCode=1;}
else console.log('OK servidor de juego: '+res.length+' ataques aguantados');
})().catch(e=>{console.error(e);process.exitCode=1;});

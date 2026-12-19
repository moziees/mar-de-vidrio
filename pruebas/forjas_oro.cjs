const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');
const ctx={console,TextEncoder,Uint8ClampedArray,Float32Array,ArrayBuffer,DataView,Map,Set,Math,Date,JSON,Promise,setTimeout,clearTimeout};ctx.globalThis=ctx;
function load(rel){vm.runInNewContext(fs.readFileSync(path.join(root,rel),'utf8'),ctx,{filename:rel})}
[
 'forjas/videojuegos/motor-nucleo.js','forjas/videojuegos/fisica-colisiones.js','forjas/videojuegos/ia-entidades.js','forjas/videojuegos/empaquetador-web.js',
 'forjas/pro/pixel-pro.js','forjas/pro/audio-pro.js','forjas/pro/ocr-pro.js','forjas/pro/narrativa-pro.js','forjas/pro/escuela-pro.js','forjas/contrato-oro.js'
].forEach(load);
function ok(x,msg){if(!x)throw Error(msg)}
// Núcleo
const clock=new ctx.MDVGameCore.FixedStepClock(.1);let ticks=0;clock.reset(0);clock.advance(350,()=>ticks++);ok(ticks===2||ticks===3,'reloj fijo no avanza');
// Física
ok(ctx.MDVGamePhysics.aabb({x:0,y:0,w:10,h:10},{x:5,y:5,w:2,h:2})===true,'AABB');
const h=new ctx.MDVGamePhysics.SpatialHash(16);const a={x:1,y:1,w:4,h:4};h.insert(a);ok(h.query({x:0,y:0,w:8,h:8}).includes(a),'spatial hash');
// IA
const grid=[[0,0,0],[1,1,0],[0,0,0]],start={x:0,y:0},goal={x:2,y:2};const p=ctx.MDVGameAI.aStar(start,goal,n=>ctx.MDVGameAI.gridNeighbors(grid,n));ok(p.length>=5,'A* no encontró ruta');
// Empaquetador
const html=ctx.MDVGamePackager.standalone({nombre:'Prueba',js:'console.log(1)'});ok(ctx.MDVGamePackager.validate(html).ok,'HTML5 inválido');
// Pixel
const nm=ctx.MDVPixelPro.normalMap(new Uint8ClampedArray(4*4*4).fill(128),4,4);ok(nm.length===64,'normal map');const at=ctx.MDVPixelPro.atlas([{name:'a',w:8,h:8},{name:'b',w:16,h:8}],{maxWidth:32});ok(at.frames.a&&at.frames.b,'atlas');
// Audio
const mixed=ctx.MDVAudioPro.mix([{samples:new Float32Array([.5,.5]),gain:1},{samples:new Float32Array([.5,.5]),gain:1}]);ok(mixed[0]===1,'mezcla');ok(ctx.MDVAudioPro.wav(mixed).byteLength===48,'wav');
// OCR
ok(ctx.MDVOCRPro.validate('hola mundo').ok,'ocr validate');ok(ctx.MDVOCRPro.detectTable('a  b\n1  2\n3  4').tabular,'ocr table');
// Narrativa
const graph=ctx.MDVNarrativaPro.graph([{id:'a'},{id:'b'}],[{from:'a',to:'b'}]);ok(ctx.MDVNarrativaPro.validate(graph).ok,'grafo narrativa');
// Escuela
const grade=ctx.MDVEscuelaPro.grade([{id:'q',answer:'a',points:2}],{q:'a'});ok(grade.score===2&&grade.ratio===1,'escuela grade');
// Contrato
const ls=ctx.MDVForjaOro.list();ok(ls.length>=10,'registro Forja Oro insuficiente');ok(ctx.MDVForjaOro.capability('videojuegos.ia.astar'),'capacidad A* no registrada');
console.log('FORJAS_ORO_OK',JSON.stringify({forjas:ls.length,capabilities:ls.reduce((n,x)=>n+x.capabilities.length,0),path:p.length,htmlBytes:html.length}));

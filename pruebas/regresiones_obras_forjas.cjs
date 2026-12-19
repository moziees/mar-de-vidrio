/* Cada forja de juegos crea una obra entera: los 24 géneros 2D, los 66 géneros 3D y la Plaza de Forjas Party 3D
   se exportan como .html con el código válido, el motor 3D de la casa dentro y nada pedido a Internet.
   (En v3.44 «Tetris → Bloques que Caen» rompió el juego 2D exportado; en v3.45 los 3D pedían three.js a unpkg.com.) */
const path=require('path'),fs=require('fs'),{execFileSync}=require('child_process'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),pf=path.join(root,'PubliForge');
if(!fs.existsSync(path.join(pf,'node_modules','tsx'))||!fs.existsSync(path.join(pf,'node_modules','esbuild'))){console.log('OMITIDA: faltan las dependencias de PubliForge (npm install)');process.exit(0);}
const salida=execFileSync(process.execPath,['--import','tsx',path.join(__dirname,'obras_forjas.mts')],{cwd:pf,encoding:'utf8',timeout:240000});
const r=JSON.parse(salida.trim().split('\n').pop());
assert.deepEqual(r.fallos,[],'obras rotas:\n'+r.fallos.join('\n'));
assert.ok(r.juegos2d>=20&&r.juegos3d>=60,'faltan géneros: '+r.juegos2d+' 2D, '+r.juegos3d+' 3D');
console.log('OK '+r.juegos2d+' juegos 2D, '+r.juegos3d+' juegos 3D y la Plaza 3D: código válido, motor dentro, sin Internet');
/* Las forjas compiladas llevan su motor 3D y ninguna dirección de CDN. */
const paquete=fs.readFileSync(path.join(pf,'dist-mdv','forjas-mdv.js'),'utf8');
assert.ok(!/unpkg\.com|cdn\.jsdelivr|cdnjs\.cloudflare|esm\.sh/.test(paquete),'las forjas compiladas vuelven a pedir algo a un CDN');
const motor=fs.readFileSync(path.join(pf,'dist-mdv','assets','three-casa.js'),'utf8');
assert.ok(motor.startsWith('/* three.js (MIT)')&&motor.length>500000,'falta el motor 3D de la casa (dist-mdv/assets/three-casa.js)');
assert.ok(paquete.includes('video/mp4;codecs=avc1'),'el vídeo vuelve a meter VP9 en un .mp4');
/* PubliForge suelto (dist/, lo que sirve la raíz «/» del servidor) tiene que ir igual de al día que el de Mar de Vidrio. */
{const d=path.join(pf,'dist','assets');if(fs.existsSync(d)){
  const js=fs.readdirSync(d).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(d,f),'utf8')).join('\n');
  assert.ok(!/unpkg\.com|cdn\.jsdelivr|cdnjs\.cloudflare|esm\.sh/.test(js),'dist/ (PubliForge suelto) pide algo a un CDN: está sin recompilar');
  assert.ok(fs.existsSync(path.join(d,'three-casa.js')),'dist/ no lleva el motor 3D de la casa: está sin recompilar');
  assert.ok(js.includes('video/mp4;codecs=avc1')&&!js.includes('Bloques que Caen()'),'dist/ arrastra fallos viejos: está sin recompilar');
  assert.ok(!fs.existsSync(path.join(d,'aistudio','Among-Party-3d-22_33827827.html')),'dist/ vuelve a llevar el prototipo ajeno Among-Party');
  assert.ok(!/https?:\/\/fonts\.(googleapis|gstatic)/.test(fs.readFileSync(path.join(pf,'dist','index.html'),'utf8')+fs.readFileSync(path.join(pf,'index.html'),'utf8')),'PubliForge suelto vuelve a pedir tipografías a Google');
}}
console.log('OK forjas compiladas: motor 3D de la casa incluido, sin CDN, vídeo MP4 = H.264');

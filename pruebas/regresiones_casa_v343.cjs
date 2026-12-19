/* v3.43: versión única, ventanas emergentes opacas, galería con motores de la casa,
   sin voces de fuera, forjas de PubliForge con botón propio y un solo Estudio 3D. */
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');const t=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=t('Mar_de_Vidrio.html');
const v=(t('fuentes/core/inicio.js').match(/const MDV_VERSION = '([\d.]+)'/)||[])[1];
assert.ok(v,'falta MDV_VERSION');
assert.equal(JSON.parse(t('MANIFIESTO.json')).version,v,'MANIFIESTO.json no lleva la versión de la app');
assert.ok(html.includes('<title>Mar de Vidrio · v'+v+'</title>'),'el título de la página no lleva la versión');
assert.ok(t('fuentes/memoria/chats.js').includes("'Mar de Vidrio · v' + MDV_VERSION"),'la barra no usa MDV_VERSION');
assert.ok(!/V2\.0\.02|PR-1/.test(html+t('fuentes/memoria/chats.js')),'queda la versión vieja V2.0.02');
console.log('OK versión única v'+v);
assert.ok(html.includes('Ventanas emergentes: siempre opacas'),'falta la regla de ventanas opacas');
for(const regla of html.match(/html\[data-page-art\] :is\([^)]*\)\{background:(?:var\(--vidriera-tinta\)|transparent)[^}]*\}/g)||[])
  assert.ok(!/\.mdv-(win|menu)/.test(regla),'la vidriera vuelve a teñir las ventanas: '+regla.slice(0,120));
console.log('OK ventanas emergentes opacas');
const img=t('fuentes/galeria/estudio.js')+t('redes/historias.js')+t('fuentes/oraculo/oraculo.js');
for(const h of ['pollinations.ai','aihorde.net','hf.space','speech.platform.bing.com','msedgeservices','translate.google.com','kepler.ai.cloud.ovh.net'])
  assert.ok(!img.includes(h),'la galería, el estudio o el oráculo vuelven a salir a '+h);
for(const id of ['casa','comfyui','forge','openai-local'])assert.ok(img.includes("{id:'"+id+"'"),'falta el motor de imagen '+id);
assert.ok(img.includes("['127.0.0.1','localhost','[::1]']"),'los motores de imagen deben limitarse a este equipo');
console.log('OK galería y voces: todo de la casa');
for(const m of ['forjasparty','graphic','video','campaign','library'])assert.ok(html.includes("onclick=\"mdvAbrirForjaPC('"+m+"')\""),'la forja '+m+' no tiene botón');
assert.ok(html.includes('<span>CalcoForge</span>'),'CalcoForge sin su nombre');
for(const f of ['estudios/estudio3d.js','estudios/estudio3d.html','estudios/3d-integracion.js'])assert.ok(!fs.existsSync(path.join(root,f)),'vuelve el Estudio 3D viejo: '+f);
console.log('OK forjas de PubliForge con botón y un solo Estudio 3D');
/* v3.44: una forja, una ventana. */
const pc=t('estudios/forjas-pc.js'),hist=t('redes/historias.js');
const mapa=Function('return '+pc.slice(pc.indexOf('const MDV_FORJA_CASA = ')+23,pc.indexOf('};',pc.indexOf('const MDV_FORJA_CASA = '))+1))();
const viejas=Object.values(mapa).flat().sort();
assert.deepEqual(viejas,['git','motor','musica','narra','ojos','oficio','pixel','pixelforge','tiempo','ultraforge','vjuegos','mundo','media:publiforge','media:webtoon','calco:animacion'].sort(),'cada forja vieja debe vivir dentro de su forja nueva');
assert.ok(hist.includes("const unida=nombre.startsWith('forja-')&&globalThis.MDV_FORJA_DE_CASA?.[nombre.slice(6)];"),'los caminos viejos deben llevar a la forja unida');
assert.ok(!html.includes('id="tabPF"')&&!t('proyectos/nuevas-forjas.js').includes('tabForjasAntiguas'),'vuelven las Forjas anteriores');
assert.ok(!/onclick="if \(mdvAbrirForjaPC/.test(html),'un botón vuelve a caer en la forja vieja');
console.log('OK una forja, una ventana ('+Object.keys(mapa).length+' forjas unidas)');
const paquete=t('PubliForge/dist-mdv/forjas-mdv.js');
for(const marca of ['Pokémon (','Pokémon / ','Trackmania (','Trackmania Turbo','Final Fantasy (','Final Fantasy ·','Lego Brick','Diablo ARPG','Diablo Abismo','Bloques Tetris'])assert.ok(!paquete.includes(marca),'plantilla con marca ajena: '+marca);
assert.ok(!html.includes('RPG tipo Pokémon'),'plantilla con marca ajena en Videojuegos');
console.log('OK plantillas sin marcas ajenas');

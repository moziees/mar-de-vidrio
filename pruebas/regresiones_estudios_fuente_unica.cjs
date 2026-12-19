const fs=require('fs'),path=require('path'); const root=path.resolve(__dirname,'..');
const t=p=>fs.readFileSync(path.join(root,p),'utf8'), z=p=>fs.statSync(path.join(root,p)).size;
const cases=[
 ['PixelForge','estudios/pixelforge.js','estudios/pixelforge.html','estudios/pixel-integracion.js','pfEstudioHTML'],
 ['UltraForge','estudios/ultraforge.js','estudios/ultraforge.html','estudios/ultra-integracion.js','ufEstudioHTML']
];
for(const [name,js,html,integ,id] of cases){
 if(z(js)>2048)throw Error(name+' descriptor vuelve a duplicar HTML: '+z(js));
 if(name==='UltraForge'){
   if(z(html)>100000)throw Error('UltraForge volvió a monolito HTML: '+z(html));
   const man=JSON.parse(t('estudios/ultraforge/MANIFIESTO.json'));
   if(!Array.isArray(man.modules)||man.modules.length!==18)throw Error('UltraForge modular incompleto');
   for(const m of man.modules){ if(!fs.existsSync(path.join(root,'estudios','ultraforge',m.path)))throw Error('Falta módulo UltraForge '+m.path); }
 } else if(z(html)<50000) throw Error(name+' HTML parece truncado');
 const d=t(js),i=t(integ); if(!d.includes("type:'iframe-src'")||!d.includes('.html'))throw Error(name+' descriptor inválido');
 if(!i.includes("fuente.type === 'iframe-src'")||!i.includes("setAttribute('src', fuente.src)"))throw Error(name+' integración no usa fuente única');
 if(!i.includes("setAttribute('srcdoc'"))throw Error(name+' perdió fallback srcdoc');
}
/* El Estudio 3D antiguo del autor vuelve (lo usa Mar_de_Vidrio_Proyectos.html); en la casa principal, «Estudio 3D» abre el de PubliForge. */
for(const f of ['estudios/estudio3d.js','estudios/estudio3d.html','estudios/3d-integracion.js'])if(!fs.existsSync(path.join(root,f)))throw Error('Falta el Estudio 3D antiguo del autor: '+f);
if(!t('Mar_de_Vidrio.html').includes(`id="tabE3D" onclick="mdvAbrirForjaPC('scene3d')"`))throw Error('El Estudio 3D debe abrir solo el de PubliForge');
const px=t('estudios/pixelforge.html');if(!px.includes("tipo: 'pf-ia-ok'"))throw Error('PixelForge perdió canal postMessage');
const uf=t('estudios/ultraforge.html');if(!uf.includes("mdv-ultraforge-ia"))throw Error('UltraForge perdió canal IA');
console.log('ESTUDIOS_FUENTE_UNICA_OK',JSON.stringify({pixelforgeDescriptor:z('estudios/pixelforge.js'),ultraforgeDescriptor:z('estudios/ultraforge.js'),ultraforgeShell:z('estudios/ultraforge.html')}));

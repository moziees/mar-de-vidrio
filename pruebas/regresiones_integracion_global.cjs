const fs=require('fs'),path=require('path'),assert=require('assert');const R=path.resolve(__dirname,'..');const read=p=>fs.readFileSync(path.join(R,p),'utf8');let ok=0;function t(n,f){try{f();console.log('OK',n);ok++}catch(e){console.error('FAIL',n,e.message);process.exitCode=1}}
const n=read('forjas/narra-y-comunes.js'),s=read('redes/social.js'),m=read('estudios/montaje.js'),g=read('fuentes/galeria/estudio.js'),c=read('fuentes/core/carga.js'),v=read('forjas/videojuegos.js'),o=JSON.parse(read('fuentes/orden.json')),cat=JSON.parse(read('distribucion/CATALOGO_VENDOR.json'));
t('narrativa estable y escenas',()=>{assert(/nfAsegurarIds/.test(n));assert(/schema:'mdv-narrativa-v1'/.test(n));assert(/escenas/.test(n))});
t('importar exportar proyecto',()=>{for(const x of ['nfDescargarJSON','nfImportarNarrativa','nfAProyecto'])assert(n.includes(x))});
t('p2p narrativa usa sesión compartida',()=>{assert(s.includes('mdvSesionCompartidaEnviarBlob'));assert(!s.includes("const fid='f'+Date.now"))});
t('social acepta texto y archivos',()=>{assert(/\['text','file'\]/.test(s));assert(s.includes('Abrir historia'))});
t('galería acepta archivo genérico',()=>assert(g.includes("'file'")));
t('montaje conserva narrativa',()=>{assert(m.includes('referenciasMontaje'));assert(m.includes('narrativaIds'))});
t('carga en runtime canónico',()=>{assert(o.includes('fuentes/core/carga.js'));assert(c.includes('function actividad('));assert(v.includes("mdvCarga.actividad('Juego"))});
t('catálogo vendor modular',()=>{assert(cat.packs['graficos-3d']);assert(cat.packs.audio);assert(cat.packs.fisica);assert(cat.libraries.length>=20)});
t('trystero local first',()=>assert(s.includes("vendor/trystero/trystero.esm.js")));
console.log(`integracion global: ${ok}/9`);if(ok!==9)process.exitCode=1;

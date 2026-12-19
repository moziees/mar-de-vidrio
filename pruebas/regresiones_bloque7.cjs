const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
function must(p){if(!fs.existsSync(path.join(root,p)))throw Error('Falta '+p)}
const required=[
 'forjas/contrato-oro.js','forjas/videojuegos/recursos-embebidos.js','forjas/videojuegos/motor-nucleo.js','forjas/videojuegos/fisica-colisiones.js','forjas/videojuegos/ia-entidades.js','forjas/videojuegos/empaquetador-web.js',
 'forjas/manifiestos/videojuegos.json','forjas/pro/pixel-pro.js','forjas/pro/audio-pro.js','forjas/pro/ocr-pro.js','forjas/pro/narrativa-pro.js','forjas/pro/escuela-pro.js','pruebas/forjas_oro.cjs'
];required.forEach(must);
const html=fs.readFileSync(path.join(root,'Mar_de_Vidrio.html'),'utf8');for(const p of required.filter(x=>x.endsWith('.js')&&!x.startsWith('pruebas/')))if(!html.includes('src="'+p+'"'))throw Error('HTML no carga '+p);
const vg=fs.readFileSync(path.join(root,'forjas/videojuegos.js'),'utf8');const vgr=fs.readFileSync(path.join(root,'forjas/videojuegos/recursos-embebidos.js'),'utf8');if(vg.length>250000)throw Error('Videojuegos sigue mezclando demasiados recursos en la fachada');if(vg.length+vgr.length<500000)throw Error('Videojuegos perdió contenido al desacoplar recursos');if(!vg.includes('MDV_VIDEOJUEGOS_EMBEBIDOS'))throw Error('Fachada no enlaza recursos desacoplados');
const contract=fs.readFileSync(path.join(root,'forjas/contrato-oro.js'),'utf8');for(const term of ['mdvForjaRegister','mdvForjaInvoke','mdvForjaVerify','videojuegos.ia.astar','pixel.normalmap','audio.wav','ocr.tabla'])if(!contract.includes(term))throw Error('Contrato incompleto: '+term);
const forbidden=['MAX_FORJAS','MAX_CAPACIDADES','maxForjas=','maxCapabilities='];for(const f of required){if(!f.endsWith('.js'))continue;const s=fs.readFileSync(path.join(root,f),'utf8');for(const x of forbidden)if(s.includes(x))throw Error('Tope artificial en '+f+': '+x)}

const noCaps=[
 ['forjas/ocr-pdf.js','Math.min(3, pdf.numPages)'],
 ['fuentes/galeria/estudio.js','Math.min(totalPaginas, 50)'],
 ['forjas/pixel.js','pxFrames.slice(0, 8)'],
 ['forjas/videojuegos.js','.slice(0, 8)'],
 ['forjas/motor-oficio.js','lista.slice(0, 10)'],
 ['forjas/escuela.js','.slice(0, 6)'],
 ['forjas/escuela.js','.slice(0, 5)'],
 ['forjas/musica.js','Math.min(256'],
];
for(const [f,x] of noCaps){const z=fs.readFileSync(path.join(root,f),'utf8');if(z.includes(x))throw Error('Tope antiguo sigue activo en '+f+': '+x)}
const ocr=fs.readFileSync(path.join(root,'forjas/ocr.js'),'utf8');if(!ocr.includes("vendor/tesseract.min.js"))throw Error('OCR no intenta motor local primero');
const pdf=fs.readFileSync(path.join(root,'fuentes/galeria/estudio.js'),'utf8');if(!pdf.includes("vendor/pdfjs/pdf.mjs"))throw Error('PDF.js no intenta motor local primero');
console.log('BLOQUE7_REGRESIONES_OK',JSON.stringify({scripts:required.filter(x=>x.endsWith('.js')).length,videojuegosFacadeBytes:vg.length,videojuegosResourcesBytes:vgr.length}));

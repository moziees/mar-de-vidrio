const fs=require('fs');
const assert=(c,m)=>{if(!c)throw Error(m)};
const html=fs.readFileSync('Mar_de_Vidrio.html','utf8');
const montaje=fs.readFileSync('estudios/montaje.js','utf8');
const narra=fs.readFileSync('forjas/narra-y-comunes.js','utf8');
const red=fs.readFileSync('redes/historias.js','utf8');
const gal=fs.readFileSync('fuentes/galeria/estudio.js','utf8');
assert((html.match(/<span>Galería Multimedia<\/span>/g)||[]).length===1,'Debe haber un solo acceso lateral a Galería Multimedia');
assert(!html.includes('>Compositor MP4<'),'No debe reaparecer el compositor MP4 paralelo');
assert(html.includes('Compositor Multimedia · vídeo · audio · imágenes · narración'),'Falta Compositor Multimedia único');
assert(/id="mtWav"[^>]*multiple/.test(html),'El compositor debe aceptar múltiples pistas de audio');
for(const id of ['mtPistas','mtAudioOffset','mtAudioVol','mtAudioMute','mtNarra','mtRed']) assert(html.includes('id="'+id+'"'),'Falta control '+id);
assert(montaje.includes('pistas=[]'),'El motor no es multipista');
assert(!montaje.includes('El montaje admite una banda sonora'),'Volvió la restricción de una sola pista');
assert(montaje.includes('mdvCompositorDesdeNarra'),'Falta puente NarraForge → Compositor');
assert(montaje.includes('mdvCompositorPublicar'),'Falta puente Compositor → Redes');
assert(narra.includes('nfEnviarCompositor'),'Falta botón/puente NarraForge');
assert(red.includes("'galeria-imagenes':'image'") && red.includes("'galeria-videos':'video'"),'Faltan alias compatibles de galería');
assert((red.match(/galeria:\{titulo:'Galería Multimedia'/g)||[]).length===1,'Debe existir una sola definición canónica de Galería Multimedia');
assert(red.includes("Abrir en NarraForge"),'Falta Galería texto → NarraForge');
assert(gal.includes('Compatibilidad: el antiguo compositor ya no mantiene una segunda línea de tiempo'),'El compositor antiguo no quedó como adaptador');

const juegos=fs.readFileSync('estudios/multimedia-juegos.js','utf8');
const vg=fs.readFileSync('forjas/videojuegos.js','utf8');
const ultra=fs.readFileSync('estudios/ultra-integracion.js','utf8');
const ufhtml=fs.readFileSync('estudios/ultraforge.html','utf8');
const ufrender=fs.readFileSync('estudios/ultraforge/js/render.js','utf8');
for(const id of ['mtJuegoRol','mtJuegoTrigger','mtJuegoDestino','mtJuegoVolver','mtJuego']) assert(html.includes('id="'+id+'"'),'Falta control de activo de juego '+id);
assert(html.includes('estudios/multimedia-juegos.js'),'Falta puente multimedia central para juegos');
assert(juegos.includes("const KEY='mdv_multimedia_juegos_v1'"),'Falta registro de activos de juego');
assert(juegos.includes('uid:String(x.uid'),'Los activos de juego deben referenciar Galería por uid');
assert(vg.includes('window.vgAdjuntarActivoMultimedia'),'Videojuegos no consume activos multimedia');
assert(vg.includes('mdvJuegoMultimediaInicio'),'Videojuegos no reproduce multimedia de inicio');
assert(vg.includes("mdvJuegoMultimediaDisparar(j,'victoria'"),'Videojuegos no dispara multimedia de victoria/final');
assert(ultra.includes('window.ufAdjuntarActivoMultimedia'),'UltraForge no recibe activos del compositor');
assert(ufhtml.includes('window.MDV_GAME_ASSETS'),'UltraForge no conserva manifiestos multimedia');
assert(ufrender.includes('spec.intro && spec.intro.externalAsset'),'UltraForge no consume intro externa desde render modular');


assert(vg.includes('async function vgMultimediaPortatil'),'El juego exportado no empaqueta multimedia explícitamente');
assert(vg.includes('m.data=await new Promise'),'La exportación no convierte el activo referenciado en recurso portátil');
assert(vg.includes('async function mdvJuegoMultimediaInicio'),'El HTML jugable exportado no reproduce multimedia de inicio');

console.log('regresiones_multimedia: OK');

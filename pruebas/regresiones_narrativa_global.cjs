const fs=require('fs');const path=require('path');const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');let ok=0,bad=0;
function t(n,c){if(c){console.log('OK',n);ok++}else{console.error('FAIL',n);bad++}}
const n=read('forjas/narra-y-comunes.js'),m=read('estudios/montaje.js'),r=read('redes/social.js'),v=read('forjas/videojuegos.js'),h=read('Mar_de_Vidrio.html');
t('registro narrativo común',n.includes('mdv-narrativa-v1')&&n.includes('mdvNarrativaRegistrar')&&n.includes('mdvNarrativaObtener'));
t('NarraForge a galería',n.includes('nfAGaleria')&&n.includes("kind:'text'"));
t('NarraForge a redes/perfil',n.includes('nfARedes')&&r.includes('mdvRedCompartirNarrativa'));
t('NarraForge a P2P',n.includes('nfAP2P')&&r.includes('mdvRedEnviarNarrativaP2P'));
t('NarraForge a videojuegos',n.includes('nfAJuego')&&v.includes('vgAdjuntarNarrativa'));
t('Compositor conserva texto',m.includes('narrativaId')&&m.includes("texto:String(texto||'')")&&m.includes("schema:'mdv-narrativa-v1'"));
t('UI tiene cuatro destinos',/nfBtnGaleria/.test(h)&&/nfBtnRedes/.test(h)&&/nfBtnP2P/.test(h)&&/nfBtnJuego/.test(h));
console.log(`TOTAL ${ok}/${ok+bad}`);process.exit(bad?1:0);

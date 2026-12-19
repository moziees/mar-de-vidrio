const fs=require('fs'),path=require('path'),cp=require('child_process');const root=path.resolve(__dirname,'..');
const t=p=>fs.readFileSync(path.join(root,p),'utf8'), sz=p=>fs.statSync(path.join(root,p)).size;
const js=t('estudios/ultraforge.js'), html=t('estudios/ultraforge.html'), integ=t('estudios/ultra-integracion.js');
if(sz('estudios/ultraforge.js')>2048)throw Error('ultraforge.js vuelve a duplicar el estudio: '+sz('estudios/ultraforge.js'));
if(!js.includes("type:'iframe-src'")||!js.includes("src:'estudios/ultraforge.html'"))throw Error('descriptor UltraForge inválido');
if(sz('estudios/ultraforge.html')>100000)throw Error('ultraforge.html volvió a monolito: '+sz('estudios/ultraforge.html'));
const man=JSON.parse(t('estudios/ultraforge/MANIFIESTO.json'));
if(!Array.isArray(man.modules)||man.modules.length!==18)throw Error('UltraForge no declara 18 módulos');
for(const m of man.modules){const p=path.join(root,'estudios','ultraforge',m.path);if(!fs.existsSync(p))throw Error('falta módulo '+m.path);}
if(html.includes('__MDV_UF_IA_SEED__'))throw Error('quedó placeholder de seed en HTML único');
if(!html.includes("e.data.tipo !== 'mdv-ultraforge-ia'")||!html.includes('window.__MDV_UF_IA = e.data.config || null'))throw Error('UltraForge no recibe configuración por postMessage');
if(!integ.includes("fuente.type === 'iframe-src'")||!integ.includes("marco.setAttribute('src', fuente.src)")||!integ.includes("tipo: 'mdv-ultraforge-ia'"))throw Error('integración no usa fuente única');
if(!integ.includes("marco.setAttribute('srcdoc', fuente)"))throw Error('se perdió compatibilidad con carga legacy srcdoc');
const out=path.join(root,'estudios','ultraforge.portable.test.html');
try{cp.execFileSync('python3',[path.join(root,'estudios','ultraforge','ensamblar.py'),out]);if(sz('estudios/ultraforge.portable.test.html')<1300000)throw Error('ensamblado portátil parece truncado');}
finally{try{fs.unlinkSync(out)}catch{}}
console.log('ULTRAFORGE_FUENTE_UNICA_OK',JSON.stringify({shellBytes:sz('estudios/ultraforge.html'),descriptorBytes:sz('estudios/ultraforge.js'),modules:man.modules.length}));

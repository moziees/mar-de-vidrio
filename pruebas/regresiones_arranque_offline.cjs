const fs=require('fs');
const path=require('path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'Mar_de_Vidrio.html'),'utf8');
let checks=0;
function ok(cond,msg){checks++; if(!cond){console.error('FAIL',msg);process.exitCode=1}else console.log('OK  ',msg)}
const tagRe=/<(script|link|iframe)\b[^>]*(?:src|href)=["']([^"']+)["'][^>]*>/gi;
let m; const refs=[];
while((m=tagRe.exec(html))) refs.push({tag:m[1].toLowerCase(),ref:m[2]});
const externals=refs.filter(x=>/^https?:\/\//i.test(x.ref)||/^\/\//.test(x.ref));
ok(externals.length===0,'arranque no depende de script/link/iframe remoto');
const locals=refs.filter(x=>!/^https?:\/\//i.test(x.ref)&&!/^\/\//.test(x.ref)&&!x.ref.startsWith('data:')&&!x.ref.startsWith('about:')&&!x.ref.startsWith('#'));
const missing=locals.filter(x=>{const q=x.ref.split(/[?#]/)[0]; return q&&!fs.existsSync(path.resolve(root,q));});
ok(missing.length===0,'todas las dependencias de arranque locales existen');
ok(!/saved_resource(?:\(\d+\))?\.html/.test(html),'sin restos saved_resource de captura');
for(const id of ['catFrame','aldeaVista','mfFrame','ofFrame','idePreviewFrame']){
  const re=new RegExp(`<iframe[^>]*id=["']${id}["'][^>]*src=["']about:blank["']|<iframe[^>]*src=["']about:blank["'][^>]*id=["']${id}["']`,'i');
  ok(re.test(html),`${id} inicia vacío y recibe srcdoc dinámico`);
}
ok(/frame\.srcdoc\s*=\s*html\(proyecto,true\)/.test(fs.readFileSync(path.join(root,'forjas/videojuegos.js'),'utf8')),'Aldea carga por srcdoc');
ok(/frame\.srcdoc\s*=\s*catHtml\(g,true\)/.test(fs.readFileSync(path.join(root,'forjas/videojuegos.js'),'utf8')),'Catálogo carga por srcdoc');
ok(/f\.srcdoc\s*=\s*mfActual\.html/.test(fs.readFileSync(path.join(root,'forjas/motor-oficio.js'),'utf8')),'MotorForge carga por srcdoc');
ok(/f\.srcdoc\s*=\s*ofDocHtml\(\)/.test(fs.readFileSync(path.join(root,'forjas/motor-oficio.js'),'utf8')),'OficioForge carga por srcdoc');
ok(/frame\.srcdoc\s*=\s*html/.test(fs.readFileSync(path.join(root,'fuentes/sandbox/adjuntos-python.js'),'utf8')),'Vista IDE carga por srcdoc');
if(!process.exitCode) console.log(`ARRANQUE_OFFLINE_OK ${checks}/${checks}`);

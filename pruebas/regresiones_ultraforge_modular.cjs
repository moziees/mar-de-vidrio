const fs=require('fs'), path=require('path'), cp=require('child_process'), crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const htmlPath=path.join(root,'estudios','ultraforge.html');
const html=fs.readFileSync(htmlPath,'utf8');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'estudios','ultraforge','MANIFIESTO.json'),'utf8'));
function ok(cond,msg){ if(!cond){ console.error('FAIL:',msg); process.exit(1); } console.log('OK:',msg); }
const refs=[...html.matchAll(/<script\s+data-src="([^"]+)"\s+src="ultraforge\/\1"><\/script>/g)].map(m=>m[1]);
ok(refs.length===18,'UltraForge carga 18 módulos externos declarados');
ok(fs.statSync(htmlPath).size < 100000,'ultraforge.html es shell ligero, no monolito');
ok(!/<script\s+data-src="js\/[^"]+">\s*\/\*/.test(html),'la lógica JS ya no está duplicada dentro del HTML');
for(const rel of refs){
  const p=path.join(root,'estudios','ultraforge',rel);
  ok(fs.existsSync(p),`existe ${rel}`);
  const t=fs.readFileSync(p,'utf8');
  if(rel.startsWith('js/')) ok(t.includes('__UF_MODULE_FACTORIES'),`${rel} registra factory recuperable`);
}
const ui=fs.readFileSync(path.join(root,'estudios','ultraforge','js','ui.js'),'utf8');
ok(ui.includes('sourceFromFactory'),'exportación recupera fuente desde factories');
ok(!ui.includes("el.textContent) out[f] = el.textContent"),'exportación ya no depende de código inline');
const out=path.join(root,'estudios','ultraforge.portable.test.html');
try{
  cp.execFileSync('python3',[path.join(root,'estudios','ultraforge','ensamblar.py'),out],{stdio:'pipe'});
  const portable=fs.readFileSync(out,'utf8');
  ok(portable.length>1000000,'ensamblador genera UltraForge portátil completo');
  ok(!portable.includes('src="ultraforge/'),'portable no depende de módulos externos');
  ok((portable.match(/<script\s+data-src="js\//g)||[]).length===14,'portable contiene los 14 módulos de aplicación');
} finally { try{fs.unlinkSync(out)}catch{} }
console.log('regresiones_ultraforge_modular: OK');

// Prueba sin navegador del panel de Claude. La prueba Playwright comprueba también las ventanas.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const html=read('Mar_de_Vidrio.html');
assert(html.includes('proyectos/proceso.js')&&html.includes('id="tabProceso"'));
assert(html.includes('fuentes/workspace/lector.js'));
let select,tick;
class E{
 constructor(tag){this.style={};this.children=[];if(tag==='select')select=this}
 append(...nodes){this.children.push(...nodes)}
 appendChild(n){this.append(n);return n}
 replaceChildren(){this.children=[]}
 setAttribute(){}
 addEventListener(name,fn){this[name]=fn}
 get text(){return (this.textContent||'')+this.children.map(n=>n.text).join('')}
}
const body=new E('body'),ctx={document:{body,createElement:t=>new E(t),getElementById:id=>body.children.find(n=>n.id===id)},jobs:[],mdvNfControles:()=>[],mdvNfMostrar:v=>v.hidden=false,getComputedStyle:()=>({display:'block'}),setInterval:fn=>{tick=fn;return 1}};
ctx.window=ctx;
vm.runInNewContext(read('proyectos/proceso.js'),ctx);
ctx.mdvAbrirProceso();assert.match(body.text,/Aún no hay trabajos/);
const data=(fs.existsSync(path.resolve(__dirname,'..','../PRUEBAS_FORJAS/probar_proceso.py'))?read('../PRUEBAS_FORJAS/probar_proceso.py'):read('PRUEBAS_FORJAS/probar_proceso.py')).split('TRABAJOS = """')[1].split('"""')[0];
vm.runInNewContext('('+data+')()',ctx);
tick();assert.match(body.text,/no consta ninguna operación real/);
select.value='jA';select.change();
assert.match(body.text,/✔ 2 bien/);assert.match(body.text,/✘ 1 fallidas/);
assert.match(body.text,/El bloque aparece más de una vez; amplía el contexto del parche/);
assert.match(body.text,/12 pruebas superadas/);
const job=ctx.jobs.find(j=>j.id==='jA');
job.agentRun.receipts.push({kind:'file',path:'nuevo.js',ok:true});tick();
assert.match(body.text,/✔ 3 bien/);assert.match(body.text,/nuevo.js/);
console.log('OK Proceso de Claude con DOM simulado: vacío, evidencia, rechazo, prueba y actualización.');

const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const py=fs.readFileSync(path.join(root,'fuentes/sandbox/adjuntos-python.js'),'utf8');
const js=fs.readFileSync(path.join(root,'fuentes/sandbox/ejecucion.js'),'utf8');
const source=py.slice(py.indexOf('async function runSql(code'),py.indexOf('/* HTML / CSS / Markdown'))+'\n'+js.slice(js.indexOf('async function runTsMain('),js.indexOf('/* Python: Pyodide'))+'\n'+py.slice(py.indexOf('async function runInConsole('),py.indexOf('/* Detener lo que'));
(async()=>{
 let net=0,sqlMain=0,compiled=[],calls=[],out=[];
 const c={workerUsable:()=>true,workerCall:async(op,p)=>{calls.push([op,p.allowNet]);return p.allowNet?{ok:true,results:[{columns:['n'],values:[[42]]}],out:'compiled'}:{ok:false,error:'MDV_NEED_NET'};},ensureNet:async()=>{net++},print:(x)=>out.push(x),printSqlResults:r=>assert.equal(r[0].values[0][0],42),runSqlMain:async()=>{sqlMain++;return true},mdvCompileTs:async()=> 'compiled',runJs:async(...a)=>{compiled.push(a);return true},runPython:async()=>true,normLang:x=>x,LANGS:{ts:{engine:'ts',label:'TS'},sql:{engine:'sql',label:'SQL'}},termBusy:false,setStopState(){},performance};
 vm.createContext(c);vm.runInContext(source,c);
 assert.equal(await c.runInConsole('select 42','sql','SQL',true,false),true,'SQL ordinario debe recuperar el motor');assert.equal(net,1);assert.deepEqual(calls,[['sql',false],['sql',true]]);
 assert.equal(await c.runInConsole('select 42','sql','SQL',true,true),false,'SQL aislado informa que falta motor');assert.equal(net,1);assert.equal(sqlMain,0);
 assert.equal(await c.runInConsole('let x:number=1','ts','x.ts',true,true),true);assert.deepEqual(compiled.pop(),['compiled',true,true]);
 assert.equal(await c.runInConsole('let x:number=1','ts','x.ts',true,false),true);assert.deepEqual(compiled.pop(),['compiled',true,false]);
 delete c.mdvCompileTs;c.workerCall=async()=>({ok:true,out:'worker'});assert.equal(await c.runTs('let x:number=1','x.ts',true,true),true);assert.deepEqual(compiled.pop(),['worker',true,true]);
 c.workerUsable=()=>false;c.ensureBabel=async()=>({transform:()=>({code:'main'})});assert.equal(await c.runTs('let x:number=1','x.ts',true,false),true);assert.deepEqual(compiled.pop(),['main',true,false]);
 console.log('OK SQL: motor ausente, recuperación ordinaria y ejecución aislada; TypeScript: propagación de modo en compilador, worker y fallback');
})().catch(e=>{console.error(e);process.exit(1)});

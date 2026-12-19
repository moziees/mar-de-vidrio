const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../fuentes/sandbox/adjuntos-python.js'),'utf8');
const fn=source.slice(source.indexOf('async function runPython('),source.indexOf('/* SQL: SQLite'));
(async()=>{
 const calls=[];let requested=0,gotAttachments=0,fallback=0;
 const c={wsHandle:{name:'proyecto',queryPermission:async()=>{requested++;return 'granted';}},workerUsable:()=>true,print(){},mdvArchivosConsola:()=>{gotAttachments++;return {files:[{path:'privado.txt'}]};},runPythonMain:async()=>{fallback++;return true;},workerCall:async(op,payload)=>{calls.push({op,payload});return {ok:true};}};
 vm.createContext(c);vm.runInContext(fn,c);
 assert.equal(await c.runPython('print(1)','pruebas',true),true);assert.equal(calls.length,1);assert.equal(calls[0].payload.nativeHandle,null);assert.equal(calls[0].payload.project,null);assert.equal(calls[0].payload.archivos,null);assert.equal(requested,0);assert.equal(gotAttachments,0);
 c.workerCall=async()=>({ok:false,kind:'engine',error:'no disponible'});assert.equal(await c.runPython('print(1)','pruebas',true),false);assert.equal(fallback,0);
 c.workerUsable=()=>false;assert.equal(await c.runPython('print(1)','pruebas',true),false);assert.equal(fallback,0);
 console.log('OK Python de pruebas sin carpeta física, adjuntos, solicitud de permisos ni fallback al hilo de interfaz');
})().catch(e=>{console.error(e);process.exit(1)});

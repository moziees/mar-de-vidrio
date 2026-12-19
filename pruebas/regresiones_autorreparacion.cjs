const fs=require('node:fs'),fsp=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),snip=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i,[a,b].join(' / '));return s.slice(i,j);};
const nf=()=>Object.assign(Error('no existe'),{name:'NotFoundError'});
class DiskDir{
 constructor(p){this.p=p;this.name=path.basename(p);}
 async getDirectoryHandle(name,{create=false}={}){const p=path.join(this.p,name);if(create)await fsp.mkdir(p,{recursive:true});try{if(!(await fsp.stat(p)).isDirectory())throw nf();}catch(e){if(e.code==='ENOENT')throw nf();throw e;}return new DiskDir(p);}
 async getFileHandle(name,{create=false}={}){const p=path.join(this.p,name);if(create&&!fs.existsSync(p))await fsp.writeFile(p,'');if(!fs.existsSync(p))throw nf();return new DiskFile(p);}
}
class DiskFile{
 constructor(p){this.p=p;}
 async getFile(){return new Blob([await fsp.readFile(this.p)]);}
 async createWritable(){let data;return {write:async v=>{data=v instanceof Blob?Buffer.from(await v.arrayBuffer()):Buffer.from(String(v));},close:async()=>fsp.writeFile(this.p,data),abort:async()=>{}};}
}
const src=read('core/runtime.js'),part=(a,b)=>snip(src,a,b);
async function run(){
 const dir=await fsp.mkdtemp(path.join(os.tmpdir(),'mdv-copia-'));
 const target=path.join(dir,'Mar_de_Vidrio');
 try{
  await fsp.cp(root,target,{recursive:true});
  const J={id:'prueba',agentRun:{receipts:[],unresolved:{}}};
  const c={Blob,console,localStorage:{getItem:()=>null,setItem(){}},wsHandle:new DiskDir(dir),wsMode:'auto',wsLastUndo:null,wsLastOp:'',
    MDVTIMERegistro:require('./registro-node.cjs').registry(dir),currentJob:()=>J,saveJobs(){},
    wsEnsureExternalAuthority:async()=>{},renderWsPanel(){},jobTouchFile(){},
    mdvCopiarFlujo:async(blob,handle)=>{const w=await handle.createWritable();await w.write(blob);await w.close();}};
  vm.createContext(c);
  vm.runInContext([read('vendor/motores/acorn/acorn.js'),read('fuentes/workspace/reconstruccion.js'),
    read('fuentes/workspace/supervisor.js'),read('fuentes/workspace/integrador.js'),
    part('function wsCleanPath(','function wsLangFor('),part('function mdvApplyPatch(','async function mdvRunProjectTests('),
    part('function mdvRulesPrompt()','async function mdvRulesReload()'),
    part('function mdvExtractToolRequest(','function wsIsHiddenPath('),
    read('fuentes/workspace/agente.js').split('function mdvAutonomyActions(').map((v,i)=>i?'function mdvAutonomyActions('+v:'').join('')
  ].join('\n'),c);
  const local=file=>fsp.readFile(path.join(target,file),'utf8');
  const apply=async raw=>{
    const actions=c.mdvAutonomyActions(raw);assert.equal(actions.length,1);
    const [result]=await c.mdvAutonomyApply(actions,J);return result;
  };
  const edit=(file,find,replace)=>apply('  ```patch:Mar_de_Vidrio/'+file+'\r\n'+JSON.stringify({find,replace})+'\r\n   ```\r\n');
  const rebuild=()=>apply('```reconstruir:Mar_de_Vidrio```');
  assert.equal(c.mdvRulesPrompt(),'');
  const original=await local('core/runtime.js');
  const supervisor='fuentes/workspace/supervisor.js';
  for(const file of [supervisor,'core/runtime.js']){
    const text=await local(file);
    assert(c.mdvSupervisorRegressionScan(file,text).ok);
    assert(!c.mdvSupervisorRegressionScan(file,text+'\nconst AGENT_READ_CHARS=32000;').ok);
    assert(!c.mdvSupervisorRegressionScan(file,text+'\n// Tres respuestas iguales con el mismo estado').ok);
  }
  const patch=await edit(supervisor,'reaparece el límite fijo','Se detectó el límite fijo');
  assert(patch.ok,patch.detail);
  const built=await rebuild();assert(built.ok,built.detail);
  const valid=await local('core/runtime.js');
  assert.notEqual(valid,original);assert.equal(await local('core/runtime.js.bak'),original);
  assert.equal(valid,(await Promise.all(JSON.parse(await local('fuentes/orden.json')).map(local))).join(''));
  new vm.Script(valid);
  assert((await local('Mar_de_Vidrio.html')).includes('src="core/runtime.js"'));
  console.log('OK copia completa en disco, supervisor, parche CRLF, ensamblado, sintaxis, copia anterior y relectura');
  await fsp.appendFile(path.join(target,'fuentes/core/utilidades.js'),'\nconst = ;');
  const fail=await rebuild();assert(!fail.ok);assert.match(fail.detail,/Unexpected token/);
  assert.equal(await local('core/runtime.js'),valid);
  c.wsMode='read';assert.equal((await rebuild()).ok,false);c.wsMode='auto';
  assert.equal(await local('core/runtime.js'),valid);
  console.log('OK sintaxis inválida y Solo leer conservan el núcleo válido');
  const scenes=Array.from({length:12},(_,i)=>({id:i+1,texto:'Escena '+(i+1),duracion:i+2}));
  const file='guion.json';
  await fsp.writeFile(path.join(target,file),JSON.stringify({escenas:scenes}));
  const revised=await edit(file,'Escena 7','La luz del puerto');assert(revised.ok,revised.detail);
  scenes[6].texto='La luz del puerto';
  assert.deepEqual(JSON.parse(await local(file)),{escenas:scenes});
  assert(!(await edit(file,'La luz del puerto','"')).ok);
  assert.deepEqual(JSON.parse(await local(file)),{escenas:scenes});
  const op=c.mdvExtractToolRequest('```tool:'+JSON.stringify({name:'Edit',args:{path:file,find:'```js',replace:'```ts'}})+'```');
  assert.equal(op.args.find,'```js');
  assert(c.mdvToolRequestToLegacy({name:'Edit',args:{path:file,find:'x'}}).error);
  assert.equal(await local('.mdv.rules'),read('.mdv.rules'));
  assert.equal(read('core/runtime.js'),original);
  console.log('OK guion de 12 escenas: cambia solo la séptima, preserva tiempos y rechaza JSON roto. Original intacto');
 }finally{await fsp.rm(dir,{recursive:true,force:true});}
}
run().catch(e=>{console.error(e);process.exitCode=1;});

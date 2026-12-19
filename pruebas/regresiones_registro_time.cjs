const assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {registry}=require('./registro-node.cjs');
(async()=>{const dir=await fs.mkdtemp(path.join(os.tmpdir(),'mdv-time-'));try{
 const file=path.join(dir,'source.js'),reg=registry(dir),jobId='test',read=async()=>new Blob([await fs.readFile(file)]),restore=async b=>fs.writeFile(file,Buffer.from(await b.arrayBuffer()));await fs.writeFile(file,'old');
 const update=(content,write)=>reg.write({path:'source.js',jobId,content:new Blob([content]),read,write,restore});
 let proof=await update('new',async()=>{const rows=await reg.list();assert.equal(rows.at(-1).phase,'antes');assert.equal(await rows.at(-1).snapshot.text(),'old');await fs.writeFile(file,'new');});assert(proof.changed);assert.equal(await fs.readFile(file,'utf8'),'new');
 await assert.rejects(update('target',()=>fs.writeFile(file,'corrupt')),/integridad fallida/);assert.equal(await fs.readFile(file,'utf8'),'new');
 const failed=(await reg.list()).at(-1);assert.equal(failed.R_t.restaurado,true);assert(!failed.D_t);
 proof=await update('new',()=>{throw Error('No debe escribir');});assert.equal(proof.changed,false);assert(!(await reg.list()).at(-1).D_t);
 let calls=0;const test=(signature,ok)=>reg.test({jobId,signature,run:async()=>{calls++;return {ok,out:ok?'PASS':'FAIL'};}});
 assert.equal((await test('revision1',false)).ok,false);const dup=await test('revision1',false);assert.equal(dup.ok,false);assert(dup.repeated);assert.equal(calls,2);assert((await reg.list()).at(-1).D_t);assert(!(await reg.list()).at(-1).R_t);
 const recovered=await test('revision1',true);assert(recovered.ok);assert(!recovered.repeated);assert(!(await reg.list()).at(-1).D_t);assert.equal(calls,3);
 assert.equal((await test('revision2',true)).ok,true);assert.equal(calls,4);assert((await reg.list()).at(-1).S_t1);assert((await reg.list()).every(e=>e.magnitudes===null));
 assert.equal(reg.localModel({url:'https://remote.test',group:'local'}),false);assert.equal(reg.localModel({url:'http://127.0.0.1:11434/api/chat'}),true);assert.equal(reg.localModel({url:'http://localhost.remote.test'}),false);assert(reg.protectedPath('core/privado/time.docx'));const original=path.join(dir,'time.docx');await fs.writeFile(original,'original');await reg.write({path:'core/privado/time.docx',jobId,content:new Blob(['autorizado']),read:async()=>new Blob([await fs.readFile(original)]),write:()=>fs.writeFile(original,'autorizado'),restore:async b=>fs.writeFile(original,Buffer.from(await b.arrayBuffer()))});assert.equal(await fs.readFile(original,'utf8'),'autorizado');
 const disk=(await fs.readFile(path.join(dir,'.time-registro.jsonl'),'utf8')).trim().split('\n').map(JSON.parse);assert.equal(disk.length,(await reg.list()).length);assert.equal(await fs.readFile(path.join(dir,'.snapshot-0'),'utf8'),'old');
 console.log('PASS registro: S_t duradero antes de escribir, relectura, corrupción y restauración real, R/D separados, prueba repetida ejecutada realmente, revisión nueva, sin magnitudes inventadas, destino local y edición expresamente autorizada sin veto por ruta.');
 }finally{await fs.rm(dir,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exit(1);});

const fs=require('fs'),path=require('path'),crypto=require('crypto'),os=require('os');
const root=path.resolve(__dirname,'..');
const targets=['Mar_de_Vidrio.html','core/runtime.js','forjas/videojuegos.js','estudios/ultraforge.js'].filter(x=>fs.existsSync(path.join(root,x)));
const out={at:new Date().toISOString(),node:process.version,platform:process.platform,arch:process.arch,cpus:os.cpus().length,totalMem:os.totalmem(),freeMemBefore:os.freemem(),files:[]};
for(const rel of targets){const p=path.join(root,rel),t=process.hrtime.bigint(),b=fs.readFileSync(p),h=crypto.createHash('sha256').update(b).digest('hex'),ms=Number(process.hrtime.bigint()-t)/1e6;out.files.push({path:rel,bytes:b.length,readHashMs:+ms.toFixed(3),sha256:h})}
out.freeMemAfter=os.freemem();fs.writeFileSync(path.join(root,'distribucion','BENCHMARK_NODE.json'),JSON.stringify(out,null,2)+'\n');
console.log('benchmark local:',out.files.map(x=>`${x.path} ${x.readHashMs}ms`).join(' | '));

// Adaptador de pruebas: persistencia física de recibos y snapshots, no se carga en producción.
const {create,hash,same,protectedPath,localModel}=require('../core/ser-time-registro.js');
const fs=require('node:fs/promises'),path=require('node:path');
function registry(dir){const entries=[];const store={append:async e=>{const id=entries.length;const {snapshot,...meta}=e;if(snapshot instanceof Blob)await fs.writeFile(path.join(dir,'.snapshot-'+id),Buffer.from(await snapshot.arrayBuffer()));await fs.appendFile(path.join(dir,'.time-registro.jsonl'),JSON.stringify(meta)+'\n');entries.push({...meta,snapshot});return id;},list:async()=>entries.slice()};return {...create(store),hash,same,protectedPath,localModel};}
module.exports={registry};

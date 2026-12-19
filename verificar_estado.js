const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=__dirname, {archivos}=require('./MANIFIESTO.json');
let errors=0;
for(const item of archivos){
 const file=path.resolve(root,item.ruta);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||fs.statSync(file).size!==item.bytes||crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')!==item.sha256){
   console.error('Revisar',item.ruta);errors++;
 }
}
console.log(archivos.length-errors,'/',archivos.length,'archivos del manifiesto coinciden');
process.exitCode=errors?1:0;

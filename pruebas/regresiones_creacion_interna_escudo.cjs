const fs=require('fs');
const assert=(x,m)=>{if(!x)throw new Error(m)};
const root=process.cwd();
const a=fs.readFileSync(root+'/fuentes/workspace/agente.js','utf8');
const c=fs.readFileSync(root+'/fuentes/sandbox/adjuntos-python.js','utf8');
const p=fs.readFileSync(root+'/fuentes/workspace/proyecto.js','utf8');
const rules=fs.readFileSync(root+'/.mdv.rules','utf8');
assert(p.includes("function mdvInternalCreationAllowed(){ return typeof wsMode === 'undefined' || wsMode !== 'read'; }"),'Solo leer impide crear proyectos desde el chat');
assert(rules.includes('El Escudo no limita el razonamiento ni las Forjas'),'regla global no limita razonamiento ni Forjas');
assert((a.match(/Solo lectura del PC\/USB: la propuesta sigue disponible/g)||[]).length>=2,'commit de archivo/carpeta debe bloquearse físicamente');
assert(c.includes("if(wsMode === 'read') return native ? false : true;"),'sandbox interno sí, runner nativo externo no en solo lectura');
for(const f of ['forjas/narra-y-comunes.js','forjas/videojuegos.js','forjas/escuela.js','forjas/musica.js']){
 const s=fs.readFileSync(root+'/'+f,'utf8');
 assert(!/wsMode\s*===\s*['\"]read['\"]/.test(s),f+' no debe bloquear creación por modo de PC');
}
console.log('CREACION_INTERNA_ESCUDO 8/8 OK');

const vm=require('node:vm');
const strict=require('node:assert/strict');
const slice=(s,a,b)=>s.slice(s.indexOf(a),b?s.indexOf(b,s.indexOf(a)+1):s.length);
const ctx=vm.createContext({wsMode:'read'});
vm.runInContext(slice(p,'function mdvInternalCreationAllowed()','async function mdvPlanPersist(')+slice(p,'function mdvProjectWriteGuard(')+slice(a,'function mdvReadOnlyReport(','function mdvUserPidioMemoriaExplicita('),ctx);
strict.equal(vm.runInContext('mdvInternalCreationAllowed()',ctx),false);
strict.throws(()=>vm.runInContext('mdvProjectWriteGuard()',ctx),/Solo leer/);
ctx.message='Informe antes\n````file:x.js\nconst x=1;\n```js\ncontenido\n```\n````\n```patch:x.js\n{"find":"a","replace":"b"}\n```\n```python\nprint(1)\n```\nInforme después';
strict.equal(vm.runInContext('mdvReadOnlyReport(message)',ctx),'Informe antes\nInforme después');
for(const mode of ['ask','auto']){ctx.wsMode=mode;strict.equal(vm.runInContext('mdvInternalCreationAllowed()',ctx),true);strict.equal(vm.runInContext('mdvProjectWriteGuard()',ctx),true);}
console.log('PASS Solo leer: guardia real y filtrado de bloques; otros modos conservan escritura.');

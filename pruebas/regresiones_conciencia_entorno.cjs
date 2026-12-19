const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const agente=fs.readFileSync(path.join(root,'fuentes/workspace/agente.js'),'utf8');
const caps=fs.readFileSync(path.join(root,'fuentes/workspace/capacidades.js'),'utf8');
const runtime=fs.readFileSync(path.join(root,'core/runtime.js'),'utf8');
const tests=[
 ['wsSystemPrompt existe aun sin carpeta', agente.includes('function wsSystemPrompt()') && !agente.includes('if(!wsHandle) return null')],
 ['distingue sandbox de proyecto', agente.includes('/home/pyodide') && agente.includes('NO representa el proyecto')],
 ['sin carpeta no deduce proyecto vacio', agente.includes('NO CONECTADA/NO CONFIRMADA') && agente.includes('No afirmes que el disco, la carpeta raíz o el proyecto están vacíos')],
 ['no propone reconstruir por no ver carpeta', agente.includes('NO propongas reconstruir desde cero por no verla')],
 ['distingue propuesta de escritura real', agente.includes('PROPONER un cambio y HABERLO ESCRITO')],
 ['inventario declara sandbox', caps.includes("sandbox:'browser/Pyodide'") && caps.includes("cwdMeaning:'sandbox-only'")],
 ['inventario evita falso vacio', caps.includes('no deduzcas que el proyecto está vacío')],
 ['runtime reconstruido conserva conciencia', runtime.includes('NO representa el proyecto') && runtime.includes("sandbox:'browser/Pyodide'")]
];
let ok=0;for(const [n,v] of tests){console.log((v?'OK ':'FAIL ')+n);if(v)ok++;}
console.log(`${ok}/${tests.length}`);process.exit(ok===tests.length?0:1);

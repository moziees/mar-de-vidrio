
/* Reconstrucción local del núcleo editable. Se analiza la copia sin ejecutar su código. */
let mdvCargaAnalizador=null;
async function mdvValidarNucleo(texto){
  if(!globalThis.acorn?.parse){
    if(!mdvCargaAnalizador)mdvCargaAnalizador=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='vendor/motores/acorn/acorn.js';
      script.onload=resolve;
      script.onerror=()=>reject(Error('No se pudo cargar el analizador local de JavaScript.'));
      document.head.appendChild(script);
    }).catch(e=>{mdvCargaAnalizador=null;throw e;});
    await mdvCargaAnalizador;
  }
  globalThis.acorn.parse(texto,{ecmaVersion:'latest',sourceType:'script',allowHashBang:true});
}
async function mdvEnsamblarCopia(folder,ensure){
  const dir=String(folder||'.').trim();
  if(/^[/\\]|^[a-z]:/i.test(dir))throw Error('Indica la carpeta relativa de la copia.');
  const prefix=dir==='.'?'':wsCleanPath(dir)+'/';
  async function leer(rel){
    ensure();
    const text=await wsRead(prefix+rel,{noWiki:true});
    ensure();
    return text;
  }
  const html=await leer('Mar_de_Vidrio.html');
  if(!/<script\b[^>]*\bsrc=["'](?:\.\/)?core\/runtime\.js["']/i.test(html))throw Error('El HTML no carga el núcleo esperado.');
  const order=JSON.parse(await leer('fuentes/orden.json'));
  if(!Array.isArray(order)||new Set(order).size!==order.length||
     !['fuentes/core/inicio.js','fuentes/workspace/agente.js','fuentes/memoria/chats.js'].every(f=>order.includes(f)))
    throw Error('Orden de fuentes incompleto o duplicado.');
  const chunks=[];
  for(const path of order){
    if(typeof path!=='string'||!/^fuentes\/(?:[\w-]+\/)*[\w.-]+\.js$/.test(path))throw Error('Ruta de fuente no válida.');
    const source=await leer(path);
    if(!source.trim())throw Error('Fuente vacía: '+path);
    chunks.push(source);
  }
  return {path:prefix+'core/runtime.js',text:chunks.join('')};
}
